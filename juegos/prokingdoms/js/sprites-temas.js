// pk-89 (pedido del dueño: «revisa todas las skins de los pases de batalla y mejóralas todas, que se sienta que la
// estructura realmente cambia con el skin»): el dibujo propio de cada aspecto del Pase del Reino. Antes un aspecto de
// edificio solo cambiaba el material del techo y el color de las banderas, y uno de decoración solo las teñía; ahora
// cada 'tema:edificio' y 'tema:deco' trae su estructura entera (la Guarida del Dragón es una roca con una calavera de
// puerta, el Molino gigante tiene aspas el doble de largas, la Pagoda del consejo tiene tres pisos…).
// S.building (sprites.js) usa S.ASPDRAW[id] en vez de BDRAW[tipo] cuando el aspecto tiene dibujo, y suma S.ASPTOP[id] al
// alto del lienzo. Las funciones reciben lo mismo que las de BDRAW: (p, col, meta, tier, lvl). Las herramientas vienen
// de sprites.js por S.pintar. Una prueba (colabtex/tests/prokingdoms.test.cjs, «pk-89») exige un dibujo para cada aspecto.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, S = PK.Sprites;
  const { sc, mix, rgb, GOLD, GOLD2, GLINT, cilindro, sello, cara, dosAguas, colorDe } = S.pintar;
  const A = S.ASPDRAW, T = S.ASPTOP;

  // ---------- herramientas comunes ----------
  const rect = (p, x, y, w, h, c) => { p.ctx.fillStyle = c; p.ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const suelo = (p, x0, y0, x1, y1, mat, z) => p.fill([p.P(x0, y0, z || 0), p.P(x1, y0, z || 0), p.P(x1, y1, z || 0), p.P(x0, y1, z || 0)], mat, 1, 0);
  // puntitos sueltos sobre el suelo (pasto, hojas, confeti, arena)
  function motas(p, x0, y0, x1, y1, n, cols, seed, z) {
    for (let i = 0; i < n; i++) {
      const q = p.P(x0 + U.hash(i, 1, seed) * (x1 - x0), y0 + U.hash(i, 2, seed) * (y1 - y0), z || 0);
      p.px(q[0], q[1], cols[Math.floor(U.hash(i, 3, seed) * cols.length)]);
    }
  }
  // una capa sobre la silueta (nieve, musgo, ceniza): los píxeles con aire justo arriba, de `grosor` de alto
  function capa(p, cols, grosor, seed) {
    const ctx = p.ctx, W = ctx.canvas.width, H = ctx.canvas.height, im = ctx.getImageData(0, 0, W, H), d = im.data;
    const op = (x, y) => y >= 0 && y < H && d[(y * W + x) * 4 + 3] > 110, marcas = [];
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (op(x, y) && !op(x, y - 1)) marcas.push([x, y]);
    for (const [x, y] of marcas) {
      const g = grosor - (U.hash(x, y, seed || 1) < 0.35 ? 1 : 0);
      for (let k = 0; k < g; k++) {
        if (!op(x, y + k)) break;
        const c = cols[Math.min(cols.length - 1, k)], i = ((y + k) * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
      }
    }
    ctx.putImageData(im, 0, 0);
  }
  // carámbanos colgando de un alero (dos puntos de pantalla)
  function carambanos(p, a, b, seed) {
    const n = Math.max(1, Math.round(Math.abs(b[0] - a[0])));
    for (let i = 0; i <= n; i += 2) {
      const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, L = 1 + Math.floor(U.hash(i, seed || 3, 5) * 4);
      for (let k = 0; k < L; k++) p.px(x, y + 1 + k, k === L - 1 ? '#ffffff' : '#bfe6ff');
    }
  }
  // guirnalda entre dos puntos de pantalla: cuerda que cae y luces (o banderines con o.banderin)
  function guirnalda(p, a, b, cols, o) {
    o = o || {};
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])), caida = o.caida === undefined ? 4 : o.caida;
    let j = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * caida;
      p.px(x, y, o.cuerda || '#3a2a1a');
      if (i % (o.paso || 3) === 1 && i < n) {
        const c = cols[j++ % cols.length];
        if (o.banderin) { rect(p, x - 1, y + 1, 3, 1, c); p.px(x, y + 2, c); } else { p.px(x, y + 1, c); if (o.grande) { p.px(x + 1, y + 1, c); p.px(x, y + 2, c); p.px(x + 1, y + 2, c); } }
      }
    }
  }
  // copa de árbol hecha de manchas redondas; cols va de lo oscuro a lo claro
  function copa(p, x, y, z, r, cols, seed, o) {
    o = o || {};
    const c = p.P(x, y, z), R = Math.round(r), blobs = [];
    const nb = o.manchas || 6;
    for (let i = 0; i < nb; i++) blobs.push({ x: (U.hash(i, 1, seed) - 0.5) * R * 1.1, y: (U.hash(i, 2, seed) - 0.5) * R * 0.8, r: R * (0.48 + U.hash(i, 3, seed) * 0.3) });
    blobs.push({ x: 0, y: 0, r: R * 0.7 });
    for (let j = -R - 2; j <= R + 2; j++) for (let i = -R - 4; i <= R + 4; i++) {
      let dentro = false, mejor = 9;
      for (const b of blobs) { const dx = (i - b.x) / b.r, dy = (j - b.y) / (b.r * 0.86), d2 = dx * dx + dy * dy; if (d2 <= 1) { dentro = true; mejor = Math.min(mejor, dx * 0.5 + dy * 0.7); } }
      if (!dentro) continue;
      const l = U.clamp(0.55 - mejor * 0.55 - (j / R) * 0.25 + (U.hash(i, j, seed + 7) - 0.5) * 0.45, 0, 0.999);
      p.px(c[0] + i, c[1] + j, cols[Math.floor(l * cols.length)]);
    }
    if (o.frutos) for (let k = 0; k < o.frutos.n; k++) { const i = Math.round((U.hash(k, 4, seed) - 0.5) * R * 1.5), j = Math.round((U.hash(k, 5, seed) - 0.3) * R * 1.1); p.px(c[0] + i, c[1] + j, o.frutos.c); if (o.frutos.c2) p.px(c[0] + i, c[1] + j - 1, o.frutos.c2); }
    return c;
  }
  // tronco vertical de árbol (2-3 px) desde z0 hasta z1
  function tronco(p, x, y, z0, z1, c1, c2) {
    const a = p.P(x, y, z0), b = p.P(x, y, z1);
    rect(p, a[0] - 1, b[1], 1, a[1] - b[1], c1 || '#5a3c22'); rect(p, a[0], b[1], 1, a[1] - b[1], c2 || '#3e2814'); rect(p, a[0] + 1, b[1] + 2, 1, a[1] - b[1] - 2, c2 || '#3e2814');
  }
  // carpa o torre redonda a franjas: pared de z0 a z1 y techo cónico de alto h (con vuelo y festón)
  function carpa(p, x, y, r, z0, z1, h, c1, c2, o) {
    o = o || {};
    const ctx = p.ctx, a0 = p.P(x, y, z0), a1 = p.P(x, y, z1), rx = 22.6 * r, ry = 11.3 * r, n = Math.floor(rx), fr = o.franja || 4;
    const pinta = (c, luz) => { ctx.fillStyle = rgb(sc(c, luz)); };
    if (z1 > z0) for (let i = -n; i <= n; i++) {
      const t = i / rx, e = ry * Math.sqrt(Math.max(0, 1 - t * t)), luz = 1.08 - 0.4 * ((t + 1) / 2);
      pinta(Math.floor((i + n) / fr) % 2 ? c1 : c2, luz);
      ctx.fillRect(a0[0] + i, Math.round(a1[1] + e), 1, Math.max(1, Math.round(a0[1] - a1[1])));
    }
    const rc = r * (1 + (o.vuelo === undefined ? 0.18 : o.vuelo)), cx = 22.6 * rc, cy = 11.3 * rc, m = Math.floor(cx);
    for (let i = -m; i <= m; i++) {
      const t = i / cx, e = cy * Math.sqrt(Math.max(0, 1 - t * t)), arriba = a1[1] - h * (1 - Math.abs(t)), luz = 1.12 - 0.42 * ((t + 1) / 2);
      pinta(Math.floor((i + m) / fr) % 2 ? c1 : c2, luz);
      ctx.fillRect(a1[0] + i, Math.round(arriba), 1, Math.max(1, Math.round(a1[1] + e - arriba)));
      if (o.feston && (i + m) % 4 < 2) ctx.fillRect(a1[0] + i, Math.round(a1[1] + e), 1, 2);
    }
    const cima = [a1[0], Math.round(a1[1] - h)];
    if (o.banderin) { p.line(cima, [cima[0], cima[1] - 6], '#3a2a1a'); rect(p, cima[0] + 1, cima[1] - 6, 4, 1, o.banderin); rect(p, cima[0] + 1, cima[1] - 5, 3, 1, o.banderin); p.px(cima[0] + 1, cima[1] - 4, o.banderin); }
    return cima;
  }
  // cúpula bulbosa (cebolla) sobre (x, y, z), radio r casillas y alto h px, con remate de oro
  function bulbo(p, x, y, z, r, h, mat, o) {
    o = o || {};
    const c0 = p.P(x, y, z), rx = 22.6 * r, col = colorDe(mat);
    for (let j = 0; j <= h; j++) {
      const s = j / h, pr = s < 0.4 ? 0.72 + 0.28 * Math.sin((s / 0.4) * Math.PI / 2) : Math.pow(Math.cos(((s - 0.4) / 0.6) * Math.PI / 2), 1.25);
      const w = Math.round(rx * pr * (o.ancho || 1.1));
      for (let i = -w; i <= w; i++) {
        const t = i / Math.max(1, w), luz = 1.14 - 0.46 * ((t + 1) / 2) + (Math.abs(t + 0.4) < 0.12 ? 0.16 : 0);
        p.ctx.fillStyle = rgb(sc(col, luz)); p.ctx.fillRect(c0[0] + i, c0[1] - j, 1, 1);
        if (o.gajos && i % o.gajos === 0 && Math.abs(t) < 0.9) { p.ctx.fillStyle = rgb(sc(col, luz * 0.78)); p.ctx.fillRect(c0[0] + i, c0[1] - j, 1, 1); }
      }
    }
    const top = [c0[0], c0[1] - h];
    const remate = o.remate || GOLD;
    for (let k = 1; k <= (o.punta || 5); k++) p.px(top[0], top[1] - k, k === (o.punta || 5) ? GLINT : remate);
    p.px(top[0] - 1, top[1] - 2, remate); p.px(top[0] + 1, top[1] - 2, remate);
    return top;
  }
  // techo a cuatro aguas con las puntas levantadas (pagoda, templos de oriente)
  function techoOriente(p, b, zb, ht, mat, vuelo) {
    const r = p.roof(b.x, b.y, b.w, b.h, zb, ht, mat, 0.01, vuelo, 'x');
    const x0 = b.x - vuelo, y0 = b.y - vuelo, x1 = b.x + b.w + vuelo, y1 = b.y + b.h + vuelo, c = rgb(sc(colorDe(mat), 0.7)), cl = rgb(sc(colorDe(mat), 1.15));
    const L = p.P(x0, y1, zb), R = p.P(x1, y0, zb), F = p.P(x1, y1, zb);
    for (const [q, d] of [[L, -1], [R, 1]]) { p.px(q[0] + d, q[1] - 1, c); p.px(q[0] + 2 * d, q[1] - 2, c); p.px(q[0] + 3 * d, q[1] - 4, cl); p.px(q[0] + 3 * d, q[1] - 3, c); }
    p.px(F[0], F[1] + 1, c); p.px(F[0] - 1, F[1] + 1, c); p.px(F[0] + 1, F[1] + 1, c);
    return r;
  }
  // prisma de cristal: caja de dos caras con punta piramidal y un brillo
  function prisma(p, x, y, r, z0, z1, punta, c) {
    const cL = sc(c, 1.0), cR = sc(c, 0.74), ap = p.P(x + r / 2, y + r / 2, z1 + punta);
    p.box(x, y, r, r, z0, z1, cL, cR);
    p.fill([p.P(x, y + r, z1), p.P(x + r, y + r, z1), ap], sc(c, 1.15), 1, 0);
    p.fill([p.P(x + r, y + r, z1), p.P(x + r, y, z1), ap], sc(c, 0.86), 1, 0);
    p.line(p.P(x + r, y + r, z0), p.P(x + r, y + r, z1), 'rgba(255,255,255,0.75)');
    p.line(p.P(x + r * 0.25, y + r, z0 + 2), p.P(x + r * 0.25, y + r, z1 - 1), 'rgba(255,255,255,0.45)');
    p.px(ap[0], ap[1], '#ffffff');
    return ap;
  }
  // pino (con nieve opcional): pisos de triángulos
  function pino(p, x, y, z, h, nieve) {
    const b = p.P(x, y, z), w = Math.round(h * 0.42);
    rect(p, b[0] - 1, b[1] - 3, 2, 3, '#4a3020');
    for (let k = 0; k < 3; k++) {
      const top = b[1] - 3 - h + k * h * 0.28, base = b[1] - 3 - (2 - k) * h * 0.22, ww = Math.round(w * (0.55 + k * 0.22));
      for (let j = Math.round(top); j <= base; j++) {
        const f = (j - top) / Math.max(1, base - top), hw = Math.round(ww * f);
        for (let i = -hw; i <= hw; i++) p.px(b[0] + i, j, i < 0 ? '#2e6a3a' : '#22502c');
        if (nieve) { p.px(b[0] - hw, j, '#f4f8fc'); if (j - top < 2 || j === Math.round(base)) for (let i = -hw; i <= hw; i++) if (j - top < 2 || U.hash(i, j, 9) < 0.5) p.px(b[0] + i, j, '#f4f8fc'); }
      }
    }
  }
  // ventana con luz de un color (en la pared L o R de b)
  function ventana(p, b, side, u, z, wd, ht, luz, marco) {
    p.quad(b, side, u - wd / 2, u + wd / 2, z, z + ht, marco || '#2a1e18');
    p.quad(b, side, u - wd / 2 + 0.05, u + wd / 2 - 0.05, z + 1, z + ht - 1, luz);
  }
  // líneas de sillares sobre una cara (para muros de un color liso)
  function sillares(p, b, side, z0, z1, c, alto) {
    const len = side === 'L' ? b.w : b.h;
    for (let z = z0 + (alto || 4), k = 0; z < z1; z += alto || 4, k++) {
      p.line(p.wp(b, side, 0, z), p.wp(b, side, len, z), c);
      for (let u = (k % 2) * 0.22 + 0.1; u < len; u += 0.44) p.line(p.wp(b, side, u, z), p.wp(b, side, u, z + (alto || 4) - 1), c);
    }
  }
  // puntas sobre una línea de pantalla (cresta del dragón, púas)
  function puas(p, a, b, c, alto, paso) {
    const n = Math.ceil(Math.abs(b[0] - a[0]));
    for (let i = 1; i < n; i += paso || 5) {
      const t = i / n, x = Math.round(a[0] + (b[0] - a[0]) * t), y = Math.round(a[1] + (b[1] - a[1]) * t);
      for (let k = 0; k < alto; k++) { const w = Math.max(0, Math.round((alto - k) / 2) - 1); rect(p, x - w, y - k, 2 * w + 1, 1, k === alto - 1 ? '#ffb070' : c); }
    }
  }
  const barril = (p, x, y, z) => { p.box(x, y, 0.26, 0.26, z || 0, (z || 0) + 6, [128, 84, 46], [96, 62, 34], [156, 114, 70]); const q = p.P(x + 0.26, y + 0.26, (z || 0) + 2); p.px(q[0] - 1, q[1], '#3a2a1a'); p.px(q[0] + 1, q[1], '#3a2a1a'); };
  const antorcha = (p, x, y, z, ht) => { const a = p.P(x, y, z), t = p.P(x, y, z + ht); p.line(a, t, '#3a2414'); rect(p, t[0] - 1, t[1] - 3, 3, 2, '#e86a20'); p.px(t[0], t[1] - 4, '#ffd060'); p.px(t[0], t[1] - 3, '#fff0a0'); };

  // pixel art suelto
  const CALAVERA = ['H.............H', 'HH...........HH', '.HHbbbbbbbbbHH.', '..bbbbbbbbbbb..', '.bbkkbbbbbkkbb.', '.bbkoobbbookbb.', '.bbbbbbbbbbbbb.', '..bbbbnbnbbbb..', '..dbbbbbbbbbd..', '...t.t.t.t.t...', '...t.t.t.t.t...'];
  const PAL_CAL = { H: '#d8c8a8', b: '#e8dcc0', k: '#2a1a14', o: '#ff8a20', n: '#5a4a3a', d: '#b8a888', t: '#f4ecd8' };
  const ORO = ['....yY....', '..yyYyyy..', '.yYyrYyyY.', 'yyyyYyyByy', 'YyyyyyYyyy'];
  const PAL_ORO = { y: '#e8b83a', Y: '#fff0a0', r: '#d02838', B: '#3a7ae8' };
  const FANTASMA = ['..www..', '.wwwww.', 'wwkwkww', 'wwwwwww', 'wwwoww.', 'wwwwwww', 'ww.w.ww', 'w..w..w'];
  const PAL_FANT = { w: '#e8f0ec', k: '#1a2a24', o: '#2a3a34' };
  const MURCIELAGO = ['k.....k', 'kk.k.kk', '.kkkkk.', '..k.k..'];
  const CALABAZA = ['...g...', '.ooOoo.', 'oOyOyOo', 'oOOOOOo', 'oyyyyyo', '.ooooo.'];
  const PAL_CALAB = { g: '#4a7a2a', o: '#d8701c', O: '#f08a2a', y: '#ffd040' };
  const CAMELLO = ['....hh.........', '...hhhh..bb.....', '...h.hh.bbbb....', '.......bbbbbbb..', '......bbbbbbbbbt', '.....hbbbbbbbbbt', '.....hbbbbbbbbb.', '......bb....bb..', '......b.b...b.b.', '......b.b...b.b.', '......k.k...k.k.'];
  const PAL_CAM = { h: '#c89a5a', b: '#c89a5a', t: '#8a6a3a', k: '#4a3420' };
  const CALAVERA_P = ['.www.', 'wkwkw', 'wwwww', '.w.w.'];

  // ===================== EDIFICIOS =====================

  // Guarida del Dragón (taberna): la taberna metida en una roca, con una calavera de dragón por puerta, crestas en el
  // tejado, el tesoro amontonado y antorchas.
  T['dragon:edificio'] = 10;
  A['dragon:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [74, 56, 46]);
    motas(p, 0.05, 0.05, 2.95, 2.95, 90, ['#3a2a22', '#5a3a2c', '#8a5a3a', '#2a1e1a'], 11);
    // la roca a la espalda, en gradas
    p.box(0.05, 0.05, 2.5, 0.75, 0, 30, 'rock', 'rock', 'rock');
    p.box(0.05, 0.05, 0.8, 2.6, 0, 24, 'rock', 'rock', 'rock');
    p.box(0.3, 0.1, 1.2, 0.5, 30, 38, 'rock', 'rock', 'rock');
    p.box(1.85, 0.15, 0.4, 0.4, 30, 44, 'rock'); m.smoke.push(p.P(2.05, 0.35, 44));
    const b = { x: 0.6, y: 0.7, w: 2.05, h: 1.95 };
    p.box(b.x, b.y, b.w, b.h, 0, 16, 'rust');
    for (const [u, z] of [[0.35, 6], [1.65, 6]]) ventana(p, b, 'L', u, z, 0.26, 6, '#ff9a3a');
    ventana(p, b, 'R', 0.5, 8, 0.26, 6, '#e8762a'); ventana(p, b, 'R', 1.45, 8, 0.26, 6, '#e8762a');
    // zarpazos en la pared
    for (let k = 0; k < 3; k++) p.line(p.wp(b, 'R', 0.85 + k * 0.08, 13), p.wp(b, 'R', 1.05 + k * 0.08, 5), '#3a160c');
    p.door(b, 'L', 1.0, 0.5, 10, 0);
    const r = p.roof(b.x, b.y, b.w, b.h, 16, 13, 'obsidiana', 0.45, 0.18, 'x');
    puas(p, r[0], r[1], '#b8301c', 5, 5);
    sello(p, CALAVERA, PAL_CAL, b.x + 1.0, b.y + b.h, 9);
    antorcha(p, b.x + 0.55, b.y + b.h + 0.12, 0, 11); antorcha(p, b.x + 1.45, b.y + b.h + 0.12, 0, 11);
    sello(p, ORO, PAL_ORO, 2.7, 2.75, 0);
    if (tier >= 2) sello(p, ORO, PAL_ORO, 2.25, 2.9, 0, true);
    p.flag(0.45, 0.35, 38, col, 12);
  };

  // Taberna embrujada: tablas negras, ventanas verdes clavadas, un torreón con el cono torcido, fantasma, murciélagos,
  // lápida y calabazas.
  T['nomuertos:edificio'] = 14;
  A['nomuertos:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [60, 64, 56]);
    motas(p, 0.05, 0.05, 2.95, 2.95, 80, ['#3a3e32', '#5a5a44', '#2a2e26', '#6a6448'], 13);
    const b = { x: 0.3, y: 0.35, w: 2.15, h: 2.25 };
    p.box(b.x, b.y, b.w, b.h, 0, 8, 'rock');
    p.box(b.x, b.y, b.w, b.h, 8, 21, [70, 62, 76], [52, 46, 58]);
    for (let u = 0.18; u < b.w; u += 0.27) p.line(p.wp(b, 'L', u, 8), p.wp(b, 'L', u + 0.03, 21), '#3a3242');
    for (let u = 0.18; u < b.h; u += 0.27) p.line(p.wp(b, 'R', u, 8), p.wp(b, 'R', u - 0.03, 21), '#2e2836');
    for (const [s, u, z] of [['L', 0.45, 12], ['L', 1.75, 12], ['R', 0.55, 12], ['R', 1.6, 12]]) {
      ventana(p, b, s, u, z, 0.3, 6, '#7aff8a', '#1a1a20');
      p.line(p.wp(b, s, u - 0.17, z + 1), p.wp(b, s, u + 0.17, z + 5), '#6a5a40'); p.line(p.wp(b, s, u + 0.17, z + 1), p.wp(b, s, u - 0.17, z + 5), '#6a5a40');
    }
    p.door(b, 'L', 1.1, 0.5, 9, 0);
    // tejado torcido: la cumbrera baja hacia el frente
    const al = 0.16, x0 = b.x - al, x1 = b.x + b.w + al, y0 = b.y - al, y1 = b.y + b.h + al, cx = b.x + b.w / 2 + 0.1, zt = 21;
    cara(p, [[x0, y0, zt], [cx - 0.12, y0, zt + 17], [cx, y1, zt + 12], [x0, y1, zt - 1]], 'pizarra', 1.0);
    cara(p, [[cx - 0.12, y0, zt + 17], [x1, y0, zt], [x1, y1, zt - 2], [cx, y1, zt + 12]], 'pizarra', 0.72);
    cara(p, [[b.x, b.y + b.h, zt], [cx, b.y + b.h, zt + 11], [b.x + b.w, b.y + b.h, zt - 1]], [62, 54, 68], 1);
    p.line(p.P(cx - 0.12, y0, zt + 17), p.P(cx, y1, zt + 12), '#22202a');
    p.info.roofs.push({ r0: [cx - 0.12, y0], r1: [cx, y1], z: zt + 12 });
    const ow = p.P(cx, b.y + b.h, zt + 5); rect(p, ow[0] - 1, ow[1] - 1, 3, 3, '#7aff8a'); p.px(ow[0], ow[1], '#d8ffd8');
    p.box(0.75, 0.6, 0.3, 0.3, 28, 40, 'rock'); m.smoke.push(p.P(0.9, 0.75, 40));
    // torreón con el cono torcido
    cilindro(p, 2.55, 0.7, 0.34, 0, 28, [76, 68, 84], { bandas: [9, 18] });
    const c = carpa(p, 2.55, 0.7, 0.34, 28, 28, 16, [70, 74, 92], [58, 62, 80], { franja: 50, vuelo: 0.25 });
    rect(p, c[0] + 1, c[1] - 1, 2, 2, '#46485a'); rect(p, c[0] + 3, c[1] - 2, 2, 1, '#46485a'); p.px(c[0] + 5, c[1] - 1, '#46485a');
    const tv = p.P(2.55 + 0.34, 0.7 + 0.1, 18); rect(p, tv[0] - 2, tv[1], 2, 4, '#7aff8a');
    // fantasma, murciélagos, lápida y calabazas
    sello(p, FANTASMA, PAL_FANT, 2.5, 1.3, 40);
    sello(p, MURCIELAGO, { k: '#1a1420' }, 0.4, 0.2, 50); sello(p, MURCIELAGO, { k: '#1a1420' }, 1.4, -0.2, 58);
    p.box(2.65, 2.55, 0.12, 0.32, 0, 8, [130, 130, 138], [100, 100, 108], [150, 150, 158]);
    const lp = p.P(2.71, 2.87, 8); rect(p, lp[0] - 1, lp[1] - 1, 3, 1, '#8a8a92');
    sello(p, CALABAZA, PAL_CALAB, 0.7, 2.85, 0); sello(p, CALABAZA, PAL_CALAB, 2.2, 2.92, 0, true);
    if (tier >= 2) { const t0 = p.P(0.15, 1.6, 0); p.line(t0, [t0[0] - 2, t0[1] - 16], '#3a2e24'); p.line([t0[0] - 2, t0[1] - 10], [t0[0] - 7, t0[1] - 15], '#3a2e24'); p.line([t0[0] - 1, t0[1] - 13], [t0[0] + 3, t0[1] - 19], '#3a2e24'); }
    p.flag(0.4, 0.45, 25, col, 8);
  };

  // Caravasar de adobe: muralla cuadrada con patio y palmera, puerta en arco, cúpula blanca, alminar y un camello.
  T['desierto:edificio'] = 10;
  A['desierto:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [216, 192, 140]);
    motas(p, 0.05, 0.05, 2.95, 2.95, 70, ['#c8a870', '#e8d4a0', '#b89860'], 17);
    const AD = [214, 176, 118], ADs = [176, 140, 90], ADt = [232, 200, 146];
    // alminar y cúpula al fondo
    p.box(2.35, 0.12, 0.42, 0.42, 0, 40, AD, ADs, ADt);
    p.box(2.3, 0.07, 0.52, 0.52, 34, 36, ADt, ADs, ADt);
    cilindro(p, 2.56, 0.33, 0.19, 36, 42, AD);
    bulbo(p, 2.56, 0.33, 42, 0.17, 7, [242, 236, 222], { punta: 3 });
    cilindro(p, 0.75, 0.75, 0.48, 10, 18, AD);
    cilindro(p, 0.75, 0.75, 0.48, 18, 18, [244, 240, 228], { tapa: 'cupula', h: 11 });
    const cm = p.P(0.75, 0.75, 29); p.px(cm[0], cm[1], GOLD); p.px(cm[0], cm[1] - 1, GOLD); p.px(cm[0], cm[1] - 2, GLINT);
    // muros del fondo, patio y palmera
    p.box(0.2, 0.2, 2.6, 0.35, 0, 14, 'arena', 'arena', ADt);
    p.box(0.2, 0.2, 0.35, 2.6, 0, 14, 'arena', 'arena', ADt);
    suelo(p, 0.55, 0.55, 2.45, 2.45, [196, 170, 120], 1);
    const pt = p.P(1.5, 1.5, 1), pc = [pt[0] + 3, pt[1] - 32];
    for (let k = 0; k < 32; k++) { const x = Math.round(pt[0] + (k / 32) * 3), y = pt[1] - k; p.px(x, y, k % 3 ? '#8a6a3a' : '#6a4a28'); p.px(x + 1, y, '#5a3e22'); }
    for (const [dx, dy] of [[-10, 3], [10, 4], [-7, -3], [8, -3], [0, -5], [-12, 7], [12, 8]]) { const e = [pc[0] + dx, pc[1] + dy]; p.line(pc, e, '#3e7a2a'); p.line([pc[0], pc[1] + 1], [e[0], e[1] + 1], '#2a5a1c'); }
    rect(p, pc[0] - 1, pc[1] + 1, 3, 2, '#6a3a1a');
    // muros del frente, con almenas escalonadas y franja de azulejos
    p.box(0.2, 2.45, 2.6, 0.35, 0, 14, 'arena', 'arena', ADt);
    p.box(2.45, 0.2, 0.35, 2.6, 0, 14, 'arena', 'arena', ADt);
    const f = { x: 0.2, y: 2.45, w: 2.6, h: 0.35 }, d = { x: 2.45, y: 0.2, w: 0.35, h: 2.6 };
    for (let u = 0.1; u < 2.5; u += 0.34) { p.box(f.x + u, f.y + 0.1, 0.16, 0.16, 14, 17, AD, ADs, ADt); p.box(d.x + 0.1, d.y + u, 0.16, 0.16, 14, 17, AD, ADs, ADt); }
    for (let u = 0.05; u < 2.6; u += 0.12) { const a = p.wp(f, 'L', u, 11), q = p.wp(d, 'R', u, 11); p.px(a[0], a[1], (u * 10 | 0) % 2 ? '#2a6ab8' : '#e8e0d0'); p.px(q[0], q[1], (u * 10 | 0) % 2 ? '#1e5098' : '#c8c0b0'); }
    // la puerta en arco
    p.quad(f, 'L', 1.0, 1.6, 0, 8, '#3a2414');
    const ar = p.wp(f, 'L', 1.3, 8);
    for (let k = -4; k <= 4; k++) { const hh = Math.round(Math.sqrt(16 - k * k) * 0.9); rect(p, ar[0] + k * 1.2, ar[1] - hh + k * 0.5, 2, hh + 1, '#3a2414'); }
    p.quad(f, 'L', 1.07, 1.53, 0, 7, [120, 74, 40], 0.9);
    p.line(p.wp(f, 'L', 1.3, 0), p.wp(f, 'L', 1.3, 7), '#5a3a1e');
    // alfombra colgada y camello
    p.quad(d, 'R', 0.9, 1.5, 4, 11, [168, 40, 40]); p.quad(d, 'R', 1.0, 1.4, 6, 9, [232, 180, 60]);
    for (let u = 0.92; u < 1.5; u += 0.08) { const q = p.wp(d, 'R', u, 4); p.px(q[0], q[1] + 1, '#e8d8b0'); }
    sello(p, CAMELLO, PAL_CAM, 2.95, 2.95, 0, true);
    p.flag(2.56, 0.33, 50, col, 8);
  };

  // Taberna de fiesta: toldo a rayas al frente, techo a rayas, guirnaldas de luces y banderines, globos, mesas con
  // sombrilla y un jarro gigante de letrero.
  T['fiesta:edificio'] = 8;
  A['fiesta:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, 'losa');
    motas(p, 0.05, 0.05, 2.95, 2.95, 110, ['#ff4060', '#ffd84a', '#40c0ff', '#60e070', '#ff80d0'], 19);
    const b = { x: 0.3, y: 0.3, w: 2.2, h: 2.1 };
    p.box(b.x, b.y, b.w, b.h, 0, 18, [240, 228, 206], [206, 192, 170]);
    p.quad(b, 'L', 0, b.w, 0, 3, [176, 40, 48]); p.quad(b, 'R', 0, b.h, 0, 3, [140, 30, 40]);
    for (const u of [0.4, 1.8]) ventana(p, b, 'L', u, 9, 0.3, 6, '#ffd070');
    for (const u of [0.5, 1.5]) ventana(p, b, 'R', u, 9, 0.3, 6, '#f0b850');
    p.door(b, 'L', 1.1, 0.5, 9, 0);
    const r = p.roof(b.x, b.y, b.w, b.h, 18, 13, 'canvasR', 0.5, 0.2, 'x');
    p.box(1.9, 0.6, 0.3, 0.3, 24, 33, 'piedra'); m.smoke.push(p.P(2.05, 0.75, 33));
    // toldo a rayas sobre la puerta
    for (let k = 0; k < 8; k++) {
      const u0 = 0.2 + k * 0.225, u1 = u0 + 0.225, yy = b.y + b.h;
      cara(p, [[b.x + u0, yy, 12], [b.x + u1, yy, 12], [b.x + u1, yy + 0.45, 8], [b.x + u0, yy + 0.45, 8]], k % 2 ? [236, 230, 214] : [200, 40, 50], 1.05);
      const q = p.P(b.x + u0 + 0.11, yy + 0.45, 8); rect(p, q[0] - 1, q[1], 3, 2, k % 2 ? '#e8e0cc' : '#b02838');
    }
    for (const u of [0.25, 2.0]) p.box(b.x + u, b.y + b.h + 0.4, 0.06, 0.06, 0, 8, 'darkwood');
    // jarro gigante en la esquina
    const j = p.P(2.62, 0.55, 22);
    rect(p, j[0], j[1] - 10, 7, 10, '#e8b83a'); rect(p, j[0], j[1] - 12, 7, 3, '#fffaf0'); rect(p, j[0] + 7, j[1] - 8, 2, 1, '#c89a2a'); rect(p, j[0] + 8, j[1] - 8, 1, 5, '#c89a2a'); rect(p, j[0] + 7, j[1] - 4, 2, 1, '#c89a2a');
    rect(p, j[0] + 1, j[1] - 9, 1, 8, '#fff0a0'); p.line(p.P(2.55, 0.55, 14), [j[0] + 3, j[1]], '#3a2414');
    // guirnaldas y banderines
    const e1 = p.P(b.x - 0.15, b.y + b.h + 0.15, 17), e2 = p.P(b.x + b.w + 0.15, b.y + b.h + 0.15, 17), e3 = p.P(b.x + b.w + 0.15, b.y - 0.15, 17);
    const poste = (x, y) => { p.box(x, y, 0.06, 0.06, 0, 16, 'darkwood'); return p.P(x + 0.03, y + 0.03, 16); };
    const q1 = poste(0.12, 2.85), q2 = poste(2.85, 2.85), q3 = poste(2.85, 0.15);
    guirnalda(p, e1, q1, ['#ffe070', '#ff7050', '#80e0ff', '#a0ff80'], { caida: 3 });
    guirnalda(p, e2, q2, ['#ffe070', '#ff7050', '#80e0ff', '#a0ff80'], { caida: 3 });
    guirnalda(p, e3, q3, ['#ffe070', '#ff7050', '#80e0ff', '#a0ff80'], { caida: 3 });
    guirnalda(p, r[1], q2, ['#ff4060', '#ffd84a', '#40a0ff', '#60e070'], { banderin: true, caida: 6, paso: 4 });
    // globos atados al poste del frente
    for (const [dx, dy, c] of [[-3, -9, '#ff4060'], [2, -11, '#40a0ff'], [0, -15, '#ffd84a'], [5, -7, '#60e070']]) {
      const g = [q2[0] + dx, q2[1] + dy];
      p.line(q2, [g[0], g[1] + 3], '#e8e8e8');
      rect(p, g[0] - 1, g[1] - 2, 3, 4, c); rect(p, g[0] - 2, g[1] - 1, 5, 2, c); p.px(g[0] - 1, g[1] - 1, '#ffffff');
    }
    // mesa con sombrilla
    p.box(1.6, 2.62, 0.3, 0.3, 0, 4, 'tabla', 'darkwood', 'tabla');
    carpa(p, 1.75, 2.77, 0.26, 10, 10, 5, [236, 230, 214], [200, 40, 50], { franja: 3, vuelo: 0.3 });
    p.line(p.P(1.75, 2.77, 4), p.P(1.75, 2.77, 10), '#5a3a1e');
    barril(p, 2.6, 2.0, 0); barril(p, 2.6, 2.35, 0);
  };

  // Muelle de pescadores con velas (piratas): mástil con velas cuadradas y cofa, bandera pirata, jarcias, cañón,
  // cofre y barriles.
  T['piratas:edificio'] = 26;
  A['piratas:edificio'] = function (p, col, m, tier) {
    p.box(0, 0, 2, 2, 0, 3, 'tabla', 'darkwood', 'tabla');
    for (const [x, y] of [[0, 1.85], [0.9, 1.85], [1.85, 1.85], [1.85, 0.9], [1.85, 0]]) p.box(x, y, 0.15, 0.15, 0, 6, 'darkwood');
    const cu = p.P(1.92, 1.92, 6); p.line(cu, p.P(1.92, 1.1, 3), '#c8b890');
    // mástil
    const mx = 0.75, my = 0.85, top = 52;
    p.box(mx, my, 0.12, 0.12, 3, top, [92, 60, 34], [70, 44, 24]);
    const vela = (z0, z1, w) => {
      const a = p.P(mx + 0.06 - w, my + 0.25, z1), b = p.P(mx + 0.06 + w, my + 0.25, z1), c = p.P(mx + 0.06 + w, my + 0.25, z0), d = p.P(mx + 0.06 - w, my + 0.25, z0);
      p.ctx.fillStyle = '#efe6cc'; p.ctx.beginPath(); p.ctx.moveTo(a[0], a[1]); p.ctx.lineTo(b[0], b[1]); p.ctx.quadraticCurveTo((b[0] + c[0]) / 2 + 3, (b[1] + c[1]) / 2, c[0], c[1]); p.ctx.lineTo(d[0], d[1]); p.ctx.quadraticCurveTo((a[0] + d[0]) / 2 + 3, (a[1] + d[1]) / 2, a[0], a[1]); p.ctx.fill();
      for (let k = 1; k < 4; k++) { const t = k / 4; p.line([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [d[0] + (c[0] - d[0]) * t + 1, d[1] + (c[1] - d[1]) * t], 'rgba(60,84,160,0.9)'); }
      p.line(a, b, '#5a3a1e');
    };
    vela(14, 30, 0.55); vela(32, 44, 0.42);
    const cofa = p.P(mx + 0.06, my + 0.06, 46); rect(p, cofa[0] - 3, cofa[1] - 3, 7, 3, '#5a3a1e'); rect(p, cofa[0] - 3, cofa[1] - 3, 7, 1, '#8a6038');
    // bandera pirata
    const bt = p.P(mx + 0.06, my + 0.06, top);
    p.line(bt, [bt[0], bt[1] - 5], '#3a2414');
    rect(p, bt[0] + 1, bt[1] - 5, 9, 6, '#14141a');
    const cs = [bt[0] + 3, bt[1] - 4]; for (let j = 0; j < CALAVERA_P.length; j++) for (let i = 0; i < 5; i++) if (CALAVERA_P[j][i] === 'w') p.px(cs[0] + i, cs[1] + j, '#f0f0f0');
    // jarcias
    for (const q of [p.P(0.05, 1.95, 4), p.P(1.95, 0.05, 4), p.P(1.95, 1.95, 6)]) p.line(p.P(mx + 0.06, my + 0.06, 45), q, 'rgba(60,40,24,0.85)');
    // cofre, barriles y cañón
    p.box(0.15, 1.35, 0.42, 0.3, 3, 8, [140, 86, 40], [110, 64, 30], [170, 110, 56]);
    p.line(p.P(0.15, 1.65, 6), p.P(0.57, 1.65, 6), GOLD2); const cc = p.P(0.36, 1.65, 5); rect(p, cc[0], cc[1] - 1, 2, 2, GOLD);
    sello(p, ORO, PAL_ORO, 0.36, 1.5, 8);
    barril(p, 1.45, 0.2, 3); barril(p, 1.45, 0.5, 3); barril(p, 1.47, 0.35, 9);
    p.box(1.25, 1.35, 0.5, 0.18, 3, 6, [60, 60, 66], [44, 44, 50], [80, 80, 88]);
    const bo = p.P(1.75, 1.44, 5); rect(p, bo[0], bo[1] - 2, 2, 3, '#1a1a1e');
    for (const [x, y] of [[1.3, 1.55], [1.62, 1.55]]) { const w = p.P(x, y, 3); rect(p, w[0] - 1, w[1] - 2, 3, 3, '#5a3a1e'); }
    p.flag(0.1, 0.1, 18, col, 8);
  };

  // Muelle de coral: tablazón rosada, corales de colores, una almeja gigante con su perla, la choza de caracola, estrellas
  // de mar y algas.
  T['mareas:edificio'] = 12;
  function ramaCoral(p, x, y, z, alto, c1, c2, seed) {
    const b = p.P(x, y, z);
    const rama = (x0, y0, dx, len, d) => { let xx = x0, yy = y0; for (let k = 0; k < len; k++) { yy--; if (U.hash(k, d, seed) < 0.4) xx += dx; p.px(xx, yy, k % 3 ? c1 : c2); p.px(xx + 1, yy, c2); if (d < 2 && k === Math.floor(len * 0.5)) rama(xx, yy, -dx, Math.floor(len * 0.6), d + 1); } p.px(xx, yy - 1, '#ffe0e8'); };
    rama(b[0], b[1], 1, alto, 0); rama(b[0] - 1, b[1], -1, Math.floor(alto * 0.8), 0);
  }
  A['mareas:edificio'] = function (p, col, m, tier) {
    p.box(0, 0, 2, 2, 0, 3, 'coral', [176, 90, 78], 'coral');
    for (const [x, y] of [[0, 1.85], [0.9, 1.85], [1.85, 1.85], [1.85, 0.9], [1.85, 0]]) p.box(x, y, 0.15, 0.15, 0, 6, [236, 220, 200], [200, 184, 164], [250, 240, 228]);
    // la choza de caracola
    const cx = 0.55, cy = 0.55;
    cilindro(p, cx, cy, 0.42, 3, 12, [236, 206, 176], { bandas: [6, 9] });
    const c = carpa(p, cx, cy, 0.42, 12, 12, 18, [236, 196, 160], [214, 150, 120], { franja: 3, vuelo: 0.05 });
    for (let k = 0; k < 18; k += 3) { const q = [c[0] - 9 + k, c[1] + 18 - Math.abs(k - 9) * 1.2]; p.px(q[0], q[1], '#a86a50'); }
    p.px(c[0], c[1] - 1, '#fff0e0');
    const pu = p.P(cx + 0.3, cy + 0.36, 3); rect(p, pu[0] - 2, pu[1] - 7, 4, 7, '#3a2018'); rect(p, pu[0] - 1, pu[1] - 8, 2, 1, '#3a2018');
    // corales
    ramaCoral(p, 1.55, 0.25, 3, 16, '#ff7a8a', '#d04a60', 3);
    ramaCoral(p, 0.2, 1.55, 3, 13, '#ffa040', '#d07020', 5);
    ramaCoral(p, 1.75, 1.2, 3, 11, '#b070e0', '#8040b0', 7);
    ramaCoral(p, 1.0, 1.75, 3, 9, '#ff7a8a', '#d04a60', 9);
    // almeja gigante con perla
    const al = p.P(1.2, 1.1, 3);
    for (let i = -6; i <= 6; i++) { const hh = Math.round(Math.sqrt(36 - i * i) * 0.7); rect(p, al[0] + i, al[1] - hh, 1, hh, i % 2 ? '#7ab0c8' : '#5a90a8'); rect(p, al[0] + i, al[1] - hh - 5 + Math.round(Math.abs(i) * 0.3), 1, 3, i % 2 ? '#8ac0d8' : '#6aa0b8'); }
    rect(p, al[0] - 1, al[1] - 5, 3, 3, '#f8f4ff'); p.px(al[0] - 1, al[1] - 5, '#ffffff');
    // estrellas de mar y algas
    for (const [x, y, c2] of [[0.5, 1.4, '#ff8a3a'], [1.4, 0.5, '#e85a8a']]) { const s = p.P(x, y, 3); p.px(s[0], s[1], c2); p.px(s[0] - 1, s[1], c2); p.px(s[0] + 1, s[1], c2); p.px(s[0], s[1] - 1, c2); p.px(s[0] - 2, s[1] + 1, c2); p.px(s[0] + 2, s[1] + 1, c2); }
    for (const [x, y] of [[0.05, 1.0], [1.0, 0.05], [1.9, 1.5]]) { const s = p.P(x, y, 3); for (let k = 0; k < 8; k++) p.px(s[0] + Math.round(Math.sin(k * 0.9) * 1.2), s[1] - k, k % 2 ? '#3a9a5a' : '#2a7a44'); }
    for (const [dx, dy] of [[4, -20], [6, -24], [3, -27]]) { const s = p.P(1.2, 1.1, 3); p.px(s[0] + dx, s[1] + dy, '#c8f0ff'); }
    p.flag(1.9, 0.05, 6, col, 10);
  };

  // Centro Urbano nevado: posada de troncos con techo empinado cubierto de nieve, carámbanos, pinos nevados, muñeco
  // de nieve y ventanas cálidas.
  T['invierno:edificio'] = 8;
  A['invierno:edificio'] = function (p, col, m, tier) {
    suelo(p, -0.05, -0.05, 4.05, 4.05, [236, 242, 248]);
    motas(p, 0, 0, 4, 4, 70, ['#d0dcea', '#ffffff', '#c0d0e4'], 23);
    if (tier >= 3) { // campanario nevado
      p.box(0.15, 0.15, 0.9, 0.9, 0, 50, 'rock');
      p.quad({ x: 0.15, y: 0.15, w: 0.9, h: 0.9 }, 'L', 0.32, 0.58, 40, 46, '#16121a'); p.quad({ x: 0.15, y: 0.15, w: 0.9, h: 0.9 }, 'R', 0.32, 0.58, 40, 46, '#16121a');
      p.roof(0.15, 0.15, 0.9, 0.9, 50, 16, 'hielo', 0.01, 0.12, 'x');
    }
    pino(p, 3.75, 0.3, 0, 30, true);
    const b = { x: 0.45, y: 0.45, w: 3.1, h: 3.1 };
    p.box(b.x, b.y, b.w, b.h, 0, 10, 'rock');
    p.box(b.x, b.y, b.w, b.h, 10, 25, 'bark');
    for (let z = 12; z < 25; z += 3) { p.line(p.wp(b, 'L', 0, z), p.wp(b, 'L', b.w, z), '#3e2814'); p.line(p.wp(b, 'R', 0, z), p.wp(b, 'R', b.h, z), '#2e1e10'); }
    for (const [s, u] of [['L', 0.6], ['L', 2.5], ['R', 0.7], ['R', 1.55], ['R', 2.4]]) {
      ventana(p, b, s, u, 15, 0.36, 7, s === 'L' ? '#ffcf70' : '#e8b050', '#3a2414');
      const q = p.wp(b, s, u - 0.15, 21); p.px(q[0], q[1], '#ffffff'); p.px(q[0] + 1, q[1], '#ffffff');
    }
    p.door(b, 'L', 1.55, 0.7, 11, 0);
    p.quad(b, 'L', 1.0, 1.15, 4, 12, col); p.quad(b, 'L', 1.95, 2.1, 4, 12, col);
    const r = p.roof(b.x, b.y, b.w, b.h, 25, 26, [234, 242, 250], 0.4, 0.3, 'x');
    p.box(2.4, 1.0, 0.42, 0.42, 38, 54, 'rock'); m.smoke.push(p.P(2.61, 1.21, 54));
    capa(p, [[248, 252, 255], [226, 236, 248], [208, 222, 240]], 3, 5);
    const al = 0.3, e0 = p.P(b.x - al, b.y + b.h + al, 25), e1 = p.P(b.x + b.w + al, b.y + b.h + al, 25), e2 = p.P(b.x + b.w + al, b.y - al, 25);
    carambanos(p, e0, e1, 3); carambanos(p, e1, e2, 4);
    pino(p, 0.2, 3.1, 0, 22, true);
    // muñeco de nieve
    const mn = p.P(3.7, 3.4, 0);
    for (const [dy, rr] of [[-3, 4], [-9, 3], [-14, 2]]) for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr + 1) p.px(mn[0] + i, mn[1] + dy + j, i < 0 ? '#ffffff' : '#d8e4f0');
    p.px(mn[0] - 1, mn[1] - 15, '#1a1a1a'); p.px(mn[0] + 1, mn[1] - 15, '#1a1a1a'); p.px(mn[0] + 2, mn[1] - 14, '#ff8a20');
    rect(p, mn[0] - 3, mn[1] - 12, 6, 1, '#c83030'); rect(p, mn[0] - 2, mn[1] - 19, 5, 3, '#1a1a22'); rect(p, mn[0] - 3, mn[1] - 17, 7, 1, '#1a1a22');
    p.flag(r[3][0], r[3][1], 51, col, 13);
  };

  // Palacio imperial: cuerpo de mármol con pórtico de columnas y frontón, gran cúpula púrpura de bulbo con remate de
  // oro, dos torres con cupulitas, alfombra roja y estandartes.
  T['imperio:edificio'] = 26;
  A['imperio:edificio'] = function (p, col, m, tier) {
    const MAR = [236, 230, 218], MARs = [196, 188, 176], PUR = [112, 62, 142];
    p.box(-0.05, -0.05, 4.1, 4.1, 0, 3, 'marbleS', 'marbleS', 'losa');
    // torres laterales
    for (const [x, y] of [[0.4, 3.35], [3.35, 0.4]]) {
      cilindro(p, x, y, 0.34, 3, 36, MAR, { bandas: [14, 26] });
      cilindro(p, x, y, 0.38, 34, 36, [214, 170, 64]);
      bulbo(p, x, y, 36, 0.3, 14, PUR, { gajos: 3 });
      const v = p.P(x + 0.2, y + 0.3, 24); rect(p, v[0] - 1, v[1] - 4, 2, 5, '#2a1e30');
    }
    const b = { x: 0.75, y: 0.75, w: 2.6, h: 2.6 };
    p.box(b.x, b.y, b.w, b.h, 3, 24, MAR, MARs, MAR);
    p.box(b.x - 0.05, b.y - 0.05, b.w + 0.1, b.h + 0.1, 22, 25, [214, 170, 64], [176, 136, 48], [226, 220, 208]);
    for (const u of [0.4, 2.2]) { p.quad(b, 'L', u - 0.15, u + 0.15, 8, 18, GOLD2); p.quad(b, 'L', u - 0.11, u + 0.11, 9, 17, '#3a2a48'); }
    for (const u of [0.45, 1.3, 2.15]) { p.quad(b, 'R', u - 0.15, u + 0.15, 8, 18, GOLD2); p.quad(b, 'R', u - 0.11, u + 0.11, 9, 17, '#2a1e38'); }
    // tambor y gran cúpula
    cilindro(p, 2.05, 2.05, 0.82, 25, 32, MAR, { costillas: 5 });
    bulbo(p, 2.05, 2.05, 32, 0.78, 30, PUR, { gajos: 4, punta: 7 });
    // pórtico
    const po = { x: 1.1, y: b.y + b.h, w: 1.9, h: 0.5 };
    p.box(po.x - 0.1, po.y, po.w + 0.2, po.h + 0.1, 3, 5, MAR, MARs, MAR);
    for (let k = 0; k < 6; k++) p.box(po.x + k * 0.34, po.y + po.h - 0.14, 0.12, 0.12, 5, 19, [246, 242, 234], [206, 200, 190]);
    p.box(po.x - 0.05, po.y + 0.02, po.w + 0.1, po.h, 19, 22, MAR, MARs, MAR);
    cara(p, [[po.x - 0.05, po.y + po.h + 0.02, 22], [po.x + po.w / 2, po.y + po.h + 0.02, 30], [po.x + po.w + 0.05, po.y + po.h + 0.02, 22]], [242, 236, 224], 1);
    const fr = p.P(po.x + po.w / 2, po.y + po.h + 0.02, 25); rect(p, fr[0] - 2, fr[1] - 1, 5, 2, GOLD);
    p.door(b, 'L', 1.6, 0.6, 11, 3);
    p.fill([p.P(1.42, 3.9, 3), p.P(1.78, 3.9, 3), p.P(1.78, 4.05, 0), p.P(1.42, 4.05, 0)], [176, 30, 44], 1, 0);
    p.fill([p.P(1.42, 3.35, 3.1), p.P(1.78, 3.35, 3.1), p.P(1.78, 3.9, 3.1), p.P(1.42, 3.9, 3.1)], [196, 36, 52], 1, 0);
    p.quad(b, 'R', 0.85, 0.98, 6, 20, col); p.quad(b, 'R', 1.62, 1.75, 6, 20, col);
    p.flag(2.05, 2.05, 75, col, 8);
  };

  // Cuartel con gradas (torneo): tribuna escalonada con toldo a rayas y palco, la valla de la justa, una carpa con su
  // banderín, lanzas y escudos.
  T['torneo:edificio'] = 6;
  A['torneo:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [150, 120, 80]);
    motas(p, 0, 0, 3, 3, 60, ['#8a6a44', '#b89868', '#6a8a3a'], 29);
    // tribuna
    for (let k = 0; k < 4; k++) p.box(0.15, 0.15 + k * 0.26, 2.7, 0.26, 0, 17 - k * 4, 'tabla', 'darkwood', 'tabla');
    for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) {
      if (U.hash(i, k, 41) < 0.25) continue;
      const q = p.P(0.3 + i * 0.29, 0.25 + k * 0.26, 17 - k * 4), c = ['#e85050', '#5080e8', '#e8c050', '#60b060', '#e8e8e8'][Math.floor(U.hash(i, k, 43) * 5)];
      rect(p, q[0], q[1] - 3, 2, 2, c); p.px(q[0], q[1] - 4, '#f0c8a0');
    }
    // palco y toldo
    for (const x of [0.2, 1.4, 2.75]) p.box(x, 1.12, 0.08, 0.08, 1, 28, 'darkwood');
    p.fill([p.P(0.1, 0.1, 34), p.P(2.9, 0.1, 34), p.P(2.9, 1.25, 27), p.P(0.1, 1.25, 27)], 'canvasR', 1.05, 0);
    for (let x = 0.1; x < 2.9; x += 0.2) { const q = p.P(x, 1.25, 27); p.px(q[0], q[1] + 1, Math.round(x * 5) % 2 ? '#f0e8d8' : '#b02838'); p.px(q[0] + 1, q[1] + 2, Math.round(x * 5) % 2 ? '#f0e8d8' : '#b02838'); }
    p.info.roofs.push({ r0: [0.1, 0.6], r1: [2.9, 0.6], z: 34 });
    const pc = p.P(1.45, 1.2, 14); rect(p, pc[0] - 4, pc[1] - 6, 9, 6, rgb(col)); rect(p, pc[0] - 1, pc[1] - 5, 3, 3, GOLD);
    // valla de la justa
    for (let x = 0.2; x < 2.9; x += 0.45) p.box(x, 2.0, 0.07, 0.07, 0, 7, 'darkwood');
    for (let k = 0; k < 6; k++) { const a = p.P(0.2 + k * 0.45, 2.04, 6), b2 = p.P(0.65 + k * 0.45, 2.04, 6); p.line(a, b2, k % 2 ? '#f0e8d8' : '#c03040'); p.line([a[0], a[1] + 1], [b2[0], b2[1] + 1], k % 2 ? '#d8d0c0' : '#a02030'); }
    // carpa del caballero
    carpa(p, 0.6, 2.55, 0.36, 0, 9, 13, [236, 228, 210], col, { franja: 3, banderin: '#ffd84a', feston: true });
    // lanzas y escudos
    for (let k = 0; k < 3; k++) { const a = p.P(2.3 + k * 0.15, 2.65, 0), t = p.P(2.2 + k * 0.15, 2.65, 26); p.line(a, t, k % 2 ? '#e8e0d0' : '#c03040'); p.px(t[0], t[1] - 1, '#d8dce6'); }
    for (const [x, y] of [[1.4, 2.7], [1.75, 2.7]]) { const s = p.P(x, y, 7); rect(p, s[0] - 2, s[1] - 4, 5, 5, rgb(col)); rect(p, s[0] - 1, s[1] + 1, 3, 1, rgb(col)); p.px(s[0], s[1] + 2, rgb(col)); rect(p, s[0], s[1] - 3, 1, 4, GOLD); }
    p.flag(2.8, 0.18, 34, col, 9); p.flag(0.18, 0.18, 34, col, 9);
  };

  // Cuartel de la tormenta: fortaleza oscura con almenas y ventanas azules, torre del pararrayos, nube negra y el rayo.
  T['tormenta:edificio'] = 30;
  A['tormenta:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [70, 72, 82]);
    motas(p, 0, 0, 3, 3, 50, ['#4a4c58', '#5a8ab8', '#3a3c46'], 31);
    const OS = [64, 62, 80], OSs = [44, 42, 58], OSt = [84, 82, 100];
    // torre del pararrayos
    const tw = { x: 1.95, y: 0.2, w: 0.65, h: 0.65 };
    p.box(tw.x, tw.y, tw.w, tw.h, 0, 46, OS, OSs);
    sillares(p, tw, 'L', 0, 46, '#34324a', 5); sillares(p, tw, 'R', 0, 46, '#2a283a', 5);
    ventana(p, tw, 'L', 0.32, 32, 0.18, 7, '#8ae0ff', '#1a1a26');
    p.roof(tw.x, tw.y, tw.w, tw.h, 46, 12, 'obsidiana', 0.01, 0.06, 'x');
    const rt = p.P(tw.x + tw.w / 2, tw.y + tw.h / 2, 58), rp = [rt[0], rt[1] - 12];
    p.line(rt, rp, '#b8c0d0'); p.px(rp[0], rp[1], '#ffffff');
    // nube y rayo
    const nb = [rp[0] - 4, rp[1] - 16];
    for (const [dx, dy, r] of [[-10, 2, 6], [0, 0, 8], [10, 2, 6], [-4, -5, 6], [6, -4, 6], [16, 4, 4], [-16, 4, 4]]) for (let j = -r; j <= r; j++) for (let i = -r - 2; i <= r + 2; i++) if ((i * i) / 1.5 + j * j <= r * r) p.px(nb[0] + dx + i, nb[1] + dy + j, j + dy < -2 ? '#6a6c80' : U.hash(i, j, 5) < 0.5 ? '#3e4052' : '#4a4c60');
    let q = [nb[0] + 2, nb[1] + 7];
    for (const [dx, dy] of [[-3, 4], [3, 3], [-2, 4], [3, 3]]) { const n = [q[0] + dx, q[1] + dy]; p.line(q, n, '#fff8c0'); p.line([q[0] + 1, q[1]], [n[0] + 1, n[1]], '#f0d860'); q = n; }
    p.line(q, rp, '#fff8c0');
    for (const [dx, dy] of [[-3, -1], [3, 1], [-2, 3], [2, -3]]) p.px(rp[0] + dx, rp[1] + dy, '#8ae0ff');
    // la fortaleza
    const b = { x: 0.25, y: 0.85, w: 2.2, h: 1.9 };
    p.box(b.x, b.y, b.w, b.h, 0, 20, OS, OSs, OSt);
    sillares(p, b, 'L', 0, 20, '#34324a'); sillares(p, b, 'R', 0, 20, '#2a283a');
    for (let u = 0; u < b.w - 0.1; u += 0.36) p.box(b.x + u, b.y + b.h - 0.16, 0.2, 0.16, 20, 24, OS, OSs, OSt);
    for (let u = 0; u < b.h - 0.1; u += 0.36) p.box(b.x + b.w - 0.16, b.y + u, 0.16, 0.2, 20, 24, OS, OSs, OSt);
    for (const u of [0.4, 1.8]) ventana(p, b, 'L', u, 9, 0.22, 7, '#8ae0ff', '#1a1a26');
    for (const u of [0.5, 1.4]) ventana(p, b, 'R', u, 9, 0.22, 7, '#6ac0e8', '#1a1a26');
    p.door(b, 'L', 1.1, 0.55, 11, 0);
    // estandarte del rayo
    p.quad(b, 'L', 0.75, 0.98, 6, 18, col); p.quad(b, 'L', 1.25, 1.48, 6, 18, col);
    for (const u of [0.86, 1.36]) { const z0 = p.wp(b, 'L', u, 15); p.line(z0, [z0[0] - 1, z0[1] + 3], '#fff0a0'); p.line([z0[0] - 1, z0[1] + 3], [z0[0] + 1, z0[1] + 4], '#fff0a0'); p.line([z0[0] + 1, z0[1] + 4], [z0[0], z0[1] + 7], '#fff0a0'); }
    puas(p, p.wp(b, 'L', 0, 0), p.wp(b, 'L', b.w, 0), '#8a8aa0', 3, 6);
    p.flag(b.x + 0.1, b.y + 0.1, 24, col, 10);
  };

  // Biblioteca con cúpula de estrellas (arcana): gran cúpula azul noche con estrellas y una luna creciente, telescopio,
  // libros flotando y un círculo de runas en el suelo.
  T['arcana:edificio'] = 20;
  A['arcana:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [70, 74, 110]);
    const rc = p.P(2.4, 2.4, 0);
    for (let a = 0; a < 64; a++) { const t = (a / 64) * Math.PI * 2; p.px(rc[0] + Math.cos(t) * 9, rc[1] + Math.sin(t) * 4.5, a % 4 ? '#7ac8ff' : '#e0f4ff'); }
    for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; p.px(rc[0] + Math.cos(t) * 6, rc[1] + Math.sin(t) * 3, '#a8e0ff'); }
    const PI = [96, 102, 148], PIs = [70, 74, 116];
    const b = { x: 0.3, y: 0.3, w: 2.3, h: 2.3 };
    p.box(b.x, b.y, b.w, b.h, 0, 22, PI, PIs, PI);
    sillares(p, b, 'L', 0, 22, '#5a5e88', 5); sillares(p, b, 'R', 0, 22, '#4a4e76', 5);
    for (const u of [0.45, 1.85]) ventana(p, b, 'L', u, 7, 0.28, 11, '#8ab8ff', '#2a2a48');
    for (const u of [0.5, 1.15, 1.8]) ventana(p, b, 'R', u, 7, 0.28, 11, '#6a98e8', '#2a2a48');
    p.door(b, 'L', 1.15, 0.5, 11, 0);
    p.box(b.x - 0.05, b.y - 0.05, b.w + 0.1, b.h + 0.1, 22, 24, [214, 170, 64], [176, 136, 48], [96, 102, 148]);
    // cúpula de estrellas
    cilindro(p, 1.45, 1.45, 0.92, 24, 30, PI, { costillas: 6 });
    const dz = cilindro(p, 1.45, 1.45, 0.92, 30, 30, [40, 50, 118], { tapa: 'cupula', h: 22 });
    const c1 = p.P(1.45, 1.45, 30), rx = 22.6 * 0.92;
    for (let k = 0; k < 26; k++) {
      const t = (U.hash(k, 1, 51) - 0.5) * 1.8, s = 0.12 + U.hash(k, 2, 51) * 0.8, top = c1[1] - 22 * Math.sqrt(Math.max(0, 1 - t * t)), x = Math.round(c1[0] + t * rx), y = Math.round(c1[1] - (c1[1] - top) * s);
      p.px(x, y, U.hash(k, 3, 51) < 0.3 ? '#fff4c0' : '#ffffff');
      if (k % 7 === 0) { p.px(x - 1, y, '#a8c8ff'); p.px(x + 1, y, '#a8c8ff'); p.px(x, y - 1, '#a8c8ff'); p.px(x, y + 1, '#a8c8ff'); }
    }
    const lu = [dz.cima[0], dz.cima[1] - 2];
    for (const [dx, dy] of [[0, -6], [-1, -5], [-2, -4], [-2, -3], [-2, -2], [-1, -1], [0, 0], [1, -5], [1, -1]]) p.px(lu[0] + dx, lu[1] + dy, GOLD);
    p.line([lu[0], lu[1] + 1], [lu[0], lu[1] + 2], GOLD2);
    // telescopio
    const te = p.P(2.1, 1.0, 40); p.line(te, [te[0] + 12, te[1] - 9], '#b08a3a'); p.line([te[0], te[1] + 1], [te[0] + 12, te[1] - 8], '#7a5a20'); rect(p, te[0] + 11, te[1] - 11, 3, 3, '#d8b860');
    // libros flotando
    for (const [x, y, z, c] of [[2.9, 1.2, 30, '#c03040'], [0.1, 2.6, 26, '#3a8a5a'], [2.8, 2.2, 18, '#d8a030'], [1.0, 0.1, 44, '#7a4ac0']]) { const q = p.P(x, y, z); rect(p, q[0] - 2, q[1] - 1, 5, 3, c); rect(p, q[0] - 2, q[1] - 2, 5, 1, '#f4ecd8'); p.px(q[0] + 4, q[1] + 3, '#c8e4ff'); }
    p.flag(0.4, 0.4, 24, col, 10);
  };

  // Biblioteca sumergida (abismo): el edificio medio hundido en agua oscura, con verdín, columnas rotas, algas que
  // cuelgan, luz verdeazul, burbujas y tentáculos que salen del agua.
  T['abismo:edificio'] = 12;
  A['abismo:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [28, 62, 78]);
    for (let k = 0; k < 22; k++) { const q = p.P(0.1 + U.hash(k, 1, 57) * 2.8, 0.1 + U.hash(k, 2, 57) * 2.8, 0); rect(p, q[0] - 1, q[1], 3, 1, '#4a90a8'); p.px(q[0] + 2, q[1] + 1, '#3a7890'); }
    const VE = [92, 132, 118], VEs = [66, 100, 90];
    const b = { x: 0.35, y: 0.35, w: 2.25, h: 2.2 };
    p.box(b.x, b.y, b.w, b.h, 0, 4, [40, 78, 90], [30, 60, 72]);
    p.box(b.x, b.y, b.w, b.h, 4, 22, VE, VEs);
    sillares(p, b, 'L', 4, 22, '#4a7a6a', 5); sillares(p, b, 'R', 4, 22, '#3a6458', 5);
    for (const u of [0.45, 1.8]) ventana(p, b, 'L', u, 9, 0.28, 9, '#5affd8', '#14282a');
    for (const u of [0.55, 1.6]) ventana(p, b, 'R', u, 9, 0.28, 9, '#3ae0c0', '#14282a');
    p.quad(b, 'L', 0.85, 1.4, 4, 13, '#0e1e22'); p.quad(b, 'L', 0.92, 1.33, 4, 12, [40, 90, 96], 0.9);
    p.roof(b.x, b.y, b.w, b.h, 22, 14, 'verdigris', 0.35, 0.22, 'x');
    // algas colgando de los aleros
    for (let u = 0.1; u < b.w; u += 0.22) { const q = p.wp({ x: b.x - 0.22, y: b.y, w: b.w + 0.44, h: b.h + 0.22 }, 'L', u + 0.2, 21), L = 2 + Math.floor(U.hash(Math.round(u * 10), 1, 55) * 6); for (let k = 0; k < L; k++) p.px(q[0] + (k % 3 === 2 ? 1 : 0), q[1] + k, k % 2 ? '#2a8a4a' : '#3aa05a'); }
    // columnas rotas en el agua
    for (const [x, y, h] of [[2.75, 1.0, 16], [2.75, 2.1, 9], [1.0, 2.8, 12]]) { cilindro(p, x, y, 0.12, 0, h, [170, 190, 180], { bandas: [h - 2] }); const q = p.P(x, y, h); p.px(q[0] + 1, q[1] - 1, '#a8c0b8'); }
    // tentáculos
    const tent = (x, y, alto, dir, seed) => { const b0 = p.P(x, y, 0); for (let k = 0; k < alto; k++) { const s = k / alto, dx = Math.round(Math.sin(s * 3.2 + seed) * 3 * dir + s * s * 5 * dir), w = Math.max(1, Math.round(5 * (1 - s))); rect(p, b0[0] + dx - (w >> 1), b0[1] - k, w, 1, k % 3 === 0 ? '#9a5ab0' : '#7a3a98'); if (k % 4 === 2 && w > 1) p.px(b0[0] + dx + (dir > 0 ? -1 : 1), b0[1] - k, '#e0b0f0'); } };
    tent(0.2, 2.7, 28, 1, 0); tent(2.85, 0.3, 24, -1, 2); tent(2.6, 2.85, 16, -1, 4);
    // olas en la base y burbujas
    for (let u = 0; u < b.w; u += 0.16) { const q = p.wp(b, 'L', u, 3); p.px(q[0], q[1], '#a8e8f0'); }
    for (let u = 0; u < b.h; u += 0.16) { const q = p.wp(b, 'R', u, 3); p.px(q[0], q[1], '#88c8d8'); }
    for (const [x, y, z] of [[0.9, 2.9, 4], [0.95, 2.9, 10], [2.2, 2.9, 7], [2.25, 2.95, 13], [2.9, 1.6, 6]]) { const q = p.P(x, y, z); p.px(q[0], q[1], '#c8f4ff'); p.px(q[0] + 1, q[1] - 1, '#e8ffff'); }
    p.flag(0.45, 0.45, 26, col, 9);
  };

  // Molino gigante (cosecha): torre alta de piedra y madera con galería, aspas el doble de largas (spr.hubR), sacos,
  // gavillas y un almiar.
  T['cosecha:edificio'] = 18;
  A['cosecha:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 2, 2, [176, 150, 84]);
    motas(p, 0, 0, 2, 2, 90, ['#e8c860', '#c8a040', '#a88830', '#f0d890'], 57);
    const b = { x: 0.25, y: 0.25, w: 1.5, h: 1.5 };
    p.box(b.x, b.y, b.w, b.h, 0, 14, 'rock');
    // cuerpo de madera que se angosta hacia arriba
    const z0 = 14, z1 = 40, k = 0.25;
    cara(p, [[b.x, b.y + b.h, z0], [b.x + b.w, b.y + b.h, z0], [b.x + b.w - k, b.y + b.h - k, z1], [b.x + k, b.y + b.h - k, z1]], 'bark', 1.0);
    cara(p, [[b.x + b.w, b.y + b.h, z0], [b.x + b.w, b.y, z0], [b.x + b.w - k, b.y + k, z1], [b.x + b.w - k, b.y + b.h - k, z1]], 'bark', 0.7);
    for (let z = z0 + 4; z < z1; z += 5) { const f = (z - z0) / (z1 - z0) * k; p.line(p.P(b.x + f, b.y + b.h - f, z), p.P(b.x + b.w - f, b.y + b.h - f, z), '#3e2814'); p.line(p.P(b.x + b.w - f, b.y + b.h - f, z), p.P(b.x + b.w - f, b.y + f, z), '#2e1e10'); }
    // galería
    p.box(b.x - 0.12, b.y - 0.12, b.w + 0.24, b.h + 0.24, 14, 16, 'darkwood', 'darkwood', 'tabla');
    for (let u = 0; u <= b.w + 0.24; u += 0.24) { const a = p.P(b.x - 0.12 + u, b.y + b.h + 0.12, 16), c = p.P(b.x - 0.12 + u, b.y + b.h + 0.12, 20); p.line(a, c, '#4a2e18'); }
    p.line(p.P(b.x - 0.12, b.y + b.h + 0.12, 20), p.P(b.x + b.w + 0.12, b.y + b.h + 0.12, 20), '#4a2e18');
    p.line(p.P(b.x + b.w + 0.12, b.y + b.h + 0.12, 20), p.P(b.x + b.w + 0.12, b.y - 0.12, 20), '#3a2210');
    p.door(b, 'L', 0.55, 0.42, 10, 0);
    ventana(p, { x: b.x + k, y: b.y + k, w: b.w - 2 * k, h: b.h - 2 * k }, 'R', 0.5, 28, 0.22, 5, '#f0c060');
    p.roof(b.x + k, b.y + k, b.w - 2 * k, b.h - 2 * k, z1, 16, 'paja', 0.01, 0.2, 'x');
    p.box(1.0 - 0.06, b.y + b.h - k, 0.12, 0.3, 34, 37, 'darkwood', 'darkwood', 'darkwood');
    m.hub = p.P(1.0, b.y + b.h - k + 0.32, 36); m.hubR = 1.6;
    // sacos, gavillas y almiar
    for (const [x, y, z] of [[1.6, 1.75, 0], [1.85, 1.6, 0], [1.75, 1.7, 5]]) { p.box(x, y, 0.22, 0.22, z, z + 5, [226, 206, 166], [190, 170, 130], [240, 226, 190]); const q = p.P(x + 0.11, y + 0.11, z + 6); p.px(q[0], q[1], '#8a6a3a'); }
    const al = p.P(0.25, 1.85, 0);
    for (let j = 0; j < 12; j++) { const w = Math.round(Math.sqrt(Math.max(0, 144 - (j + 2) * (j + 2))) * 0.55); for (let i = -w; i <= w; i++) p.px(al[0] + i, al[1] - j, U.hash(i, j, 59) < 0.3 ? '#a88830' : i < 0 ? '#e8c860' : '#c8a040'); }
    for (const [x, y] of [[1.9, 0.6], [1.9, 1.0]]) { const g = p.P(x, y, 0); for (let i = -2; i <= 2; i++) p.line([g[0] + i, g[1]], [g[0] + i * 2, g[1] - 9], i % 2 ? '#e8c860' : '#c8a040'); rect(p, g[0] - 2, g[1] - 4, 5, 1, '#8a6a2a'); }
  };

  // Salón del Gremio dorado: salón de mármol con pilastras y techo de oro, pórtico de columnas doradas con el roble del
  // gremio en el frontón, puertas de oro y cofres de monedas.
  const ROBLE = ['...ggg...', '.gGgGgGg.', 'gGgGgGgGg', 'gGgGgGgGg', '.gGgGgGg.', '..gg.gg..', '....t....', '...ttt...'];
  const PAL_ROBLE = { g: '#2e6a22', G: '#6ab04a', t: '#f0cc58' };
  T['gremio:edificio'] = 10;
  A['gremio:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, 'losa');
    const MAR = [240, 232, 214], MARs = [200, 192, 174], OR = [214, 170, 64];
    p.box(0.15, 0.15, 2.7, 2.7, 0, 3, MAR, MARs, MAR);
    const b = { x: 0.35, y: 0.35, w: 2.3, h: 2.0 };
    p.box(b.x, b.y, b.w, b.h, 3, 22, MAR, MARs);
    for (let u = 0.05; u <= b.w; u += 0.45) p.quad(b, 'L', u, u + 0.08, 3, 22, OR);
    for (let u = 0.05; u <= b.h; u += 0.45) p.quad(b, 'R', u, u + 0.08, 3, 22, OR, 0.72);
    for (const u of [0.5, 1.4]) ventana(p, b, 'R', u, 9, 0.26, 9, '#ffd878', GOLD2);
    p.box(b.x - 0.06, b.y - 0.06, b.w + 0.12, b.h + 0.12, 22, 24, OR, sc(OR, 0.8), OR);
    const r = p.roof(b.x, b.y, b.w, b.h, 24, 15, 'gilt', 0.4, 0.22, 'x');
    // pórtico
    const po = { x: 0.55, y: b.y + b.h, w: 1.9, h: 0.5 };
    for (let k = 0; k < 5; k++) p.box(po.x + k * 0.43, po.y + po.h - 0.15, 0.13, 0.13, 3, 20, [240, 200, 90], [196, 150, 56]);
    p.box(po.x - 0.05, po.y, po.w + 0.1, po.h, 20, 23, OR, sc(OR, 0.8), OR);
    cara(p, [[po.x - 0.05, po.y + po.h, 23], [po.x + po.w / 2, po.y + po.h, 34], [po.x + po.w + 0.05, po.y + po.h, 23]], [56, 100, 48], 1);
    p.line(p.P(po.x - 0.05, po.y + po.h, 23), p.P(po.x + po.w / 2, po.y + po.h, 34), GOLD); p.line(p.P(po.x + po.w / 2, po.y + po.h, 34), p.P(po.x + po.w + 0.05, po.y + po.h, 23), GOLD);
    sello(p, ROBLE, PAL_ROBLE, po.x + po.w / 2, po.y + po.h, 23);
    p.quad(b, 'L', 0.95, 1.35, 3, 15, '#5a3a14'); p.quad(b, 'L', 1.0, 1.3, 3, 14, OR); p.line(p.wp(b, 'L', 1.15, 3), p.wp(b, 'L', 1.15, 14), '#8a6420');
    for (const [x, y] of [[0.2, 2.6], [2.55, 2.5]]) { p.box(x, y, 0.3, 0.24, 0, 5, [130, 80, 36], [100, 60, 28], [214, 170, 64]); sello(p, ORO, PAL_ORO, x + 0.15, y + 0.12, 5); }
    p.flag(r[3][0], r[3][1], 39, col, 11);
  };

  // Casas de feria (carnaval): una carpa de circo a franjas con festón, banderín, un antifaz sobre la entrada,
  // banderines y globos.
  const ANTIFAZ = ['.pp.....pp.', 'pppp...pppp', 'pkkpp.ppkkp', 'pppppppppp.', '.ppp...ppp.'];
  T['carnaval:edificio'] = 18;
  A['carnaval:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 2, 2, [196, 168, 116]);
    motas(p, 0, 0, 2, 2, 70, ['#ff4060', '#ffd84a', '#40c0ff', '#a060ff', '#60e070'], 61);
    const MOR = [168, 60, 160], AMA = [240, 200, 70];
    const cima = carpa(p, 0.95, 0.95, 0.72, 0, 13, 24, MOR, AMA, { franja: 4, feston: true, banderin: '#ff4060', vuelo: 0.2 });
    // entrada con cortina recogida
    const e = p.P(0.95 + 0.51, 0.95 + 0.51, 0);
    for (let j = 0; j < 11; j++) { const w = Math.round(4 - j * 0.25); rect(p, e[0] - w, e[1] - 2 - j, 2 * w + 1, 1, '#2a1424'); }
    for (let j = 0; j < 11; j++) { p.px(e[0] - 5 + Math.round(j * 0.2), e[1] - 2 - j, '#e8c050'); p.px(e[0] + 5 - Math.round(j * 0.2), e[1] - 2 - j, '#e8c050'); }
    const af = p.P(0.95 + 0.51, 0.95 + 0.51, 16); for (let j = 0; j < ANTIFAZ.length; j++) for (let i = 0; i < ANTIFAZ[j].length; i++) { const k = ANTIFAZ[j][i]; if (k !== '.') p.px(af[0] - 5 + i, af[1] - 5 + j, k === 'p' ? '#f8f0ff' : '#2a1424'); }
    // banderines de la punta a los postes
    for (const [x, y] of [[0.08, 1.85], [1.85, 0.08], [1.85, 1.85]]) { p.box(x, y, 0.06, 0.06, 0, 14, 'darkwood'); guirnalda(p, [cima[0], cima[1] + 4], p.P(x + 0.03, y + 0.03, 14), ['#ff4060', '#ffd84a', '#40a0ff', '#60e070', '#a060ff'], { banderin: true, caida: 5, paso: 4 }); }
    const g0 = p.P(1.88, 1.88, 14);
    for (const [dx, dy, c] of [[-3, -8, '#ff4060'], [2, -10, '#40a0ff'], [5, -6, '#ffd84a']]) { const g = [g0[0] + dx, g0[1] + dy]; p.line(g0, [g[0], g[1] + 3], '#e8e8e8'); rect(p, g[0] - 1, g[1] - 2, 3, 4, c); rect(p, g[0] - 2, g[1] - 1, 5, 2, c); p.px(g[0] - 1, g[1] - 1, '#ffffff'); }
  };

  // Casas de los cerezos (primavera): casita de papel y madera con techo rosado de puntas levantadas, un cerezo en flor,
  // pétalos que caen, piedras del camino y una linterna.
  T['primavera:edificio'] = 14;
  A['primavera:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 2, 2, [118, 158, 84]);
    motas(p, 0, 0, 2, 2, 70, ['#ffc0d8', '#f4a0c0', '#ffffff', '#8ab860'], 63);
    tronco(p, 1.7, 0.3, 0, 20, '#6a4030', '#4a2a20');
    const b = { x: 0.3, y: 0.4, w: 1.3, h: 1.3 };
    p.box(b.x - 0.05, b.y - 0.05, b.w + 0.1, b.h + 0.1, 0, 3, 'piedra', 'piedra', 'losa');
    p.box(b.x, b.y, b.w, b.h, 3, 13, [244, 236, 216], [212, 202, 180]);
    for (const [s, len] of [['L', b.w], ['R', b.h]]) {
      for (let u = 0; u <= len + 0.01; u += len / 4) p.line(p.wp(b, s, u, 3), p.wp(b, s, u, 13), '#5a3020');
      p.line(p.wp(b, s, 0, 8), p.wp(b, s, len, 8), '#8a6a50'); p.line(p.wp(b, s, 0, 13), p.wp(b, s, len, 13), '#5a3020');
    }
    p.quad(b, 'L', 0.5, 0.82, 3, 11, '#3a2418');
    techoOriente(p, b, 13, 11, 'rosa', 0.24);
    copa(p, 1.7, 0.3, 26, 11, ['#b85a88', '#d878a8', '#f0a0c4', '#ffc8dc', '#fff0f6'], 65, { manchas: 7 });
    for (let k = 0; k < 14; k++) { const q = p.P(0.2 + U.hash(k, 1, 67) * 1.8, 0.1 + U.hash(k, 2, 67) * 1.8, 6 + U.hash(k, 3, 67) * 22); p.px(q[0], q[1], k % 2 ? '#ffc0d8' : '#ffe0ec'); }
    for (const [x, y] of [[0.72, 1.85], [0.95, 1.92], [1.2, 1.88]]) { const q = p.P(x, y, 0); rect(p, q[0] - 2, q[1] - 1, 4, 2, '#a8a8a0'); rect(p, q[0] - 1, q[1] - 1, 2, 1, '#c8c8c0'); }
    p.box(1.72, 1.6, 0.16, 0.16, 0, 6, 'piedra'); p.box(1.68, 1.56, 0.24, 0.24, 6, 9, 'piedra', 'piedra', 'losa');
    const lt = p.P(1.8, 1.76, 7); p.px(lt[0], lt[1], '#ffd878'); p.px(lt[0] + 1, lt[1], '#ffd878');
    p.box(1.74, 1.62, 0.12, 0.12, 9, 11, 'piedra', 'piedra', 'piedra');
  };

  // Granero de cobre (otoño): granero a la holandesa forrado en cobre con su silo de cúpula verdosa, calabazas, un
  // cajón de manzanas y hojas rojas en el suelo.
  T['otono:edificio'] = 4;
  A['otono:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 2, 2, [128, 108, 64]);
    motas(p, 0, 0, 2, 2, 110, ['#d84a20', '#e87a28', '#f0b030', '#a83418', '#8a6a3a'], 69);
    const CU = [190, 110, 60], CUs = [150, 84, 44];
    cilindro(p, 1.55, 0.45, 0.33, 0, 30, CU, { bandas: [8, 16, 24], costillas: 4 });
    cilindro(p, 1.55, 0.45, 0.33, 30, 30, [96, 160, 130], { tapa: 'cupula', h: 10, gajos: 3 });
    const cs = p.P(1.55, 0.45, 40); p.px(cs[0], cs[1] - 1, GOLD); p.px(cs[0], cs[1] - 2, GLINT);
    const b = { x: 0.15, y: 0.55, w: 1.25, h: 1.3 };
    p.box(b.x, b.y, b.w, b.h, 0, 15, CU, CUs);
    for (let u = 0.1; u < b.w; u += 0.14) p.line(p.wp(b, 'L', u, 0), p.wp(b, 'L', u, 15), rgb(sc(CU, 0.78)));
    for (let u = 0.1; u < b.h; u += 0.14) p.line(p.wp(b, 'R', u, 0), p.wp(b, 'R', u, 15), rgb(sc(CUs, 0.8)));
    for (let z = 3; z < 15; z += 4) for (let u = 0.07; u < b.w; u += 0.28) { const q = p.wp(b, 'L', u, z); p.px(q[0], q[1], '#f0b878'); }
    p.quad(b, 'L', 0.35, 0.9, 0, 10, '#4a2414'); p.quad(b, 'L', 0.38, 0.87, 0, 9, [214, 140, 80], 0.9);
    p.line(p.wp(b, 'L', 0.38, 0), p.wp(b, 'L', 0.87, 9), '#fff0d8'); p.line(p.wp(b, 'L', 0.87, 0), p.wp(b, 'L', 0.38, 9), '#fff0d8');
    dosAguas(p, b, 15, 15, 'cobre', [200, 120, 66], { quiebre: true });
    const hl = p.wp(b, 'L', 0.62, 21); rect(p, hl[0] - 2, hl[1] - 4, 5, 5, '#3a1e10'); rect(p, hl[0] - 2, hl[1] - 1, 5, 2, '#e8c860');
    for (const [x, y, v] of [[0.55, 1.95, false], [0.8, 1.98, true], [1.6, 1.55, false]]) sello(p, CALABAZA, PAL_CALAB, x, y, 0, v);
    p.box(1.5, 1.75, 0.34, 0.22, 0, 5, 'tabla', 'tabla', [130, 90, 50]);
    for (let i = 0; i < 6; i++) { const q = p.P(1.55 + (i % 3) * 0.1, 1.8 + (i >> 1) * 0.04, 5); p.px(q[0], q[1] - 1, i % 2 ? '#d02830' : '#e84038'); }
    p.flag(1.55, 0.45, 41, col, 8);
  };

  // Cabaña del bosque: cabaña redonda de troncos con techo de musgo, puerta y ventana redondas, hongos rojos, luciérnagas,
  // un tocón con el hacha y troncos con musgo.
  T['bosque:edificio'] = 20;
  A['bosque:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 2, 2, [72, 108, 56]);
    motas(p, 0, 0, 2, 2, 90, ['#4a7a3a', '#5a9a44', '#3a6030', '#8ab860'], 71);
    const cx = 0.95, cy = 0.95;
    cilindro(p, cx, cy, 0.58, 0, 13, [120, 80, 48], { bandas: [3, 6, 9, 12] });
    const ci = carpa(p, cx, cy, 0.58, 13, 13, 20, [72, 150, 112], [60, 130, 96], { franja: 3, vuelo: 0.22 });
    capa(p, [[120, 196, 110], [90, 170, 92]], 2, 7);
    p.box(1.12, 0.62, 0.18, 0.18, 22, 30, 'piedra'); m.smoke.push(p.P(1.21, 0.71, 30));
    const pu = p.P(cx + 0.41, cy + 0.41, 0);
    for (let j = 0; j < 10; j++) { const w = j < 7 ? 3 : Math.round(Math.sqrt(9 - (j - 7) * (j - 7) * 1.0)); rect(p, pu[0] - w, pu[1] - 2 - j, 2 * w + 1, 1, j === 9 ? '#2a1a10' : '#4a2a16'); }
    p.px(pu[0] + 2, pu[1] - 6, GOLD);
    const ve = p.P(cx + 0.58, cy + 0.05, 7); rect(p, ve[0] - 2, ve[1] - 2, 3, 4, '#ffe080'); rect(p, ve[0] - 3, ve[1] - 1, 5, 2, '#ffe080'); p.px(ve[0] - 1, ve[1], '#fff8c0');
    // hongos rojos
    for (const [x, y, s] of [[0.25, 1.75, 1], [0.45, 1.9, 0.7], [1.85, 1.5, 0.8]]) {
      const q = p.P(x, y, 0), h = Math.round(6 * s), w = Math.round(4 * s);
      rect(p, q[0] - 1, q[1] - h, 2, h, '#f0e8d8');
      for (let j = 0; j < w; j++) { const ww = Math.round(Math.sqrt(w * w - j * j)) + 1; rect(p, q[0] - ww, q[1] - h - j, 2 * ww, 1, j < w / 2 ? '#c82828' : '#e84040'); }
      p.px(q[0] - 2, q[1] - h - 1, '#ffffff'); p.px(q[0] + 1, q[1] - h - 2, '#ffffff');
    }
    // tocón con hacha y troncos con musgo
    p.box(1.55, 1.75, 0.26, 0.26, 0, 5, 'bark', 'bark', 'logend');
    const ha = p.P(1.68, 1.88, 5); p.line(ha, [ha[0] + 4, ha[1] - 7], '#8a5a30'); rect(p, ha[0] - 1, ha[1] - 2, 3, 3, '#c0c8d0');
    p.box(1.3, 0.1, 0.6, 0.2, 0, 4, 'bark', 'logend', [96, 150, 80]); p.box(1.3, 0.32, 0.6, 0.2, 0, 4, 'bark', 'logend', [96, 150, 80]);
    for (const [x, y, z] of [[0.3, 1.2, 20], [1.6, 1.0, 26], [1.0, 1.7, 14], [0.6, 0.5, 34], [1.8, 1.9, 9]]) { const q = p.P(x, y, z); p.px(q[0], q[1], '#e8ff80'); p.px(q[0] + 1, q[1], 'rgba(210,255,120,0.6)'); }
  };

  // Mercado de toldos verdes: tres puestos con toldo a rayas verdes y fruta, sacos de especias, alfombras, ánforas y la
  // carreta del mercader.
  T['mercader:edificio'] = 16;
  function toldo(p, x, y, w, h, zF, zB, c1, c2) {
    const n = Math.max(2, Math.round(w / 0.16));
    for (let k = 0; k < n; k++) {
      const a = x + (w * k) / n, b2 = x + (w * (k + 1)) / n;
      p.fill([p.P(a, y, zB), p.P(b2, y, zB), p.P(b2, y + h, zF), p.P(a, y + h, zF)], k % 2 ? c2 : c1, 1.02, 0);
      const q = p.P((a + b2) / 2, y + h, zF); rect(p, q[0] - 1, q[1], 3, 2, rgb(k % 2 ? c2 : c1));
    }
    p.info.roofs.push({ r0: [x, y + h / 2], r1: [x + w, y + h / 2], z: zB });
  }
  function puesto(p, x, y, w, frutas, seed) {
    p.box(x, y + 0.35, w, 0.3, 0, 6, 'tabla', 'tabla', [150, 110, 66]);
    for (let i = 0; i < Math.round(w * 9); i++) { const q = p.P(x + 0.05 + (i / 9) * 1, y + 0.42 + (i % 2) * 0.1, 6); p.px(q[0], q[1] - 1, frutas[i % frutas.length]); p.px(q[0] + 1, q[1] - 1, frutas[(i + 1) % frutas.length]); }
    for (const [dx, dy] of [[0, 0], [w - 0.06, 0], [0, 0.6], [w - 0.06, 0.6]]) p.box(x + dx, y + dy, 0.06, 0.06, 0, dy ? 14 : 18, 'darkwood');
    toldo(p, x - 0.05, y - 0.05, w + 0.1, 0.8, 13, 19, [52, 132, 84], [232, 226, 206]);
    void seed;
  }
  A['mercader:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, 'losa');
    puesto(p, 0.15, 0.1, 1.1, ['#d83030', '#f0a030', '#80c040', '#f0e050'], 1);
    puesto(p, 1.6, 0.1, 1.2, ['#a050c0', '#e8e0a0', '#d83030', '#60a030'], 2);
    puesto(p, 0.15, 1.35, 1.0, ['#f0a030', '#c06020', '#f0e050'], 3);
    // sacos de especias
    for (const [x, y, c] of [[1.55, 1.45, '#d84020'], [1.85, 1.45, '#f0b020'], [2.15, 1.45, '#6a8a2a'], [1.7, 1.75, '#a85020']]) { p.box(x, y, 0.24, 0.24, 0, 5, [214, 192, 150], [180, 158, 116]); const q = p.P(x + 0.12, y + 0.12, 5); rect(p, q[0] - 3, q[1] - 1, 6, 2, c); }
    // alfombra colgada en un tendedero
    p.box(2.55, 1.3, 0.06, 0.06, 0, 16, 'darkwood'); p.box(2.55, 2.1, 0.06, 0.06, 0, 16, 'darkwood');
    cara(p, [[2.58, 1.35, 15], [2.58, 2.1, 15], [2.58, 2.1, 5], [2.58, 1.35, 5]], [150, 40, 50], 0.85);
    cara(p, [[2.58, 1.5, 13], [2.58, 1.95, 13], [2.58, 1.95, 7], [2.58, 1.5, 7]], [60, 90, 160], 0.85);
    // ánforas
    for (const [x, y] of [[1.35, 2.55], [1.55, 2.7]]) cilindro(p, x, y, 0.09, 0, 6, [190, 110, 70], { tapa: 'cupula', h: 3 });
    // carreta
    p.box(1.85, 2.35, 0.9, 0.45, 4, 9, 'tabla', 'tabla', [140, 100, 60]);
    for (const [x, y] of [[2.0, 2.82], [2.55, 2.82]]) { const q = p.P(x, y, 4); for (let a = 0; a < 20; a++) { const t = (a / 20) * Math.PI * 2; p.px(q[0] + Math.cos(t) * 3, q[1] + Math.sin(t) * 3, '#3a2414'); } p.px(q[0], q[1], '#3a2414'); }
    for (let i = 0; i < 8; i++) { const q = p.P(1.95 + (i % 4) * 0.2, 2.45 + (i >> 2) * 0.15, 9); rect(p, q[0] - 1, q[1] - 2, 3, 2, ['#d83030', '#f0a030', '#80c040'][i % 3]); }
    const mo = p.P(0.2, 2.8, 0); p.line(mo, [mo[0], mo[1] - 16], '#3a2414'); rect(p, mo[0] - 3, mo[1] - 22, 7, 7, '#c89a2a'); rect(p, mo[0] - 2, mo[1] - 21, 5, 5, GOLD); p.px(mo[0], mo[1] - 19, '#8a6420');
  };

  // Templo lunar: rotonda de plata rodeada de columnas, cúpula pálida con una gran luna creciente, estanque que refleja la
  // luna y estrellas.
  T['luna:edificio'] = 8;
  A['luna:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [92, 100, 132]);
    motas(p, 0, 0, 3, 3, 30, ['#b8c0e0', '#7a84a8'], 73);
    const PL = [206, 212, 232], cx = 1.3, cy = 1.3;
    cilindro(p, cx, cy, 1.15, 0, 4, [176, 184, 210]);
    const colAng = [];
    for (let k = 0; k < 12; k++) colAng.push((k / 12) * Math.PI * 2);
    const colPos = a => [cx + Math.cos(a) * 1.0, cy + Math.sin(a) * 1.0];
    for (const a of colAng) { const [x, y] = colPos(a); if (x + y < cx + cy) p.box(x - 0.06, y - 0.06, 0.12, 0.12, 4, 26, [230, 234, 246], [180, 186, 210]); }
    cilindro(p, cx, cy, 0.78, 4, 26, PL, { costillas: 6 });
    for (const a of [0.6, 1.4]) { const q = p.P(cx + Math.cos(a) * 0.78, cy + Math.sin(a) * 0.78, 10); rect(p, q[0] - 1, q[1] - 8, 3, 9, '#2a3058'); rect(p, q[0], q[1] - 7, 1, 7, '#8ab0ff'); }
    for (const a of colAng) { const [x, y] = colPos(a); if (x + y >= cx + cy) p.box(x - 0.06, y - 0.06, 0.12, 0.12, 4, 26, [240, 242, 252], [190, 196, 220]); }
    cilindro(p, cx, cy, 1.08, 26, 29, [220, 226, 244]);
    const dz = cilindro(p, cx, cy, 0.82, 29, 29, [186, 210, 236], { tapa: 'cupula', h: 20, gajos: 5 });
    const lu = [dz.cima[0], dz.cima[1] - 4];
    for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d1 = i * i + j * j, d2 = (i - 4) * (i - 4) + (j + 2) * (j + 2); if (d1 <= 72 && d2 > 50) p.px(lu[0] + i, lu[1] - 9 + j, i < -4 ? '#ffffff' : '#e0e8ff'); }
    p.line([lu[0], lu[1]], [lu[0], lu[1] + 4], '#c8d0e8');
    // estanque con la luna reflejada
    p.fill([p.P(2.3, 1.9, 0), p.P(2.95, 1.9, 0), p.P(2.95, 2.95, 0), p.P(2.3, 2.95, 0)], [30, 40, 80], 1, 0);
    const rf = p.P(2.62, 2.42, 0); for (const [dx, dy] of [[-2, -1], [-2, 0], [-1, 1], [0, 1], [-1, -2], [1, 1]]) p.px(rf[0] + dx, rf[1] + dy, '#e0e8ff');
    for (const [x, y, z] of [[0.1, 0.4, 44], [2.7, 0.3, 50], [0.3, 2.6, 36], [2.9, 1.2, 30], [1.0, 0.0, 58]]) { const q = p.P(x, y, z); p.px(q[0], q[1], '#ffffff'); p.px(q[0] - 1, q[1], '#a8b8ff'); p.px(q[0] + 1, q[1], '#a8b8ff'); p.px(q[0], q[1] - 1, '#a8b8ff'); p.px(q[0], q[1] + 1, '#a8b8ff'); }
    p.flag(0.25, 2.7, 0, col, 14);
  };

  // Templo del sol: pirámide escalonada de piedra arenisca con escalinata, el santuario de oro arriba y un gran disco de
  // sol con rayos; braseros en las esquinas.
  T['sol:edificio'] = 12;
  A['sol:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [208, 184, 128]);
    const AR = [214, 180, 112], ARs = [172, 140, 82], ARt = [232, 202, 138];
    for (let k = 0; k < 4; k++) {
      const o = 0.12 + k * 0.3, w = 2.76 - k * 0.6;
      p.box(o, o, w, w, k * 9, k * 9 + 9, AR, ARs, ARt);
      p.line(p.P(o, o + w, k * 9 + 9), p.P(o + w, o + w, k * 9 + 9), GOLD2); p.line(p.P(o + w, o + w, k * 9 + 9), p.P(o + w, o, k * 9 + 9), '#a07828');
      for (let u = 0.15; u < w; u += 0.3) { const q = p.P(o + w, o + u, k * 9 + 4); p.px(q[0], q[1], '#8a6a3a'); }
    }
    // escalinata al frente
    const s0 = 1.2, s1 = 1.8;
    for (let k = 0; k < 18; k++) { const z = k * 2, y = 2.94 - z * 0.025; p.fill([p.P(s0, y - 0.05, z + 2), p.P(s1, y - 0.05, z + 2), p.P(s1, y, z), p.P(s0, y, z)], k % 2 ? [240, 216, 156] : [214, 186, 124], 1, 0); }
    p.line(p.P(s0, 2.94, 0), p.P(s0, 2.04, 36), '#8a6a3a'); p.line(p.P(s1, 2.94, 0), p.P(s1, 2.04, 36), '#8a6a3a');
    // santuario y disco solar
    const sb = { x: 1.12, y: 1.12, w: 0.76, h: 0.76 };
    p.box(sb.x, sb.y, sb.w, sb.h, 36, 46, [226, 184, 72], [186, 146, 52], [240, 206, 110]);
    p.quad(sb, 'L', 0.25, 0.51, 36, 43, '#3a2410');
    const sol = p.P(1.5, 1.5, 62);
    for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2, L = k % 2 ? 13 : 16; p.line([sol[0] + Math.cos(t) * 8, sol[1] + Math.sin(t) * 8], [sol[0] + Math.cos(t) * L, sol[1] + Math.sin(t) * L], k % 2 ? GOLD2 : GOLD); }
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = i * i + j * j; if (d <= 64) p.px(sol[0] + i, sol[1] + j, d > 49 ? '#c89a3c' : (i + j < -4 ? '#fff4c0' : '#f0cc58')); }
    p.px(sol[0] - 3, sol[1] - 1, '#a87820'); p.px(sol[0] + 3, sol[1] - 1, '#a87820'); p.line([sol[0] - 2, sol[1] + 3], [sol[0] + 2, sol[1] + 3], '#a87820');
    p.line(p.P(1.5, 1.5, 46), [sol[0], sol[1] + 8], '#8a6420');
    for (const [x, y] of [[0.5, 2.4], [2.4, 0.5], [2.4, 2.4]]) { const z = 9; const q = p.P(x, y, z + 18); p.box(x - 0.08, y - 0.08, 0.16, 0.16, z + 18, z + 22, [90, 70, 50]); rect(p, q[0] - 1, q[1] - 7, 3, 3, '#f07020'); p.px(q[0], q[1] - 8, '#ffd040'); }
    p.info.roofs.push({ r0: [1.5, 1.12], r1: [1.5, 1.88], z: 46 });
    p.info.flags++;
  };

  // Salón largo (norte): casa larga vikinga con techo de paja hasta el suelo, cabezas de dragón cruzadas en los
  // hastiales, escudos redondos en la pared, una piedra rúnica y hachas.
  T['norte:edificio'] = 16;
  A['norte:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [104, 116, 74]);
    motas(p, 0, 0, 3, 3, 60, ['#7a8a58', '#5a6a40', '#9a9a88'], 77);
    const b = { x: 0.2, y: 0.6, w: 2.55, h: 1.7 };
    p.box(b.x, b.y, b.w, b.h, 0, 11, 'bark', 'bark');
    for (let u = 0.1; u < b.w; u += 0.12) p.line(p.wp(b, 'L', u, 0), p.wp(b, 'L', u, 11), '#3a2414');
    p.line(p.wp(b, 'L', 0, 11), p.wp(b, 'L', b.w, 11), '#2a1a0e');
    const r = p.roof(b.x, b.y, b.w, b.h, 11, 22, 'paja', 0.98, 0.25, 'x');
    // hastial de madera al frente derecho con la puerta tallada
    cara(p, [[b.x + b.w, b.y + b.h, 11], [b.x + b.w, b.y, 11], [b.x + b.w, b.y + b.h / 2, 31]], [92, 60, 34], 0.8);
    const pu = p.wp(b, 'R', b.h / 2, 0);
    p.quad(b, 'R', b.h / 2 - 0.25, b.h / 2 + 0.25, 0, 12, '#2a160c'); p.quad(b, 'R', b.h / 2 - 0.2, b.h / 2 + 0.2, 0, 11, [120, 76, 40], 0.75);
    for (let k = 0; k < 4; k++) p.px(pu[0] + (k % 2 ? 2 : -2), pu[1] - 3 - k * 2, '#e8c050');
    // cabezas de dragón cruzadas en las dos puntas de la cumbrera
    for (const R of [r[0], r[1]]) {
      p.line(R, [R[0] - 6, R[1] - 9], '#5a3a1e'); p.line(R, [R[0] + 6, R[1] - 9], '#5a3a1e');
      p.line([R[0], R[1] + 1], [R[0] - 6, R[1] - 8], '#3a2414'); p.line([R[0], R[1] + 1], [R[0] + 6, R[1] - 8], '#3a2414');
      for (const d of [-1, 1]) { const h = [R[0] + 6 * d, R[1] - 9]; rect(p, h[0] + (d > 0 ? 0 : -2), h[1] - 2, 3, 2, '#6a4224'); p.px(h[0] + 2 * d, h[1] - 1, '#6a4224'); p.px(h[0] + d, h[1] - 2, '#e84020'); }
    }
    m.smoke.push(p.P(b.x + b.w / 2, b.y + b.h / 2, 33));
    // escudos redondos en la pared
    const cols = [rgb(col), '#e8e0d0', '#b83020', '#2a5aa8', '#e8c040'];
    for (let k = 0; k < 6; k++) { const q = p.wp(b, 'L', 0.25 + k * 0.42, 5); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 10) p.px(q[0] + i, q[1] + j, i * i + j * j <= 1 ? '#c0c0c8' : (i + j) % 3 === 0 ? '#3a2a1a' : cols[k % cols.length]); }
    // piedra rúnica y hachas
    p.box(0.25, 2.55, 0.22, 0.14, 0, 16, [150, 150, 146], [116, 116, 112]);
    for (let z = 3; z < 15; z += 3) { const q = p.P(0.3 + (z % 2) * 0.05, 2.69, z); p.px(q[0], q[1], '#6ac8ff'); p.px(q[0] + 1, q[1] - 1, '#6ac8ff'); }
    for (const x of [2.85, 2.95]) { const a = p.P(x, 2.6, 0); p.line(a, [a[0], a[1] - 12], '#6a4a2a'); rect(p, a[0] - 2, a[1] - 13, 3, 4, '#b8c0c8'); }
    p.flag(b.x + 0.1, b.y + 0.1, 14, col, 12);
  };

  // Universidad de cristal: un bosque de prismas de cristal celeste sobre una plataforma blanca, el mayor con una puerta,
  // esquirlas flotando y destellos.
  T['cristal:edificio'] = 10;
  A['cristal:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [214, 222, 232]);
    p.box(0.15, 0.15, 2.7, 2.7, 0, 5, [236, 240, 246], [196, 204, 216], [244, 246, 250]);
    const C1 = [150, 210, 242], C2 = [176, 226, 250], C3 = [130, 190, 236];
    const lista = [[0.75, 0.35, 0.5, 40, 14, C3], [1.85, 0.4, 0.42, 30, 12, C1], [0.35, 1.5, 0.4, 26, 10, C1], [1.2, 1.1, 0.68, 52, 18, C2], [2.2, 1.35, 0.36, 22, 10, C3], [1.3, 2.15, 0.36, 18, 9, C1], [0.5, 2.3, 0.26, 12, 7, C3], [2.35, 2.3, 0.28, 14, 7, C2]];
    lista.sort((a, c) => a[0] + a[1] + a[2] - (c[0] + c[1] + c[2]));
    for (const [x, y, r, z1, pu, c] of lista) {
      prisma(p, x, y, r, 5, z1, pu, c);
      if (r === 0.68) { const q = p.P(x + r / 2, y + r, 5); for (let j = 0; j < 11; j++) { const w = j < 8 ? 3 : 3 - (j - 7); rect(p, q[0] - w, q[1] - j - 1, 2 * w + 1, 1, '#2a4a7a'); } rect(p, q[0] - 1, q[1] - 6, 3, 1, '#8ad0ff'); }
    }
    for (const [x, y, z] of [[0.2, 0.9, 36], [2.7, 0.8, 44], [2.5, 2.0, 30], [0.4, 2.0, 40]]) { const q = p.P(x, y, z); p.fill([[q[0], q[1] - 3], [q[0] + 2, q[1]], [q[0], q[1] + 3], [q[0] - 2, q[1]]], C2, 1, 0); p.px(q[0], q[1] - 1, '#ffffff'); }
    for (const [x, y, z] of [[1.55, 1.45, 64], [1.0, 0.6, 50], [2.1, 0.6, 38]]) { const q = p.P(x, y, z); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]]) p.px(q[0] + dx, q[1] + dy, Math.abs(dx) + Math.abs(dy) > 1 ? '#c8f0ff' : '#ffffff'); }
    p.info.roofs.push({ r0: [1.54, 1.44], r1: [1.54, 1.44], z: 70 });
    p.flag(0.3, 0.3, 5, col, 14);
  };

  // Cantería de los gigantes: un trilito (dos menhires con su dintel) con runas que brillan, un peñasco enorme, el martillo
  // del gigante, bloques tallados y una huella.
  T['gigantes:edificio'] = 10;
  A['gigantes:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 2, 2, [126, 116, 100]);
    motas(p, 0, 0, 2, 2, 80, ['#8a8478', '#a8a296', '#6a645a', '#c8c0b0'], 79);
    const hu = p.P(1.55, 1.55, 0); for (let j = -3; j <= 3; j++) for (let i = -6; i <= 6; i++) if ((i * i) / 36 + (j * j) / 9 <= 1 && !(i > 2 && j < -1)) p.px(hu[0] + i, hu[1] + j, '#6a6050');
    for (const [dx, dy] of [[-8, -4], [-5, -6], [-1, -7], [3, -6]]) { const q = [hu[0] + dx + 2, hu[1] + dy]; rect(p, q[0], q[1], 2, 2, '#6a6050'); }
    p.box(0.2, 0.55, 0.36, 0.32, 0, 30, 'rock', 'rock');
    p.box(1.25, 0.55, 0.36, 0.32, 0, 30, 'rock', 'rock');
    p.box(0.1, 0.5, 1.62, 0.42, 30, 38, 'rock', 'rock', 'rock');
    for (const [x, z] of [[0.38, 8], [0.38, 16], [0.38, 22], [1.43, 10], [1.43, 18]]) { const q = p.P(x, 0.87, z); p.px(q[0], q[1], '#6ae0ff'); p.px(q[0] + 1, q[1] - 1, '#6ae0ff'); p.px(q[0] - 1, q[1] - 1, '#a8f0ff'); }
    for (let u = 0.3; u < 1.6; u += 0.25) { const q = p.P(0.1 + u, 0.92, 34); p.px(q[0], q[1], '#ffb040'); }
    copa(p, 0.35, 1.6, 9, 9, ['#5a564e', '#77726a', '#958f85', '#b0aa9e'], 81, { manchas: 5 });
    // el martillo del gigante, apoyado
    p.box(1.5, 0.95, 0.42, 0.42, 0, 11, [92, 90, 96], [70, 68, 74], [112, 110, 116]);
    const mg = p.P(1.71, 1.16, 11); p.line(mg, [mg[0] + 8, mg[1] - 22], '#6a4424'); p.line([mg[0] + 1, mg[1]], [mg[0] + 9, mg[1] - 22], '#4a2e18'); rect(p, mg[0] + 7, mg[1] - 24, 3, 3, '#3a2414');
    for (const [x, y, z] of [[0.95, 1.55, 0], [1.1, 1.7, 0], [1.0, 1.6, 6]]) p.box(x, y, 0.3, 0.26, z, z + 6, [178, 172, 160], [146, 140, 128], [196, 190, 178]);
    p.flag(0.2, 0.55, 38, col, 9);
  };

  // Fundición de obsidiana (volcán): un volcancito humeante con ríos de lava, y al frente la fundición de vidrio negro con
  // vetas que brillan, la boca del horno y un crisol de lava.
  T['volcan:edificio'] = 12;
  A['volcan:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [54, 42, 42]);
    motas(p, 0, 0, 3, 3, 70, ['#3a2a2a', '#ff6a20', '#2a2024', '#c84a18'], 83);
    // el volcán
    const vx = 0.9, vy = 0.9, rr = 0.95, c1 = p.P(vx, vy, 0), rx = 22.6 * rr, ry = 11.3 * rr, h = 50, corte = 0.78;
    for (let i = -Math.floor(rx); i <= Math.floor(rx); i++) {
      const t = i / rx, e = ry * Math.sqrt(Math.max(0, 1 - t * t)), arriba = c1[1] - Math.min(h * (1 - Math.abs(t)), h * corte), luz = 1.1 - 0.45 * ((t + 1) / 2);
      p.ctx.fillStyle = rgb(sc([72, 60, 66], luz + (U.hash(i, 2, 85) - 0.5) * 0.12)); p.ctx.fillRect(c1[0] + i, Math.round(arriba), 1, Math.round(c1[1] + e - arriba));
    }
    const cr = [c1[0], Math.round(c1[1] - h * corte)], cw = Math.round(rx * (1 - corte));
    for (let i = -cw; i <= cw; i++) { rect(p, cr[0] + i, cr[1] - 1, 1, 2, Math.abs(i) < cw - 1 ? '#ff7a20' : '#3a2a2a'); if (Math.abs(i) < cw - 2) p.px(cr[0] + i, cr[1] - 1, '#ffd060'); }
    m.smoke.push([cr[0], cr[1] - 2]);
    for (const [dx, seed] of [[-3, 1], [2, 2], [5, 3]]) { let x = cr[0] + dx, y = cr[1] + 1; for (let k = 0; k < 34; k++) { y++; if (U.hash(k, seed, 87) < 0.35) x += dx > 0 ? 1 : -1; p.px(x, y, k % 4 ? '#ff6a20' : '#ffc040'); if (k < 20) p.px(x + 1, y, '#c83a10'); } }
    // la fundición
    const OB = [48, 44, 58], OBs = [34, 30, 42];
    const b = { x: 1.3, y: 1.35, w: 1.5, h: 1.45 };
    p.box(b.x, b.y, b.w, b.h, 0, 16, OB, OBs);
    for (const [s, len] of [['L', b.w], ['R', b.h]]) for (let k = 0; k < 4; k++) { const u = 0.2 + U.hash(k, s === 'L' ? 1 : 2, 89) * (len - 0.4), z = 3 + U.hash(k, 3, 89) * 10; p.line(p.wp(b, s, u, z), p.wp(b, s, u + 0.15, z + 4), '#ff5a18'); }
    p.quad(b, 'L', 0.45, 1.05, 0, 8, '#2a0e06'); p.quad(b, 'L', 0.52, 0.98, 0, 6, '#f0661c'); p.quad(b, 'L', 0.62, 0.88, 1, 4, '#ffc24a');
    p.roof(b.x, b.y, b.w, b.h, 16, 10, 'obsidiana', 0.5, 0.16, 'x');
    p.box(2.4, 1.5, 0.3, 0.3, 20, 34, OB); m.smoke.push(p.P(2.55, 1.65, 34));
    // crisol de lava
    cilindro(p, 0.6, 2.4, 0.3, 0, 6, [70, 56, 50], { tapa: 'plana', tapaMat: [255, 120, 30] });
    const cc = p.P(0.6, 2.4, 6); p.px(cc[0] - 2, cc[1], '#ffe080'); p.px(cc[0] + 3, cc[1] + 1, '#ffd040');
    p.flag(b.x + 0.1, b.y + 0.1, 26, col, 9);
  };

  // Pagoda del consejo (oriente): tres pisos rojos con techos de jade de puntas levantadas, aguja dorada, paneles de
  // papel, estandartes y linternas de piedra.
  T['oriente:edificio'] = 26;
  A['oriente:edificio'] = function (p, col, m, tier) {
    suelo(p, 0, 0, 3, 3, [196, 190, 172]);
    for (let k = 0; k < 6; k++) p.line(p.P(0.2, 0.3 + k * 0.45, 0), p.P(2.8, 0.3 + k * 0.45, 0), '#b0a890');
    const RO = [180, 44, 40], ROs = [140, 32, 30];
    p.box(0.3, 0.3, 2.4, 2.4, 0, 4, 'piedra', 'piedra', 'losa');
    const pisos = [[0.55, 1.9, 4, 16, 9, 0.38], [0.85, 1.3, 24, 33, 8, 0.32], [1.1, 0.8, 40, 48, 9, 0.28]];
    for (const [o, w, z0, z1, ht, v] of pisos) {
      const b = { x: o, y: o, w, h: w };
      p.box(b.x, b.y, b.w, b.h, z0, z1, RO, ROs);
      for (const s of ['L', 'R']) {
        for (let u = 0; u <= w + 0.01; u += w / 4) p.quad(b, s, Math.max(0, u - 0.04), Math.min(w, u + 0.04), z0, z1, s === 'L' ? '#7a1a16' : '#5a1210');
        for (let k = 0; k < 4; k++) p.quad(b, s, (w / 4) * k + 0.08, (w / 4) * (k + 1) - 0.08, z0 + 3, z1 - 2, s === 'L' ? [244, 232, 204] : [214, 200, 170]);
      }
      techoOriente(p, b, z1, ht, 'jade', v);
    }
    const ag = p.P(1.5, 1.5, 57);
    for (let k = 0; k < 12; k++) p.px(ag[0], ag[1] - k, k % 3 === 0 ? GOLD2 : GOLD);
    for (const k of [3, 6, 9]) { p.px(ag[0] - 1, ag[1] - k, GOLD); p.px(ag[0] + 1, ag[1] - k, GOLD); }
    p.px(ag[0], ag[1] - 12, GLINT);
    const b1 = { x: 0.55, y: 0.55, w: 1.9, h: 1.9 };
    p.quad(b1, 'L', 0.82, 1.08, 4, 13, '#2a160c');
    p.quad(b1, 'L', 0.3, 0.45, 6, 15, col); p.quad(b1, 'L', 1.45, 1.6, 6, 15, col);
    for (const [x, y] of [[0.15, 2.6], [2.6, 2.6]]) { p.box(x, y, 0.18, 0.18, 0, 5, 'piedra'); p.box(x - 0.05, y - 0.05, 0.28, 0.28, 5, 9, 'piedra', 'piedra', 'losa'); const q = p.P(x + 0.18, y + 0.18, 6); p.px(q[0] - 1, q[1], '#ffd878'); p.box(x - 0.03, y - 0.03, 0.24, 0.24, 9, 11, 'piedra', 'piedra', 'piedra'); }
    p.info.flags++;
  };

  // ===================== DECORACIONES =====================
  // bola con luz desde arriba a la izquierda (cabezas, globos, perlas, frutos)
  function bola(p, x, y, r, c, o) {
    o = o || {};
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = i * i + j * j;
      if (d > r * r + (o.suave ? r : 0)) continue;
      const l = 1.12 - ((i + j) / (2 * r)) * 0.3 - (d / (r * r)) * 0.12;
      p.px(x + i, y + j, rgb(sc(c, l)));
    }
    if (r >= 2) p.px(x - Math.round(r / 2), y - Math.round(r / 2), 'rgba(255,255,255,0.9)');
  }
  // media luna (creciente) de radio r con la abertura a la derecha
  function creciente(p, x, y, r, c1, c2) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d1 = i * i + j * j, d2 = (i - r * 0.5) * (i - r * 0.5) + (j + r * 0.2) * (j + r * 0.2);
      if (d1 <= r * r && d2 > r * r * 0.62) p.px(x + i, y + j, i < -r * 0.5 ? c1 : c2);
    }
  }
  // sol de pixeles: disco con rayos y cara
  function solDisco(p, x, y, r, cara0) {
    for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2, L = r + (k % 2 ? 4 : 7); p.line([x + Math.cos(t) * r, y + Math.sin(t) * r], [x + Math.cos(t) * L, y + Math.sin(t) * L], k % 2 ? GOLD2 : GOLD); }
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = i * i + j * j; if (d <= r * r) p.px(x + i, y + j, d > (r - 1) * (r - 1) ? '#c89a3c' : i + j < -r * 0.5 ? '#fff4c0' : '#f0cc58'); }
    if (cara0) { p.px(x - 2, y - 1, '#a87820'); p.px(x + 2, y - 1, '#a87820'); p.line([x - 2, y + 2], [x + 2, y + 2], '#a87820'); }
  }
  const pedestal = (p, alto, mat, top) => p.box(0.18, 0.18, 0.64, 0.64, 0, alto, mat || 'rock', mat || 'rock', top || 'losa');

  // ---- estatuas ----
  // Estatua de dragón: un dragón de bronce enroscado sobre su pedestal, con alas abiertas, cuernos y ojo encendido.
  T['dragon:deco'] = 12;
  A['dragon:deco'] = function (p, col) {
    pedestal(p, 7);
    const C = sc(col, 1.45), Cd = sc(col, 1.0), o = p.P(0.5, 0.5, 7);
    for (let a = 0; a < 48; a++) { const t = (a / 48) * Math.PI * 2, x = o[0] + Math.cos(t) * 8, y = o[1] + Math.sin(t) * 3 - 2; rect(p, x, y - 1, 2, 3, rgb(sc(C, Math.sin(t) > 0 ? 1.05 : 0.75))); }
    // alas
    const hom = [o[0] + 1, o[1] - 13];
    p.fill([hom, [hom[0] + 15, hom[1] - 15], [hom[0] + 13, hom[1] - 6], [hom[0] + 9, hom[1] - 2]], sc(Cd, 0.85), 1, 0);
    p.fill([hom, [hom[0] - 14, hom[1] - 13], [hom[0] - 12, hom[1] - 5], [hom[0] - 7, hom[1] - 1]], sc(Cd, 0.7), 1, 0);
    for (const t of [0.3, 0.6]) { p.line(hom, [hom[0] + 15 - t * 6, hom[1] - 15 + t * 12], rgb(sc(C, 0.6))); p.line(hom, [hom[0] - 14 + t * 6, hom[1] - 13 + t * 10], rgb(sc(C, 0.5))); }
    // cuello y cuerpo
    for (let k = 0; k <= 14; k++) { const s = k / 14, x = o[0] + 3 - s * 6 + Math.sin(s * 3) * 3, y = o[1] - 2 - s * 22, r = Math.round(3.2 - s * 1.4); bola(p, Math.round(x), Math.round(y), r, k % 3 ? C : sc(C, 0.88)); }
    const hd = [o[0] - 3, o[1] - 25];
    rect(p, hd[0] - 6, hd[1] - 1, 7, 3, rgb(C)); rect(p, hd[0] - 7, hd[1] + 1, 3, 1, rgb(sc(C, 0.8)));
    p.px(hd[0] - 2, hd[1] - 1, '#ffb030'); p.px(hd[0] - 8, hd[1] + 1, '#ff6a20');
    p.line([hd[0], hd[1] - 1], [hd[0] + 4, hd[1] - 6], '#e8dcc0'); p.line([hd[0] - 1, hd[1] - 1], [hd[0] + 2, hd[1] - 7], '#d8c8a8');
    for (let k = 0; k < 4; k++) p.px(o[0] + 4 - k, o[1] - 6 - k * 4, '#e8dcc0');
  };
  // Muñeco de nieve: tres bolas sobre un montón de nieve, sombrero de copa, bufanda del color del tema, nariz de
  // zanahoria, botones y brazos de rama.
  T['invierno:deco'] = 4;
  A['invierno:deco'] = function (p, col) {
    suelo(p, 0.05, 0.05, 0.95, 0.95, [236, 242, 248]);
    const o = p.P(0.5, 0.5, 0), N = [236, 242, 250];
    bola(p, o[0], o[1] - 6, 7, N); bola(p, o[0], o[1] - 17, 5, N); bola(p, o[0], o[1] - 25, 4, N);
    for (const dy of [-14, -18]) p.px(o[0], o[1] + dy, '#2a2a30');
    p.px(o[0] - 1, o[1] - 26, '#1a1a1a'); p.px(o[0] + 2, o[1] - 26, '#1a1a1a');
    rect(p, o[0] + 2, o[1] - 25, 3, 1, '#ff8a20'); p.px(o[0] + 5, o[1] - 25, '#e06a10');
    rect(p, o[0] - 5, o[1] - 22, 10, 2, rgb(col.map(v => Math.min(255, v * 0.9)))); rect(p, o[0] + 2, o[1] - 21, 2, 5, rgb(sc(col, 0.75)));
    rect(p, o[0] - 4, o[1] - 30, 9, 1, '#1a1a22'); rect(p, o[0] - 3, o[1] - 36, 7, 6, '#1a1a22'); rect(p, o[0] - 3, o[1] - 32, 7, 1, '#c03030');
    p.line([o[0] - 5, o[1] - 18], [o[0] - 11, o[1] - 23], '#5a3a1e'); p.line([o[0] - 9, o[1] - 21], [o[0] - 10, o[1] - 25], '#5a3a1e');
    p.line([o[0] + 5, o[1] - 18], [o[0] + 11, o[1] - 22], '#5a3a1e'); p.line([o[0] + 9, o[1] - 21], [o[0] + 12, o[1] - 19], '#5a3a1e');
  };
  // Estatua de la luna: una media luna de plata sobre una columna fina, con una estrella.
  T['luna:deco'] = 10;
  A['luna:deco'] = function (p, col) {
    pedestal(p, 6, [176, 184, 210], [200, 206, 226]);
    p.box(0.42, 0.42, 0.16, 0.16, 6, 18, [220, 224, 238], [176, 182, 204]);
    const o = p.P(0.5, 0.5, 18);
    creciente(p, o[0], o[1] - 11, 11, '#ffffff', '#c8d4f0');
    for (let j = -11; j <= 11; j += 4) p.px(o[0] - 9 + Math.abs(j) * 0.3, o[1] - 11 + j, '#a8b4d8');
    const e = [o[0] + 7, o[1] - 20]; p.px(e[0], e[1], '#fff8c0'); p.px(e[0] - 1, e[1], '#e8e0a0'); p.px(e[0] + 1, e[1], '#e8e0a0'); p.px(e[0], e[1] - 1, '#e8e0a0'); p.px(e[0], e[1] + 1, '#e8e0a0');
  };
  // Gigante dormido: la cabeza de piedra de un gigante que asoma del suelo, con el ojo cerrado, la nariz grande, la barba
  // de musgo y sus «Z z z».
  T['gigantes:deco'] = 4;
  A['gigantes:deco'] = function (p, col) {
    suelo(p, 0.02, 0.02, 0.98, 0.98, [118, 108, 92]);
    const o = p.P(0.5, 0.5, 0), G = col;
    for (let j = -12; j <= 0; j++) for (let i = -14; i <= 14; i++) { const d = (i * i) / 196 + (j * j) / 144; if (d <= 1) p.px(o[0] + i, o[1] + j - 2, rgb(sc(G, 1.12 - (i + j) / 60 + (U.hash(i, j, 91) - 0.5) * 0.12))); }
    for (let i = -14; i <= 14; i++) p.px(o[0] + i, o[1] - 2 + Math.round(Math.sqrt(Math.max(0, 1 - (i * i) / 196)) * 0), rgb(sc(G, 0.7)));
    p.line([o[0] - 6, o[1] - 8], [o[0] - 1, o[1] - 7], '#3a3430'); for (const i of [-5, -3, -1]) p.px(o[0] + i, o[1] - 6, '#3a3430');
    rect(p, o[0] + 1, o[1] - 10, 4, 5, rgb(sc(G, 1.2))); p.px(o[0] + 5, o[1] - 6, rgb(sc(G, 0.75)));
    p.line([o[0] - 4, o[1] - 3], [o[0] + 4, o[1] - 3], '#4a4440');
    for (let i = -12; i <= 12; i++) if (U.hash(i, 1, 93) < 0.6) { const y = o[1] - 1 - Math.floor(U.hash(i, 2, 93) * 3); p.px(o[0] + i, y, U.hash(i, 3, 93) < 0.5 ? '#4a8a3a' : '#6aa84a'); }
    for (const [dx, dy] of [[-10, -9], [-12, -6], [8, -11]]) { p.px(o[0] + dx, o[1] + dy, '#5a9a44'); p.px(o[0] + dx + 1, o[1] + dy, '#4a8a3a'); }
    const z = [o[0] + 8, o[1] - 18];
    for (const [dx, dy, s] of [[0, 0, 4], [5, -5, 3], [9, -9, 2]]) { p.line([z[0] + dx, z[1] + dy - s], [z[0] + dx + s, z[1] + dy - s], '#d8f0ff'); p.line([z[0] + dx + s, z[1] + dy - s], [z[0] + dx, z[1] + dy], '#d8f0ff'); p.line([z[0] + dx, z[1] + dy], [z[0] + dx + s, z[1] + dy], '#d8f0ff'); }
  };
  // Disco solar: un gran sol de oro con cara, rayos y una columna dorada.
  T['sol:deco'] = 10;
  A['sol:deco'] = function (p, col) {
    pedestal(p, 6, [214, 180, 112], [232, 202, 138]);
    p.box(0.42, 0.42, 0.16, 0.16, 6, 18, [226, 184, 72], [186, 146, 52]);
    const o = p.P(0.5, 0.5, 18);
    solDisco(p, o[0], o[1] - 11, 8, true);
  };

  // ---- columnas ----
  // Ancla dorada: un ancla de oro clavada en una roca con su cuerda enrollada.
  T['piratas:deco'] = 0;
  A['piratas:deco'] = function (p, col) {
    p.box(0.15, 0.2, 0.7, 0.6, 0, 5, 'rock', 'rock', 'rock'); p.box(0.3, 0.3, 0.45, 0.4, 5, 8, 'rock', 'rock', 'rock');
    const o = p.P(0.5, 0.5, 8), G = '#f0cc58', Gd = '#b8902c', Gl = '#fff0a0';
    rect(p, o[0] - 1, o[1] - 36, 3, 36, G); rect(p, o[0] - 1, o[1] - 36, 1, 36, Gl); rect(p, o[0] + 1, o[1] - 36, 1, 36, Gd);
    rect(p, o[0] - 8, o[1] - 30, 17, 2, G); rect(p, o[0] - 8, o[1] - 29, 17, 1, Gd); rect(p, o[0] - 9, o[1] - 31, 2, 4, Gd); rect(p, o[0] + 8, o[1] - 31, 2, 4, Gd);
    for (let a = 0; a < 20; a++) { const t = (a / 20) * Math.PI * 2; p.px(o[0] + Math.cos(t) * 3, o[1] - 39 + Math.sin(t) * 3, Math.sin(t) < 0 ? Gl : Gd); }
    for (let a = 0; a <= 24; a++) { const t = Math.PI * (a / 24), x = o[0] + Math.cos(t) * 11, y = o[1] - 8 + Math.sin(t) * 6; rect(p, x, y, 2, 2, a < 12 ? G : Gd); }
    for (const d of [-1, 1]) { const f = [o[0] + d * 11, o[1] - 8]; p.fill([[f[0], f[1] - 5], [f[0] + d * 3, f[1] + 1], [f[0] - d * 1, f[1] + 1]], d < 0 ? [240, 204, 88] : [184, 144, 44], 1, 0); }
    for (let k = 0; k < 5; k++) { const y = o[1] - 22 + k * 2; p.line([o[0] - 3, y], [o[0] + 3, y + 1], k % 2 ? '#c8b890' : '#a89870'); }
  };
  // Orbe flotante: un orbe azul que flota sobre su pedestal, con dos anillos y chispas.
  T['arcana:deco'] = 0;
  A['arcana:deco'] = function (p, col) {
    p.box(0.2, 0.2, 0.6, 0.6, 0, 5, [92, 96, 140], [70, 74, 116], [110, 116, 160]);
    p.box(0.34, 0.34, 0.32, 0.32, 5, 22, [100, 106, 152], [76, 80, 120]);
    p.box(0.28, 0.28, 0.44, 0.44, 22, 25, [214, 170, 64], [176, 136, 48], [110, 116, 160]);
    const o = p.P(0.5, 0.5, 25), c = [o[0], o[1] - 14];
    for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d = i * i + j * j; if (d <= 81 && d > 49 && (i + j) % 2 === 0) p.px(c[0] + i, c[1] + j, 'rgba(140,170,255,0.7)'); }
    bola(p, c[0], c[1], 6, sc(col, 1.1));
    for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; p.px(c[0] + Math.cos(t) * 10, c[1] + Math.sin(t) * 3, Math.sin(t) > 0 ? '#d8e4ff' : '#8a9ae0'); }
    for (let a = 0; a < 30; a++) { const t = (a / 30) * Math.PI * 2; p.px(c[0] + Math.cos(t) * 3, c[1] + Math.sin(t) * 9, Math.cos(t) > 0 ? '#c8d8ff' : '#7a8ad0'); }
    for (const [dx, dy] of [[-8, -10], [9, -7], [-6, 8], [7, 9]]) p.px(c[0] + dx, c[1] + dy, '#ffffff');
  };
  // Obelisco de cristal: un prisma celeste alto con su punta y esquirlas al pie.
  T['cristal:deco'] = 6;
  A['cristal:deco'] = function (p, col) {
    p.box(0.15, 0.15, 0.7, 0.7, 0, 4, [236, 240, 246], [196, 204, 216], [244, 246, 250]);
    prisma(p, 0.32, 0.32, 0.36, 4, 40, 12, col);
    prisma(p, 0.18, 0.62, 0.16, 4, 12, 5, sc(col, 0.9)); prisma(p, 0.66, 0.2, 0.14, 4, 10, 4, sc(col, 0.85));
    const q = p.P(0.5, 0.5, 46); p.px(q[0] - 3, q[1], '#ffffff'); p.px(q[0] + 3, q[1] - 2, '#ffffff');
  };

  // ---- jardines (planos: se pisan) ----
  // Calabazas y lápidas: tierra oscura, lápidas redondas, calabazas con cara, velas y una reja de hierro.
  T['nomuertos:deco'] = 8;
  A['nomuertos:deco'] = function (p, col) {
    suelo(p, 0.05, 0.05, 1.95, 1.95, [64, 56, 48]);
    motas(p, 0.05, 0.05, 1.95, 1.95, 70, ['#4a4236', '#6a6448', '#3a3a2e', '#7a7058'], 95);
    for (const [x, y, h] of [[0.4, 0.35, 10], [1.1, 0.3, 12], [0.35, 1.05, 9]]) {
      p.box(x, y, 0.28, 0.1, 0, h, [138, 138, 146], [104, 104, 112], [158, 158, 166]);
      const t = p.P(x + 0.14, y + 0.1, h); rect(p, t[0] - 2, t[1] - 1, 4, 1, '#8a8a92'); rect(p, t[0] - 1, t[1] - 2, 2, 1, '#8a8a92');
      const c = p.P(x + 0.14, y + 0.1, h - 4); p.px(c[0], c[1], '#5a5a62'); p.px(c[0] - 1, c[1] - 1, '#5a5a62'); p.px(c[0] + 1, c[1] - 1, '#5a5a62');
    }
    for (const [x, y, v] of [[1.25, 1.0, false], [0.85, 1.35, true], [1.55, 1.5, false]]) sello(p, CALABAZA, PAL_CALAB, x, y, 0, v);
    for (const [x, y] of [[0.7, 0.7], [1.4, 0.65]]) { const q = p.P(x, y, 0); rect(p, q[0], q[1] - 3, 1, 3, '#e8e0d0'); p.px(q[0], q[1] - 4, '#ffd040'); }
    for (let u = 0.05; u < 1.95; u += 0.14) { const a = p.P(u, 1.95, 0), b = p.P(1.95, u, 0); rect(p, a[0], a[1] - 6, 1, 6, '#2a2630'); p.px(a[0], a[1] - 7, '#4a4650'); rect(p, b[0], b[1] - 6, 1, 6, '#2a2630'); p.px(b[0], b[1] - 7, '#4a4650'); }
    p.line(p.P(0.05, 1.95, 4), p.P(1.95, 1.95, 4), '#2a2630'); p.line(p.P(1.95, 1.95, 4), p.P(1.95, 0.05, 4), '#2a2630');
  };
  // Jardín en flor: canteros de flores de colores, un caminito de piedras, un cerezo joven y mariposas.
  T['primavera:deco'] = 14;
  A['primavera:deco'] = function (p, col) {
    suelo(p, 0.05, 0.05, 1.95, 1.95, [104, 150, 70]);
    p.fill([p.P(0.85, 0.05, 0), p.P(1.15, 0.05, 0), p.P(1.15, 1.95, 0), p.P(0.85, 1.95, 0)], [196, 184, 156], 1, 0);
    for (let k = 0; k < 7; k++) { const q = p.P(1.0, 0.2 + k * 0.26, 0); rect(p, q[0] - 2, q[1] - 1, 4, 2, '#a8a294'); }
    const flores = ['#ff80b0', '#ffffff', '#ffd040', '#b070e0', '#ff5070', '#ffb0d0'];
    for (let i = 0; i < 160; i++) {
      const u = 0.1 + U.hash(i, 1, 97) * 1.8, v = 0.1 + U.hash(i, 2, 97) * 1.8;
      if (u > 0.8 && u < 1.2) continue;
      const q = p.P(u, v, 0), c = flores[Math.floor(U.hash(i, 3, 97) * flores.length)];
      p.px(q[0], q[1], '#3a7a2a'); p.px(q[0], q[1] - 1, '#4a8a34'); p.px(q[0], q[1] - 2, c); if (i % 3 === 0) { p.px(q[0] - 1, q[1] - 2, c); p.px(q[0] + 1, q[1] - 2, c); p.px(q[0], q[1] - 3, c); }
    }
    tronco(p, 0.35, 0.35, 0, 12, '#6a4030', '#4a2a20');
    copa(p, 0.35, 0.35, 17, 7, ['#c86a96', '#e890b8', '#f4b0cc', '#ffd8e8'], 99, { manchas: 5 });
    for (const [x, y, z, c] of [[1.5, 0.6, 10, '#ffd040'], [0.6, 1.5, 8, '#80c8ff']]) { const q = p.P(x, y, z); p.px(q[0] - 1, q[1], c); p.px(q[0] + 1, q[1], c); p.px(q[0] - 1, q[1] - 1, c); p.px(q[0] + 1, q[1] - 1, c); p.px(q[0], q[1], '#3a2a1a'); }
  };

  // ---- estandartes ----
  // Estandartes de justa: dos lanzas de torneo cruzadas con sus banderines, un escudo en el cruce y un poste a rayas.
  T['torneo:deco'] = 6;
  A['torneo:deco'] = function (p, col) {
    p.box(0.3, 0.3, 0.4, 0.4, 0, 3, 'piedra', 'piedra', 'losa');
    const o = p.P(0.5, 0.5, 3);
    for (const d of [-1, 1]) {
      const a = [o[0] - d * 8, o[1]], t = [o[0] + d * 9, o[1] - 34];
      p.line(a, t, '#e8e0d0'); p.line([a[0] + 1, a[1]], [t[0] + 1, t[1]], '#c03040');
      for (let k = 0; k < 34; k += 6) { const s = k / 34; p.px(a[0] + (t[0] - a[0]) * s, a[1] + (t[1] - a[1]) * s, '#c03040'); }
      const b = [t[0] - d * 1, t[1] + 3], c = d < 0 ? rgb(col) : GOLD;
      p.fill([b, [b[0] + d * 9, b[1] + 2], [b[0] + d * 6, b[1] + 4], [b[0] + d * 9, b[1] + 6], [b[0], b[1] + 5]], c, 1, 0);
    }
    const s = [o[0], o[1] - 15];
    rect(p, s[0] - 4, s[1] - 5, 9, 7, rgb(col)); rect(p, s[0] - 3, s[1] + 2, 7, 2, rgb(col)); rect(p, s[0] - 1, s[1] + 4, 3, 1, rgb(col));
    rect(p, s[0] - 4, s[1] - 5, 9, 1, GOLD); rect(p, s[0], s[1] - 4, 1, 8, GOLD); rect(p, s[0] - 3, s[1] - 1, 7, 1, GOLD);
  };
  // Estandarte del rayo: asta de hierro con punta, el estandarte oscuro con un rayo, una nubecita negra y chispas.
  T['tormenta:deco'] = 14;
  A['tormenta:deco'] = function (p, col) {
    p.box(0.3, 0.3, 0.4, 0.4, 0, 4, [64, 62, 80], [44, 42, 58], [84, 82, 100]);
    const o = p.P(0.5, 0.5, 4);
    rect(p, o[0], o[1] - 38, 2, 38, '#5a5c6a'); rect(p, o[0], o[1] - 38, 1, 38, '#8a8c9a'); p.px(o[0], o[1] - 39, '#c8ccd8'); p.px(o[0], o[1] - 40, '#ffffff');
    rect(p, o[0] - 4, o[1] - 34, 10, 1, '#3a3c48');
    const B = sc(col, 0.55);
    for (let j = 0; j < 22; j++) { const w = j < 18 ? 9 : 9 - (j - 17) * 2; rect(p, o[0] - 4 + (9 - w) / 2, o[1] - 33 + j, w, 1, rgb(sc(B, 1 - j * 0.01))); }
    const z = [o[0], o[1] - 30];
    for (const [a, b] of [[[2, 0], [-1, 6]], [[-1, 6], [2, 7]], [[2, 7], [-1, 14]]]) { p.line([z[0] + a[0], z[1] + a[1]], [z[0] + b[0], z[1] + b[1]], '#fff0a0'); p.line([z[0] + a[0] + 1, z[1] + a[1]], [z[0] + b[0] + 1, z[1] + b[1]], '#f0c840'); }
    const nb = [o[0] + 1, o[1] - 47];
    for (const [dx, dy, r] of [[-5, 1, 4], [0, -1, 5], [5, 1, 4]]) for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) if ((i * i) / 1.4 + j * j <= r * r) p.px(nb[0] + dx + i, nb[1] + dy + j, j + dy < -2 ? '#6a6c80' : '#44465a');
    for (const [dx, dy] of [[-3, 3], [3, 2], [-2, -2], [2, -3]]) p.px(o[0] + dx, o[1] - 39 + dy, '#8ae0ff');
  };

  // ---- frutales ----
  // Espantapájaros: un muñeco de paja con sombrero de ala ancha y camisa del color del tema, en su cruz de palos, con
  // un cuervo en el brazo y calabazas a los pies.
  T['cosecha:deco'] = 8;
  A['cosecha:deco'] = function (p, col) {
    suelo(p, 0.1, 0.1, 0.9, 0.9, [150, 124, 70]);
    const o = p.P(0.5, 0.5, 0), C = sc(col, 0.8);
    rect(p, o[0], o[1] - 30, 2, 30, '#6a4a28'); rect(p, o[0] - 11, o[1] - 24, 24, 2, '#6a4a28');
    rect(p, o[0] - 5, o[1] - 24, 12, 10, rgb(C)); rect(p, o[0] - 9, o[1] - 24, 4, 3, rgb(C)); rect(p, o[0] + 7, o[1] - 24, 4, 3, rgb(C));
    for (const i of [-3, 0, 3]) p.px(o[0] + i + 1, o[1] - 20, '#4a3a20'); rect(p, o[0] - 5, o[1] - 15, 12, 1, '#8a5a2a');
    rect(p, o[0] - 4, o[1] - 14, 10, 6, '#5a6a8a'); rect(p, o[0] - 3, o[1] - 9, 3, 4, '#5a6a8a'); rect(p, o[0] + 2, o[1] - 9, 3, 4, '#5a6a8a');
    for (const [dx, dy] of [[-12, -23], [-13, -22], [12, -23], [13, -22], [-2, -5], [3, -5], [-3, -4], [4, -4]]) p.px(o[0] + dx, o[1] + dy, '#e8c860');
    bola(p, o[0] + 1, o[1] - 28, 3, [214, 190, 140]);
    p.px(o[0], o[1] - 29, '#3a2a1a'); p.px(o[0] + 2, o[1] - 29, '#3a2a1a'); p.line([o[0] - 1, o[1] - 27], [o[0] + 3, o[1] - 27], '#3a2a1a');
    rect(p, o[0] - 6, o[1] - 32, 15, 2, '#c8a050'); rect(p, o[0] - 2, o[1] - 36, 7, 4, '#b08a40'); rect(p, o[0] - 2, o[1] - 33, 7, 1, rgb(sc(col, 0.6)));
    const cu = [o[0] + 10, o[1] - 26]; rect(p, cu[0], cu[1] - 2, 3, 2, '#1a1a22'); p.px(cu[0] + 3, cu[1] - 2, '#e8a020'); p.px(cu[0] - 1, cu[1] - 1, '#1a1a22');
    sello(p, CALABAZA, PAL_CALAB, 0.25, 0.8, 0); sello(p, CALABAZA, PAL_CALAB, 0.8, 0.3, 0, true);
  };
  // Árbol del Roble: un roble grueso y frondoso, con bellotas y raíces.
  T['gremio:deco'] = 16;
  A['gremio:deco'] = function (p, col) {
    const o = p.P(0.5, 0.5, 0);
    for (const [dx, dy] of [[-5, 0], [-6, 1], [5, 0], [6, 1], [-3, 1], [3, 1]]) p.px(o[0] + dx, o[1] + dy, '#4a3018');
    rect(p, o[0] - 3, o[1] - 20, 6, 20, '#6a4428'); rect(p, o[0] - 3, o[1] - 20, 2, 20, '#8a6038'); rect(p, o[0] + 2, o[1] - 20, 1, 20, '#3e2814');
    p.line([o[0] - 1, o[1] - 18], [o[0] - 8, o[1] - 28], '#5a3a20'); p.line([o[0] + 1, o[1] - 18], [o[0] + 8, o[1] - 27], '#5a3a20');
    copa(p, 0.5, 0.5, 36, 15, ['#1e4a1a', '#2e6a22', '#4a8a34', '#6ab04a', '#8ac860'], 101, { manchas: 8, frutos: { n: 10, c: '#8a5a2a', c2: '#5a3a18' } });
  };
  // Arce rojo: un arce de copa roja y naranja con hojas cayendo y una alfombra de hojas al pie.
  T['otono:deco'] = 12;
  A['otono:deco'] = function (p, col) {
    motas(p, 0.02, 0.02, 0.98, 0.98, 50, ['#d84a20', '#e87a28', '#f0b030', '#a83418'], 103);
    tronco(p, 0.5, 0.5, 0, 20, '#5a3a24', '#3e2814');
    const c = copa(p, 0.5, 0.5, 32, 13, ['#8a2010', '#c03418', '#e05a20', '#f08a2a', '#f8c040'], 105, { manchas: 7 });
    for (const [dx, dy] of [[-12, 12], [10, 16], [-6, 20], [14, 4]]) { p.px(c[0] + dx, c[1] + dy, '#e05a20'); p.px(c[0] + dx + 1, c[1] + dy, '#f08a2a'); }
  };

  // ---- escenario ----
  // Escenario del carnaval: tablado con telón púrpura y dorado, arco de bombillas, máscaras de comedia y tragedia arriba,
  // candilejas y confeti.
  T['carnaval:deco'] = 14;
  A['carnaval:deco'] = function (p, col) {
    p.box(0, 0, 2, 2, 0, 6, 'tabla', 'darkwood', 'tabla');
    motas(p, 0.1, 0.4, 1.9, 1.9, 50, ['#ff4060', '#ffd84a', '#40c0ff', '#a060ff'], 107, 6);
    const b = { x: 0.05, y: 0.05, w: 1.9, h: 0.25 };
    p.box(b.x, b.y, b.w, b.h, 6, 32, [90, 30, 90], [70, 20, 70]);
    for (let k = 0; k < 10; k++) p.quad(b, 'L', k * 0.19, k * 0.19 + 0.1, 6, 30, k % 2 ? [150, 50, 150] : [120, 36, 120]);
    p.quad(b, 'L', 0, 0.45, 6, 30, [200, 60, 190]); p.quad(b, 'L', 1.45, 1.9, 6, 30, [200, 60, 190]);
    p.quad(b, 'L', 0, 1.9, 27, 31, [230, 180, 60]);
    for (const x of [0.05, 1.85]) p.box(x, 0.3, 0.1, 0.1, 6, 34, [230, 180, 60], [180, 136, 40]);
    const a0 = p.P(0.1, 0.35, 34), a1 = p.P(1.9, 0.35, 34);
    for (let k = 0; k <= 20; k++) { const t = k / 20, x = a0[0] + (a1[0] - a0[0]) * t, y = a0[1] + (a1[1] - a0[1]) * t - Math.sin(Math.PI * t) * 10; rect(p, x, y, 2, 2, '#b08020'); if (k % 2 === 0) p.px(x, y - 1, k % 4 ? '#fff4a0' : '#ffd040'); }
    const mc = p.P(1.0, 0.35, 40);
    for (const [dx, c] of [[-4, '#f8f0e0'], [4, '#f0d060']]) { bola(p, mc[0] + dx, mc[1], 3, dx < 0 ? [248, 240, 224] : [240, 208, 96]); p.px(mc[0] + dx - 1, mc[1] - 1, '#2a1a2a'); p.px(mc[0] + dx + 1, mc[1] - 1, '#2a1a2a'); void c; }
    p.px(mc[0] - 5, mc[1] + 1, '#2a1a2a'); p.px(mc[0] - 4, mc[1] + 2, '#2a1a2a'); p.px(mc[0] - 3, mc[1] + 1, '#2a1a2a');
    p.px(mc[0] + 3, mc[1] + 2, '#2a1a2a'); p.px(mc[0] + 4, mc[1] + 1, '#2a1a2a'); p.px(mc[0] + 5, mc[1] + 2, '#2a1a2a');
    for (let u = 0.15; u < 1.9; u += 0.25) { const q = p.P(u, 1.95, 6); p.px(q[0], q[1] - 1, '#fff4a0'); p.px(q[0] + 1, q[1] - 1, '#ffd040'); }
    p.info.flags++;
  };

  // ---- fuente ----
  // Fuente de las caracolas: pila con forma de venera, una caracola en el centro que echa agua, perlas y una estrella.
  T['mareas:deco'] = 12;
  A['mareas:deco'] = function (p, col) {
    const cx = 1.0, cy = 1.0;
    cilindro(p, cx, cy, 0.88, 0, 6, [236, 196, 176], { costillas: 4, tapa: 'plana', tapaMat: [70, 160, 200] });
    const c = p.P(cx, cy, 6);
    for (let a = 0; a < 18; a++) { const t = (a / 18) * Math.PI * 2, q = [c[0] + Math.cos(t) * 19, c[1] + Math.sin(t) * 9.5]; bola(p, Math.round(q[0]), Math.round(q[1]), 2, [246, 214, 196]); }
    for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2; p.px(c[0] + Math.cos(t) * 10, c[1] + Math.sin(t) * 5, '#a8e0f0'); }
    p.box(cx - 0.1, cy - 0.1, 0.2, 0.2, 6, 12, [214, 176, 156], [180, 146, 126]);
    const k0 = p.P(cx, cy, 12);
    for (let j = 0; j < 12; j++) { const w = Math.round(4 - j * 0.3); for (let i = -w; i <= w; i++) p.px(k0[0] + i + Math.round(j * 0.25), k0[1] - j, (i + j) % 3 === 0 ? '#c89070' : i < 0 ? '#f8dcc0' : '#e8b898'); }
    const sp = [k0[0] + 3, k0[1] - 12];
    for (const d of [-1, 1]) for (let k = 0; k < 14; k++) { const t = k / 14; p.px(sp[0] + d * t * 14, sp[1] - Math.sin(t * Math.PI) * 6 + t * 12, k % 3 ? '#a8e8ff' : '#ffffff'); }
    for (let k = 0; k < 6; k++) p.px(sp[0], sp[1] - 1 - k, '#d8f8ff');
    for (const [dx, dy] of [[-8, 3], [9, 2], [-3, 6]]) bola(p, c[0] + dx, c[1] + dy, 1, [248, 244, 255]);
    const st = p.P(1.9, 1.85, 0); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 1], [2, 1]]) p.px(st[0] + dx, st[1] + dy, '#ff8a3a');
  };

  // ---- estanques ----
  // Estanque de las hadas: agua clara con nenúfares en flor, un anillo de hongos, juncos y hadas que brillan.
  T['bosque:deco'] = 14;
  A['bosque:deco'] = function (p, col) {
    suelo(p, 0.05, 0.05, 1.95, 1.95, [80, 120, 60]);
    const c = p.P(1.0, 1.0, 0);
    for (let j = -10; j <= 10; j++) for (let i = -22; i <= 22; i++) { const d = (i * i) / 484 + (j * j) / 100; if (d <= 1) p.px(c[0] + i, c[1] + j, d > 0.82 ? '#3a6a4a' : d > 0.6 ? '#4a9ab0' : '#5ab8c8'); }
    for (const [dx, dy, f] of [[-9, -2, true], [6, 3, false], [10, -4, true], [-2, 5, false]]) { for (let j = -1; j <= 1; j++) for (let i = -3; i <= 3; i++) if (!(i === 1 && j === -1)) p.px(c[0] + dx + i, c[1] + dy + j, i < 0 ? '#5aa040' : '#3a8030'); if (f) { p.px(c[0] + dx, c[1] + dy - 2, '#ff90c0'); p.px(c[0] + dx - 1, c[1] + dy - 1, '#ffc0d8'); p.px(c[0] + dx + 1, c[1] + dy - 1, '#ffc0d8'); } }
    for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2, x = 1.0 + Math.cos(t) * 0.86, y = 1.0 + Math.sin(t) * 0.86, q = p.P(x, y, 0); if (a % 2) { rect(p, q[0], q[1] - 3, 1, 3, '#f0e8d8'); rect(p, q[0] - 1, q[1] - 5, 3, 2, '#d83030'); p.px(q[0], q[1] - 5, '#ffffff'); } else for (let k = 0; k < 7; k++) p.px(q[0] + (k > 4 ? 1 : 0), q[1] - k, k > 5 ? '#8a5a2a' : '#4a8a30'); }
    for (const [x, y, z] of [[0.6, 0.8, 10], [1.4, 0.7, 14], [1.1, 1.5, 8], [0.8, 1.3, 18]]) { const q = p.P(x, y, z); p.px(q[0], q[1], '#ffffc0'); p.px(q[0] - 1, q[1], 'rgba(220,255,140,0.7)'); p.px(q[0] + 1, q[1], 'rgba(220,255,140,0.7)'); p.px(q[0], q[1] - 1, 'rgba(220,255,140,0.7)'); p.px(q[0] - 1, q[1] - 1, '#c0f0ff'); p.px(q[0] + 1, q[1] - 1, '#c0f0ff'); }
  };
  // Pozo abisal: un borde de rocas negras alrededor de un remolino oscuro, dos tentáculos que salen y ojos que miran.
  T['abismo:deco'] = 18;
  A['abismo:deco'] = function (p, col) {
    suelo(p, 0.05, 0.05, 1.95, 1.95, [52, 60, 66]);
    const c = p.P(1.0, 1.0, 0);
    for (let j = -11; j <= 11; j++) for (let i = -24; i <= 24; i++) { const d = (i * i) / 576 + (j * j) / 121; if (d > 1) continue; const ang = Math.atan2(j * 2, i), sp = Math.sin(ang * 2 + Math.sqrt(d) * 9); p.px(c[0] + i, c[1] + j, d > 0.8 ? '#2a3036' : sp > 0.6 ? '#1e4a5e' : d < 0.12 ? '#04080c' : '#0e2030'); }
    for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2, q = p.P(1.0 + Math.cos(t) * 0.88, 1.0 + Math.sin(t) * 0.88, 0); rect(p, q[0] - 2, q[1] - 3, 4, 3, U.hash(a, 1, 109) < 0.5 ? '#3a3c44' : '#4a4c56'); p.px(q[0] - 1, q[1] - 3, '#5a5c66'); }
    const tent = (dx, alto, dir, seed) => { const b0 = [c[0] + dx, c[1] + 2]; for (let k = 0; k < alto; k++) { const s = k / alto, x = Math.round(Math.sin(s * 3.2 + seed) * 3 * dir + s * s * 5 * dir), w = Math.max(1, Math.round(4 * (1 - s))); rect(p, b0[0] + x - (w >> 1), b0[1] - k, w, 1, k % 3 === 0 ? '#3a6a7a' : '#2a5060'); if (k % 4 === 2 && w > 1) p.px(b0[0] + x + (dir > 0 ? -1 : 1), b0[1] - k, '#8ad0d8'); } };
    tent(-8, 22, 1, 0); tent(9, 16, -1, 2);
    for (const [dx, dy] of [[-2, -1], [3, 0]]) { p.px(c[0] + dx, c[1] + dy, '#e8ff60'); p.px(c[0] + dx + 1, c[1] + dy, '#a8c020'); }
  };

  // ---- banca ----
  // Banca del cambista: mesa con paño verde bajo un toldo, balanza de oro, pilas de monedas y un cofre.
  T['mercader:deco'] = 22;
  A['mercader:deco'] = function (p, col) {
    for (const [x, y] of [[0.12, 0.12], [0.82, 0.12], [0.12, 0.82], [0.82, 0.82]]) p.box(x, y, 0.06, 0.06, 0, x + y > 1.5 ? 22 : 26, 'darkwood');
    p.box(0.2, 0.3, 0.65, 0.42, 0, 8, 'tabla', 'tabla', [52, 120, 72]);
    const t = p.P(0.52, 0.5, 8);
    p.line([t[0], t[1]], [t[0], t[1] - 9], GOLD2); p.line([t[0] - 6, t[1] - 8], [t[0] + 6, t[1] - 8], GOLD);
    for (const d of [-6, 6]) { p.line([t[0] + d, t[1] - 8], [t[0] + d - 2, t[1] - 4], '#c8b070'); p.line([t[0] + d, t[1] - 8], [t[0] + d + 2, t[1] - 4], '#c8b070'); rect(p, t[0] + d - 2, t[1] - 4, 5, 1, GOLD); }
    for (const [dx, h] of [[-9, 4], [-7, 3], [8, 5]]) for (let k = 0; k < h; k++) rect(p, t[0] + dx, t[1] + 2 - k, 3, 1, k % 2 ? '#c89a3c' : '#f0cc58');
    p.box(0.55, 0.78, 0.3, 0.2, 0, 5, [140, 86, 40], [110, 64, 30], [170, 110, 56]); const cf = p.P(0.7, 0.98, 3); rect(p, cf[0], cf[1] - 1, 2, 2, GOLD);
    toldo(p, 0.08, 0.08, 0.86, 0.86, 22, 27, [52, 132, 84], [232, 226, 206]);
  };

  // ---- pozo ----
  // Oasis: un ojo de agua con orilla de arena y pasto, y una palmera que se inclina sobre él; un cántaro al lado.
  T['desierto:deco'] = 14;
  A['desierto:deco'] = function (p, col) {
    suelo(p, 0.02, 0.02, 0.98, 0.98, [216, 192, 140]);
    const c = p.P(0.55, 0.6, 0);
    for (let j = -5; j <= 5; j++) for (let i = -11; i <= 11; i++) { const d = (i * i) / 121 + (j * j) / 25; if (d <= 1) p.px(c[0] + i, c[1] + j, d > 0.72 ? '#6a9a4a' : d > 0.5 ? '#3a8ab0' : '#4aa8c8'); }
    p.px(c[0] - 3, c[1] - 1, '#c8f0ff'); p.px(c[0] + 2, c[1] + 1, '#c8f0ff');
    const pt = p.P(0.25, 0.3, 0); let x = pt[0], y = pt[1];
    for (let k = 0; k < 30; k++) { y--; if (k % 4 === 0) x++; p.px(x, y, k % 3 ? '#8a6a3a' : '#6a4a28'); p.px(x + 1, y, '#5a3e22'); }
    const pc = [x + 1, y];
    for (const [dx, dy] of [[-11, 4], [11, 5], [-8, -3], [9, -3], [1, -6], [-13, 9], [13, 10]]) { const e = [pc[0] + dx, pc[1] + dy]; p.line(pc, e, '#3e7a2a'); p.line([pc[0], pc[1] + 1], [e[0], e[1] + 1], '#2a5a1c'); }
    rect(p, pc[0] - 1, pc[1] + 1, 3, 2, '#6a3a1a');
    cilindro(p, 0.85, 0.85, 0.07, 0, 5, [190, 110, 70], { tapa: 'cupula', h: 2 });
  };

  // ---- hogueras ----
  // Fogata del clan: un cono de troncos ardiendo dentro de un anillo de piedras, con una piedra rúnica y dos escudos
  // apoyados.
  T['norte:deco'] = 20;
  A['norte:deco'] = function (p, col) {
    p.box(0.08, 0.15, 0.2, 0.12, 0, 18, [150, 150, 146], [116, 116, 112]);
    for (let z = 4; z < 17; z += 4) { const q = p.P(0.18, 0.27, z); p.px(q[0], q[1], '#6ac8ff'); p.px(q[0] + 1, q[1] - 1, '#6ac8ff'); }
    const c = p.P(0.55, 0.55, 0);
    for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2; rect(p, c[0] + Math.cos(t) * 10 - 1, c[1] + Math.sin(t) * 5 - 2, 3, 2, a % 2 ? '#7a7a80' : '#9a9aa0'); }
    for (const [dx, d] of [[-6, 1], [6, -1], [-2, 1], [3, -1]]) p.line([c[0] + dx, c[1] + 1], [c[0] + d, c[1] - 14], '#5a3a1e');
    for (let j = 0; j < 20; j++) { const w = Math.round((1 - j / 20) * 6 * (0.7 + 0.3 * Math.sin(j * 1.3))); for (let i = -w; i <= w; i++) p.px(c[0] + i, c[1] - 2 - j, Math.abs(i) < w * 0.4 ? (j < 10 ? '#fff0a0' : '#ffd040') : j < 12 ? '#f07020' : '#e04a18'); }
    p.px(c[0] - 3, c[1] - 26, '#ffb040'); p.px(c[0] + 4, c[1] - 29, '#ff8a30');
    for (const [x, y, k] of [[0.85, 0.3, 0], [0.88, 0.62, 1]]) { const q = p.P(x, y, 5); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 10) p.px(q[0] + i, q[1] + j, i * i + j * j <= 1 ? '#c0c0c8' : (i + j) % 3 === 0 ? '#3a2a1a' : k ? '#e8e0d0' : rgb(col)); }
  };
  // Brasero de lava: un cuenco de hierro sobre tres patas, lleno de lava que brilla, con grietas y brasas.
  T['volcan:deco'] = 14;
  A['volcan:deco'] = function (p, col) {
    const c = p.P(0.5, 0.5, 0);
    for (const [dx, dy] of [[-7, 2], [7, 2], [0, 5]]) p.line([c[0] + dx, c[1] + dy], [c[0] + Math.round(dx * 0.5), c[1] - 12], '#2a2a30');
    for (let j = 0; j < 7; j++) { const w = Math.round(10 - j * 0.8 - (j > 4 ? (j - 4) * 1.5 : 0)); rect(p, c[0] - w, c[1] - 12 - 6 + j, 2 * w + 1, 1, j % 2 ? '#3a3a42' : '#4a4a54'); }
    for (let j = -3; j <= 3; j++) for (let i = -10; i <= 10; i++) if ((i * i) / 100 + (j * j) / 9 <= 1) p.px(c[0] + i, c[1] - 19 + j, U.hash(i, j, 111) < 0.25 ? '#ffd060' : (i * i) / 100 + (j * j) / 9 > 0.6 ? '#c83a10' : '#ff6a20');
    for (const [dx, dy] of [[-3, -24], [2, -27], [5, -23], [-1, -30]]) p.px(c[0] + dx, c[1] + dy, '#ffb040');
    for (const dx of [-8, 3, 8]) p.px(c[0] + dx, c[1] - 15, '#ff5a18');
  };

  // ---- faroles ----
  // Linterna de piedra: la linterna de oriente, con base, fuste, la caja de la luz con sus ventanas encendidas, el
  // sombrero de puntas levantadas y su remate.
  T['oriente:deco'] = 6;
  A['oriente:deco'] = function (p, col) {
    const PI = [164, 160, 150], PIs = [128, 124, 116], PIt = [184, 180, 170];
    p.box(0.2, 0.2, 0.6, 0.6, 0, 4, PI, PIs, PIt);
    p.box(0.4, 0.4, 0.2, 0.2, 4, 15, PI, PIs);
    p.box(0.28, 0.28, 0.44, 0.44, 15, 17, PI, PIs, PIt);
    const b = { x: 0.32, y: 0.32, w: 0.36, h: 0.36 };
    p.box(b.x, b.y, b.w, b.h, 17, 25, PI, PIs);
    p.quad(b, 'L', 0.1, 0.26, 18, 24, '#ffd070'); p.quad(b, 'R', 0.1, 0.26, 18, 24, '#e8a840');
    techoOriente(p, { x: 0.28, y: 0.28, w: 0.44, h: 0.44 }, 25, 7, [150, 146, 138], 0.14);
    const r = p.P(0.5, 0.5, 32); bola(p, r[0], r[1] - 1, 1, PIt); p.px(r[0], r[1] - 3, rgb(PIs));
    p.info.flags++;
  };
  // Faroles de fiesta: un poste con travesaño y tres faroles de papel de colores, más una guirnalda de luces.
  T['fiesta:deco'] = 8;
  A['fiesta:deco'] = function (p, col) {
    p.box(0.42, 0.42, 0.16, 0.16, 0, 3, 'piedra', 'piedra', 'losa');
    const o = p.P(0.5, 0.5, 3);
    rect(p, o[0] - 1, o[1] - 32, 2, 32, '#5a3a1e'); rect(p, o[0] - 12, o[1] - 32, 25, 2, '#5a3a1e');
    for (const [dx, c, L] of [[-10, [230, 60, 50], 4], [0, [250, 190, 60], 6], [10, [240, 110, 40], 3]]) {
      const top = [o[0] + dx, o[1] - 30 + L];
      p.line([top[0], o[1] - 30], top, '#3a2a1a');
      for (let j = 0; j < 8; j++) { const w = Math.round(Math.sqrt(16 - (j - 3.5) * (j - 3.5)) * 1.0); rect(p, top[0] - w, top[1] + 1 + j, 2 * w + 1, 1, rgb(sc(c, j === 0 || j === 7 ? 0.7 : j < 3 ? 1.15 : 1))); }
      rect(p, top[0] - 2, top[1], 5, 1, '#2a1a1a'); rect(p, top[0] - 2, top[1] + 9, 5, 1, '#2a1a1a'); p.px(top[0], top[1] + 10, '#ffd040');
      p.px(top[0] - 1, top[1] + 3, '#fff4c0');
    }
    guirnalda(p, [o[0] - 12, o[1] - 31], [o[0] - 18, o[1] - 4], ['#ffe070', '#ff7050', '#80e0ff'], { caida: 2, paso: 2 });
    guirnalda(p, [o[0] + 12, o[1] - 31], [o[0] + 18, o[1] - 4], ['#ffe070', '#ff7050', '#80e0ff'], { caida: 2, paso: 2 });
  };

  // ---- arco ----
  // Arco imperial: arco de triunfo de mármol con columnas adosadas, ático de oro con una corona de laurel, cuadriga
  // dorada encima y estandartes púrpura colgando a los lados.
  T['imperio:deco'] = 14;
  A['imperio:deco'] = function (p, col) {
    const MAR = [238, 232, 220], MARs = [196, 190, 176], OR = [214, 170, 64];
    p.box(0.05, 0.6, 0.5, 0.8, 0, 28, MAR, MARs); p.box(1.45, 0.6, 0.5, 0.8, 0, 28, MAR, MARs);
    const pl = { x: 0.05, y: 0.6, w: 0.5, h: 0.8 }, pr = { x: 1.45, y: 0.6, w: 0.5, h: 0.8 };
    for (const b of [pl, pr]) { for (const u of [0.06, 0.38]) p.quad(b, 'L', u, u + 0.06, 0, 28, [250, 248, 240]); p.quad(b, 'L', 0.14, 0.36, 8, 22, [140, 40, 60]); p.quad(b, 'L', 0.2, 0.3, 12, 18, OR); }
    for (const u of [0.1, 0.65]) p.quad(pr, 'R', u, u + 0.06, 0, 28, [220, 214, 200], 0.7);
    p.box(0.0, 0.55, 2.0, 0.9, 28, 37, MAR, MARs, MAR);
    const b = { x: 0.0, y: 0.55, w: 2.0, h: 0.9 };
    for (let k = 0; k <= 12; k++) { const t = k / 12, a = Math.PI * t, q = p.wp(b, 'L', 0.55 + 0.9 * t, 28 + Math.sin(a) * 6); rect(p, q[0], q[1] - 1, 2, 2, '#c8c0b0'); }
    p.box(-0.04, 0.51, 2.08, 0.98, 37, 40, OR, sc(OR, 0.78), [232, 200, 110]);
    p.quad(b, 'L', 0.75, 1.25, 30, 36, rgb(col));
    const lw = p.wp(b, 'L', 1.0, 33);
    for (let a = 0; a < 24; a++) { const t = (a / 24) * Math.PI * 2; if (Math.abs(Math.cos(t)) < 0.95 || Math.sin(t) < 0) p.px(lw[0] + Math.cos(t) * 4, lw[1] + Math.sin(t) * 3, a % 2 ? '#4a8a34' : '#6ab04a'); }
    // cuadriga dorada (el carro y los caballos en silueta)
    const qd = p.P(1.0, 1.0, 40);
    for (const dx of [-6, -2, 2]) { rect(p, qd[0] + dx, qd[1] - 7, 4, 3, GOLD); rect(p, qd[0] + dx + 3, qd[1] - 10, 2, 3, GOLD); p.px(qd[0] + dx + 4, qd[1] - 11, GOLD2); for (const lx of [0, 3]) rect(p, qd[0] + dx + lx, qd[1] - 4, 1, 4, GOLD2); }
    rect(p, qd[0] + 6, qd[1] - 6, 5, 4, GOLD2); for (let a = 0; a < 10; a++) { const t = (a / 10) * Math.PI * 2; p.px(qd[0] + 8 + Math.cos(t) * 2, qd[1] - 1 + Math.sin(t) * 2, '#a07828'); }
    rect(p, qd[0] + 8, qd[1] - 11, 2, 5, GOLD); p.px(qd[0] + 8, qd[1] - 12, '#fff0a0');
    p.info.flags++;
  };
})();
