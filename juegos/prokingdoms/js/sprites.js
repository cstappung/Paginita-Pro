// Arte pixel procedural: texturas de materiales, terreno, árboles, minas, edificios isométricos, aldeanos e íconos.
// Todo se genera al iniciar, así que no hay archivos de imagen que cargar.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D;
  const S = (PK.Sprites = {});

  let paraLeer = false; // los cuadros de un edificio se leen píxel a píxel: fuera de la tarjeta gráfica (pk-100)
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (paraLeer) c.getContext('2d', { willReadFrequently: true }); return c; }
  S.mk = mk;
  const sc = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ramp = (r, t) => r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  const rgb = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
  S.rgb = rgb;
  const norm3 = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  const LIGHT = norm3(-0.55, -0.65, 0.55);

  // Búfer de píxeles simple, sin antialiasing.
  class PB {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
    set(x, y, c, a) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = (y * this.w + x) * 4, d = this.d, al = a === undefined ? 255 : a;
      if (al >= 255 || d[i + 3] === 0) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = al; }
      else { const t = al / 255; d[i] += (c[0] - d[i]) * t; d[i + 1] += (c[1] - d[i + 1]) * t; d[i + 2] += (c[2] - d[i + 2]) * t; }
    }
    alpha(x, y) { return this.d[(y * this.w + x) * 4 + 3]; }
    canvas() { const cv = mk(this.w, this.h); cv.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return cv; }
  }

  // Fase 9 (pk-28): sprites-mar.js dibuja el archipiélago con las mismas herramientas
  S.PB = PB; S.ramp = ramp; S.LIGHT = LIGHT; S.mix = mix;
  S.withMask = spr => withMask(spr);
  S.sombra = (pb, cx, cy, rx, ry, a) => ellipseShadow(pb, cx, cy, rx, ry, a);
  S.BDRAW_MAR = {}; S.BTOP_MAR = {};
  function withMask(spr) {
    const c = spr.c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const m = new Uint8Array(c.width * c.height);
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 140 ? 1 : 0;
    spr.mask = m;
    return spr;
  }
  S.hit = function (spr, x, y) {
    if (spr.k) { x *= spr.k; y *= spr.k; } // los de resolución doble (aldeanos, animales)
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= spr.c.width || y >= spr.c.height) return false;
    return !spr.mask || spr.mask[y * spr.c.width + x] === 1;
  };

  function ellipseShadow(pb, cx, cy, rx, ry, a) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) pb.set(cx + x, cy + y, [10, 18, 6], a);
  }

  // ---------- Texturas de materiales ----------
  const MAT = {
    plank: [128, 90, 54], darkwood: [86, 58, 36], bark: [92, 64, 40], stone: [148, 142, 130], plaster: [224, 210, 178],
    thatch: [178, 142, 76], tile: [166, 76, 50], slate: [92, 100, 116], paving: [158, 150, 134], soil: [112, 80, 50],
    logend: [196, 158, 104], canvasR: [176, 48, 40], canvasB: [48, 84, 160], rock: [120, 116, 110], rust: [138, 72, 46],
    marbleS: [222, 218, 206], gilt: [214, 170, 64], glaze: [62, 92, 168], verdigris: [78, 152, 132],
    // techos de los temas del Pase del Reino (pk-33)
    jade: [72, 150, 112], obsidiana: [52, 46, 64], coral: [212, 112, 96], rosa: [206, 128, 164], cobre: [186, 108, 58],
    hielo: [176, 212, 236], purpura: [112, 62, 142], arena: [212, 182, 126], canvasV: [52, 132, 84], canvasA: [214, 168, 48],
  };
  const TEX = {};
  // pk-89: los mismos materiales con otro nombre, para los aspectos del Pase (sprites-temas.js): TIER_MAT y el techo de
  // nivel 16 cambian 'slate', 'thatch'… por nombre, y un aspecto tiene que verse igual en todos los niveles.
  const ALIAS_MAT = { pizarra: 'slate', paja: 'thatch', tabla: 'plank', losa: 'paving', piedra: 'stone', cal: 'plaster', teja: 'tile' };
  for (const k in ALIAS_MAT) MAT[k] = MAT[ALIAS_MAT[k]];
  S.tex = function (mat0, light) {
    const key = mat0 + '_' + light;
    if (TEX[key]) return TEX[key];
    const mat = ALIAS_MAT[mat0] || mat0, n = 32, pb = new PB(n, n), base = MAT[mat] || [255, 0, 255];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let f = 1, col = base;
      const h = U.hash(x, y, 7);
      switch (mat) {
        case 'plank': case 'darkwood': case 'bark': {
          const bd = x >> 2;
          f = 0.94 + U.hash(bd, 1, 3) * 0.14 + U.noise(x * 0.5, y * 0.18, bd) * 0.12 + h * 0.05;
          if ((x & 3) === 0) f = 0.66; else if ((y + bd * 11) % 16 === 0) f = 0.74;
          break;
        }
        case 'stone': case 'paving': case 'rock': case 'rust': case 'marbleS': {
          const rh = mat === 'paving' ? 4 : 5, bw = mat === 'paving' ? 6 : 8;
          const row = Math.floor(y / rh), off = (row & 1) * (bw >> 1);
          const bx = Math.floor((x + off) / bw);
          const mortar = y % rh === rh - 1 || (x + off) % bw === 0;
          if (mortar) f = 0.68 + h * 0.06;
          else { f = 0.9 + U.hash(bx, row, 9) * 0.2 + h * 0.08; if (y % rh === 0) f += 0.08; }
          break;
        }
        case 'plaster': f = 0.93 + U.noise(x * 0.3, y * 0.3, 2) * 0.09 + h * 0.05; break;
        case 'thatch': {
          const row = Math.floor(y / 3);
          f = 0.88 + U.hash(x, row, 4) * 0.16 + U.noise(x * 0.7, y * 0.2, 5) * 0.08;
          if (y % 3 === 2) f -= 0.17;
          if (h > 0.92) f += 0.12;
          break;
        }
        case 'tile': case 'slate': case 'glaze': case 'verdigris': case 'jade': case 'obsidiana': case 'coral': case 'rosa': case 'cobre': case 'hielo': case 'purpura': {
          const rh = mat === 'slate' ? 3 : 4, row = Math.floor(y / rh), off = (row & 1) * 2;
          f = 0.94 + U.hash(Math.floor((x + off) / 4), row, 6) * 0.12;
          if (y % rh === rh - 1) f -= 0.28; else if ((x + off) % 4 === 0) f -= 0.1;
          if (y % rh === 0) f += 0.06;
          break;
        }
        case 'soil': f = 0.88 + U.noise(x * 0.4, y * 0.4, 8) * 0.14 + h * 0.08; if (x % 4 === 0) f -= 0.18; if (x % 4 === 1) f += 0.06; break;
        case 'logend': {
          const dx = (x % 8) - 3.5, dy = (y % 6) - 2.5, r = Math.hypot(dx, dy * 1.25);
          f = 0.9 + ((r | 0) % 2) * 0.12 + h * 0.05;
          if (r > 3.3) { col = MAT.bark; f = 0.8; }
          break;
        }
        case 'canvasR': case 'canvasB': case 'canvasV': case 'canvasA': if (Math.floor(x / 3) % 2) col = [228, 218, 196]; f = 0.95 + h * 0.06; break;
        case 'arena': f = 0.9 + U.noise(x * 0.5, y * 0.25, 3) * 0.12 + h * 0.06; if (y % 4 === 3) f -= 0.12; break; // adobe
        default: f = 0.95 + h * 0.1;
      }
      pb.set(x, y, sc(col, f * light));
    }
    return (TEX[key] = pb.canvas());
  };

  // ---------- Pintor isométrico para edificios ----------
  // Con más nivel, los edificios cambian de materiales: techos de teja, luego pizarra y al final mármol.
  // Desde el nivel 13 se suman remates de oro (aleros, puertas, cumbreras) y desde el 16 y el 20, más brillo.
  const TIER_MAT = [{}, { thatch: 'tile', plank: 'darkwood' }, { thatch: 'slate', tile: 'slate', plank: 'darkwood', plaster: 'marbleS' }, { thatch: 'slate', tile: 'slate', plank: 'darkwood', plaster: 'marbleS', stone: 'marbleS', paving: 'marbleS' }];
  // nivel 16: tejas vidriadas azules; nivel 20: techos de cobre verde (con los remates de oro de antes)
  TIER_MAT[4] = TIER_MAT[3];
  TIER_MAT[5] = Object.assign({}, TIER_MAT[3], { thatch: 'glaze', tile: 'glaze', slate: 'glaze' });
  TIER_MAT[6] = Object.assign({}, TIER_MAT[3], { thatch: 'verdigris', tile: 'verdigris', slate: 'verdigris', glaze: 'verdigris' });
  const GOLD = '#f0cc58', GOLD2 = '#c89a3c', GLINT = '#fff4c0';
  // pk-91: esp = en espejo. P refleja de izquierda a derecha alrededor de ox (cambiar x por y), pero la luz sigue
  // viniendo del mismo lado del mundo: cada cara se aclara u oscurece según hacia dónde queda mirando (LUZ_ESP), y
  // lo que se pinta píxel a píxel desde un punto (banderas, sellos, cilindros, letras) no se da vuelta.
  const LUZ_ESP = { y: 0.7, x: 1 / 0.7, '-x': 0.86, '-y': 1 / 0.86 };
  // pk-100: los edificios se mueven. Un dibujo de BDRAW (o un aspecto del Pase) que use `p.f` (el cuadro, de 0 a
  // meta.cuadros − 1) o `p.gira` (0..1, lo mismo en fracción de vuelta) se pinta una vez por cuadro (S.cuadro). `p.on`
  // es falso en un taller sin trabajar: apaga el fuego y detiene las máquinas; las banderas siguen flameando.
  const CUADROS = 8;
  let animF = 0, animN = CUADROS, animOn = true, animUsa = false;
  function painter(ctx, ox, oy, tier, esp) {
    tier = tier || 0;
    const P0 = (x, y, z) => [Math.round(ox + (x - y) * 16), Math.round(oy + (x + y) * 8 - z)];
    const P = esp ? (x, y, z) => [Math.round(ox - (x - y) * 16), Math.round(oy + (x + y) * 8 - z)] : P0;
    const remap = TIER_MAT[tier];
    const info = { flags: 0, roofs: [] }; // lo que dibujó cada edificio, para los adornos genéricos
    function path(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
    function fill(pts, mat, light, skew, dir) {
      if (typeof mat === 'string' && remap[mat]) mat = remap[mat];
      if (esp) { // dir: hacia dónde mira la cara en el dibujo original; sin dir, se deduce de la inclinación
        const d = dir || (skew > 0 ? 'y' : skew < 0 ? 'x' : null);
        if (d && light !== undefined) light *= LUZ_ESP[d];
        if (skew) skew = -skew;
      }
      path(pts);
      if (Array.isArray(mat)) ctx.fillStyle = rgb(sc(mat, light));
      else if (mat[0] === '#' || mat.startsWith('rgb')) ctx.fillStyle = mat;
      else {
        const pat = ctx.createPattern(S.tex(mat, light), 'repeat');
        if (skew && pat.setTransform) pat.setTransform(new DOMMatrix([1, skew, 0, 1, 0, 0]));
        ctx.fillStyle = pat;
      }
      ctx.fill();
    }
    function px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    function line(a, b, c) {
      let x0 = Math.round(a[0]), y0 = Math.round(a[1]);
      const x1 = Math.round(b[0]), y1 = Math.round(b[1]);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      ctx.fillStyle = c;
      for (let i = 0; i < 600; i++) {
        ctx.fillRect(x0, y0, 1, 1);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    }
    function box(x, y, w, h, z0, z1, mL, mR, mT) {
      fill([P(x, y + h, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x, y + h, z1)], mL, 1.0, 0.5);
      fill([P(x + w, y + h, z0), P(x + w, y, z0), P(x + w, y, z1), P(x + w, y + h, z1)], mR || mL, 0.7, -0.5);
      if (mT) fill([P(x, y, z1), P(x + w, y, z1), P(x + w, y + h, z1), P(x, y + h, z1)], mT, 1.12, 0);
      line(P(x + w, y + h, z0), P(x + w, y + h, z1), 'rgba(0,0,0,0.18)');
    }
    function roof(x, y, w, h, zb, ht, mat, frac, ov, axis) {
      if (techoAsp) mat = techoAsp; // el techo de un aspecto del Pase del Reino
      if (tier >= 5 && (mat === 'plank' || mat === 'darkwood')) mat = tier >= 6 ? 'verdigris' : 'glaze'; // techos de madera, rehechos
      const x0 = x - ov, y0 = y - ov, x1 = x + w + ov, y1 = y + h + ov;
      let r0, r1;
      if (axis === 'y') { const a = (y1 - y0) * (1 - frac) / 2, cx = (x0 + x1) / 2; r0 = [cx, y0 + a]; r1 = [cx, y1 - a]; }
      else { const a = (x1 - x0) * (1 - frac) / 2, cy = (y0 + y1) / 2; r0 = [x0 + a, cy]; r1 = [x1 - a, cy]; }
      const c0 = P(x0, y0, zb), c1 = P(x1, y0, zb), c2 = P(x1, y1, zb), c3 = P(x0, y1, zb);
      const R0 = P(r0[0], r0[1], zb + ht), R1 = P(r1[0], r1[1], zb + ht);
      if (axis === 'y') {
        fill([c0, c1, R0], mat, 0.86, 0.5, '-y');
        fill([c0, c3, R1, R0], mat, 1.0, -0.5, '-x');
        fill([c3, c2, R1], mat, 1.1, 0.5, 'y');
        fill([c1, c2, R1, R0], mat, 0.72, -0.5, 'x');
        line(c2, R1, 'rgba(0,0,0,0.25)');
      } else {
        fill([c0, c1, R1, R0], mat, 0.86, 0.5, '-y');
        fill([c3, c0, R0], mat, 1.0, -0.5, '-x');
        fill([c3, c2, R1, R0], mat, 1.1, 0.5, 'y');
        fill([c1, c2, R1], mat, 0.72, -0.5, 'x');
        line(c2, R1, 'rgba(0,0,0,0.25)');
      }
      line(R0, R1, 'rgba(255,240,210,0.35)');
      line(c3, c2, 'rgba(0,0,0,0.3)');
      line(c2, c1, 'rgba(0,0,0,0.35)');
      if (tier >= 3) { // cumbrera con caballete y remates en las puntas; de oro desde el nivel 13
        line(R0, R1, tier >= 4 ? GOLD : '#4a4048');
        const fin = tier >= 4 ? GOLD : '#5a5048';
        for (const R of [R0, R1]) { px(R[0], R[1] - 1, fin); px(R[0], R[1] - 2, fin); if (tier >= 5) px(R[0], R[1] - 3, GLINT); }
        if (tier >= 4) { line(c3, c2, GOLD2); line(c2, c1, '#a07828'); }
      }
      info.roofs.push({ r0, r1, z: zb + ht });
      return [R0, R1, r0, r1];
    }
    const wp = (b, side, u, z) => (side === 'L' ? P(b.x + u, b.y + b.h, z) : P(b.x + b.w, b.y + b.h - u, z));
    function quad(b, side, u0, u1, z0, z1, mat, light) {
      const l = light === undefined ? (side === 'L' ? 1 : 0.7) : light;
      fill([wp(b, side, u0, z0), wp(b, side, u1, z0), wp(b, side, u1, z1), wp(b, side, u0, z1)], mat, l, side === 'L' ? 0.5 : -0.5);
    }
    function door(b, side, u, wd, ht, z0) {
      z0 = z0 || 0;
      if (tier >= 4) quad(b, side, u - wd / 2 - 0.07, u + wd / 2 + 0.07, z0, z0 + ht + 1, GOLD2); // marco dorado
      quad(b, side, u - wd / 2, u + wd / 2, z0, z0 + ht, '#2b1a0e');
      quad(b, side, u - wd / 2 + 0.07, u + wd / 2 - 0.07, z0, z0 + ht - 1, 'darkwood', side === 'L' ? 0.85 : 0.6);
    }
    // Ventanas: desde el nivel 7 algunas tienen luz adentro y desde el 10, todas (más cálidas arriba).
    function win(b, side, u, z, wd, ht) {
      quad(b, side, u - wd / 2, u + wd / 2, z, z + ht, tier >= 4 ? GOLD2 : '#3a2616');
      const lit = tier >= 3 || (tier >= 2 && U.hash(Math.round(u * 10), Math.round(z), side === 'L' ? 1 : 2) > 0.45), izq = (side === 'L') !== !!esp;
      if (!lit) { quad(b, side, u - wd / 2 + 0.06, u + wd / 2 - 0.06, z + 1, z + ht - 1, '#16121a'); return; }
      quad(b, side, u - wd / 2 + 0.06, u + wd / 2 - 0.06, z + 1, z + ht - 1, izq ? '#d8963c' : '#b87a30');
      quad(b, side, u - wd / 2 + 0.06, u + wd / 2 - 0.06, z + Math.ceil(ht / 2), z + ht - 1, izq ? '#f6d070' : '#dcae54');
    }
    function timber(b, side, z0, z1, n) {
      const len = side === 'L' ? b.w : b.h, c = '#4a2f1c';
      line(wp(b, side, 0, z1), wp(b, side, len, z1), c);
      line(wp(b, side, 0, z0), wp(b, side, len, z0), c);
      for (let i = 0; i <= n; i++) { const u = (len * i) / n; line(wp(b, side, u, z0), wp(b, side, u, z1), c); }
      for (let i = 0; i < n; i += 2) {
        const u0 = (len * i) / n, u1 = (len * (i + 1)) / n;
        line(wp(b, side, u0, z0), wp(b, side, u1, z1), c);
      }
    }
    // Banderas que crecen con el nivel: bandera sola, + banderín (4), cola larga y remate (7), pendón con cola de
    // golondrina (10), pendón con banda e insignia de oro (13) y pendón largo (16).
    function flag(x, y, z, col, ht) {
      ht = ht || 12;
      info.flags++;
      const p = P(x, y, z), md = rgb(col), lt = rgb(sc(col, 1.3)), dk = rgb(sc(col, 0.65));
      const top = p[1] - ht - (tier >= 3 ? 3 : tier >= 2 ? 2 : 0);
      line(p, [p[0], top], '#3a2a1a');
      if (tier >= 2) { ctx.fillStyle = tier >= 4 ? GOLD : '#8a7a68'; ctx.fillRect(p[0] - 1, top - 1, 3, 1); ctx.fillRect(p[0], top - 2, 1, 1); }
      animUsa = true;
      const fase = (animF / animN) * Math.PI * 2 + (x * 3 + y * 5); // pk-100: flamea (cada bandera a su compás)
      if (tier >= 3) { // pendón colgado de un travesaño: se mece, más abajo que arriba
        const fw = tier >= 4 ? 7 : 6, fh = tier >= 5 ? 15 : 11, x0 = p[0] + 1, y0 = top + 1;
        ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x0 - 1, y0, fw + 2, 1); // travesaño
        for (let j = 1; j < fh; j++) {
          const o = Math.round(Math.sin(fase - j * 0.55) * 1.25 * (j / fh)), yy = y0 + j, cola = j >= fh - 2, oro = tier >= 4 && j === 3;
          for (let i = 0; i < fw; i++) {
            if (cola && Math.abs(i - (fw - 1) / 2) < 1.2) continue; // cola de golondrina
            const cruz = tier >= 4 && ((i === fw >> 1 && j >= 5 && j < 8) || (j === 6 && Math.abs(i - (fw >> 1)) <= 1)), onda = Math.sin(fase - j * 0.55 + 1.2);
            ctx.fillStyle = tier >= 6 && i === fw >> 1 && j === 6 ? GLINT : oro || cruz ? GOLD : i === 0 ? lt : i === fw - 1 ? dk : onda > 0.75 && j > 4 ? rgb(sc(col, 1.14)) : onda < -0.75 && j > 4 ? rgb(sc(col, 0.85)) : md;
            ctx.fillRect(x0 + i + o, yy, 1, 1);
          }
        }
        return;
      }
      const largo = tier >= 2 ? 10 : 7, onda = i => Math.round(Math.sin(fase - i * 0.8) * Math.min(1, i / 3) * 1.1);
      for (let i = 0; i < largo; i++) {
        const o = onda(i), h = i < 7 ? 4 : i < 9 ? 2 : 1, y0 = top + o + (i < 7 ? 0 : i < 9 ? 1 : 2), xx = p[0] + 1 + i;
        ctx.fillStyle = i > 0 && onda(i) > onda(i - 1) ? dk : md; ctx.fillRect(xx, y0, 1, h);
        if (i < 7) { ctx.fillStyle = lt; ctx.fillRect(xx, y0, 1, 1); ctx.fillStyle = dk; ctx.fillRect(xx, y0 + 3, 1, 1); }
      }
      if (tier >= 1) { ctx.fillStyle = tier >= 2 ? lt : md; for (let i = 0; i < 5; i++) ctx.fillRect(p[0] + 1 + i, top + 5 + onda(i), 1, Math.max(1, 3 - Math.floor(i * 0.6))); }
    }
    function post(x, y, ht) { box(x, y, 0.14, 0.14, 0, ht, 'darkwood'); }
    // pk-50: pega un dibujo hecho aparte (estatuas, el dragón) con su punto de apoyo en P(x, y, z)
    function img(c, ax, ay, x, y, z) { const q = P(x, y, z); ctx.drawImage(c, Math.round(q[0] - ax), Math.round(q[1] - ay)); }
    return { ctx, P, P0, esp: !!esp, fill, px, line, box, roof, quad, door, win, timber, flag, post, wp, info, tier, img,
      get f() { animUsa = true; return animF; }, get gira() { animUsa = true; return animF / animN; }, get on() { animUsa = true; return animOn; } };
  }

  // Adornos genéricos según el tramo de nivel: banderín en la cumbrera (si el edificio no tiene bandera) y, en las
  // dos esquinas laterales, faroles (nivel 7), estatuas de piedra (10) y de oro (13), con halo desde el 20.
  function adorn(p, w, h, col, tier) {
    const { info } = p;
    if (!info.flags && tier >= 1 && info.roofs.length) {
      const r = info.roofs.reduce((a, b) => (b.z > a.z ? b : a));
      const room = p.P(r.r1[0], r.r1[1], r.z)[1] - (tier >= 3 ? 3 : tier >= 2 ? 2 : 0) - 3; // que no se salga del lienzo
      const ht = Math.min(6 + tier, room);
      if (ht >= 4) p.flag(r.r1[0], r.r1[1], r.z, col, ht);
    }
    if (w < 2 || h < 2 || tier < 2) return;
    for (const [x, y] of [[0.04, h - 0.3], [w - 0.3, 0.04]]) {
      if (tier === 2) {
        p.box(x + 0.08, y + 0.08, 0.09, 0.09, 0, 9, 'darkwood');
        const t = p.P(x + 0.12, y + 0.12, 11);
        p.ctx.fillStyle = '#3a2a1a'; p.ctx.fillRect(t[0] - 1, t[1] - 1, 3, 3);
        p.px(t[0], t[1], '#ffd070');
        continue;
      }
      const m = tier >= 4 ? 'gilt' : 'marbleS';
      p.box(x, y, 0.24, 0.24, 0, 4, 'stone', 'stone', 'paving');      // pedestal
      p.box(x + 0.07, y + 0.07, 0.11, 0.11, 4, 10, m, m, m);           // figura
      const hd = p.P(x + 0.12, y + 0.12, 12);
      p.ctx.fillStyle = rgb(sc(MAT[m], 1.08)); p.ctx.fillRect(hd[0] - 1, hd[1] - 1, 2, 2); // cabeza
      if (tier >= 6) { p.px(hd[0], hd[1] - 3, GLINT); p.px(hd[0] - 2, hd[1] - 2, GLINT); p.px(hd[0] + 2, hd[1] - 2, GLINT); }
    }
  }

  function logsPile(p, x, y, rows) {
    for (let r = 0; r < rows.length; r++)
      for (let i = 0; i < rows[r]; i++) p.box(x, y + i * 0.32 + r * 0.16, 1.05, 0.3, r * 4, r * 4 + 4, 'bark', 'logend', 'bark');
  }
  function rockPile(p, x, y, mats) {
    const pos = [[0, 0, 0.45, 5], [0.42, 0.1, 0.4, 4], [0.1, 0.42, 0.42, 4], [0.5, 0.5, 0.35, 3], [0.2, 0.15, 0.3, 8]];
    pos.forEach((q, i) => p.box(x + q[0], y + q[1], q[2], q[2], i === 4 ? 5 : 0, i === 4 ? 9 : q[3], mats[i % mats.length], null, mats[i % mats.length]));
  }

  // pk-89: piezas redondas y dibujos sueltos para los edificios rehechos y los aspectos del Pase.
  // Un cilindro de radio r casillas en (x, y), de z0 a z1: columna por columna, con luz desde la izquierda; bandas
  // oscuras en las alturas de `bandas`. tapa: 'plana', 'cono' (alto h), 'cupula' (alto h) o nada.
  const colorDe = m => (Array.isArray(m) ? m : MAT[m] || [200, 0, 200]);
  function cilindro(p, x, y, r, z0, z1, mat, o) {
    o = o || {};
    const c = colorDe(mat), c0 = p.P(x, y, z0), c1 = p.P(x, y, z1), rx = 22.6 * r, ry = 11.3 * r, ctx = p.ctx, n = Math.floor(rx);
    for (let i = -n; i <= n; i++) {
      const t = i / rx, e = ry * Math.sqrt(Math.max(0, 1 - t * t)), luz = 1.08 - 0.42 * ((t + 1) / 2) + (Math.abs(t + 0.45) < 0.12 ? 0.1 : 0);
      ctx.fillStyle = rgb(sc(c, luz));
      ctx.fillRect(c0[0] + i, Math.round(c1[1] + e), 1, Math.max(1, Math.round(c0[1] - c1[1])));
      for (const zb of o.bandas || []) { const q = p.P(x, y, zb); ctx.fillStyle = rgb(sc(c, luz * 0.62)); ctx.fillRect(c0[0] + i, Math.round(q[1] + e), 1, 1); }
      if (o.costillas && i % o.costillas === 0) { ctx.fillStyle = rgb(sc(c, luz * 0.75)); ctx.fillRect(c0[0] + i, Math.round(c1[1] + e), 1, Math.max(1, Math.round(c0[1] - c1[1]))); }
    }
    const tapa = o.tapa || 'plana', tc = colorDe(o.tapaMat || mat), h = o.h || rx * 0.8;
    if (tapa === 'plana') { for (let i = -n; i <= n; i++) { const t = i / rx, e = ry * Math.sqrt(Math.max(0, 1 - t * t)); ctx.fillStyle = rgb(sc(tc, 1.16 - 0.1 * t)); ctx.fillRect(c1[0] + i, Math.round(c1[1] - e), 1, Math.max(1, Math.round(c1[1] + e) - Math.round(c1[1] - e))); } }
    else if (tapa !== 'nada') for (let i = -n; i <= n; i++) { // 'nada': un zuncho, solo la cara de adelante
      const t = i / rx, e = ry * Math.sqrt(Math.max(0, 1 - t * t)), arriba = tapa === 'cono' ? c1[1] - h * (1 - Math.abs(t)) : c1[1] - h * Math.sqrt(Math.max(0, 1 - t * t));
      ctx.fillStyle = rgb(sc(tc, 1.12 - 0.42 * ((t + 1) / 2) + (tapa === 'cupula' && Math.abs(t + 0.35) < 0.1 ? 0.14 : 0)));
      ctx.fillRect(c1[0] + i, Math.round(arriba), 1, Math.max(1, Math.round(c1[1] + e - arriba)));
      if (o.gajos && i % o.gajos === 0) { ctx.fillStyle = rgb(sc(tc, 0.7)); ctx.fillRect(c1[0] + i, Math.round(arriba), 1, Math.max(1, Math.round(c1[1] + e - arriba))); }
    }
    return { cima: tapa === 'plana' ? c1 : [c1[0], c1[1] - h] };
  }
  // Un dibujo de píxeles (filas de letras, la paleta las traduce; '.' es vacío) apoyado con el centro de abajo en
  // P(x, y, z). volteo: espejado. Se usa para animales, figuras y adornos chicos que con cajas no se entienden.
  function sello(p, filas, pal, x, y, z, volteo) {
    const q = p.P(x, y, z), w = filas[0].length, h = filas.length, ctx = p.ctx;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = filas[j][volteo ? w - 1 - i : i], c = pal[k];
      if (!c) continue;
      ctx.fillStyle = c; ctx.fillRect(Math.round(q[0] - w / 2 + i), Math.round(q[1] - h + j), 1, 1);
    }
  }
  // Una cara vertical cualquiera (polígono en el plano y = cte o x = cte), dada en coordenadas de casilla
  const cara = (p, pts, mat, luz) => p.fill(pts.map(a => p.P(a[0], a[1], a[2])), mat, luz === undefined ? 1 : luz, 0, p.esp ? haciaDonde(pts) : undefined);
  // pk-91: hacia dónde mira una cara dada en casillas (para la luz del espejo): un techo, hacia arriba; una pared, al frente
  function haciaDonde(pts) {
    const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) / 16], v = [c[0] - a[0], c[1] - a[1], (c[2] - a[2]) / 16];
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2];
    const nz = u[0] * v[1] - u[1] * v[0], s = Math.abs(nz) > 1e-6 && Math.abs(nz) > 0.2 * Math.hypot(nx, ny) ? Math.sign(nz) : Math.sign(nx + ny) || 1;
    nx *= s; ny *= s;
    if (Math.abs(nx) < 1e-6 && Math.abs(ny) < 1e-6) return null;
    return Math.abs(nx) > Math.abs(ny) ? (nx > 0 ? 'x' : '-x') : ny > 0 ? 'y' : '-y';
  }
  // Techo a dos aguas con la cumbrera a lo largo de y y el hastial (triángulo de pared) mirando al frente (lado L).
  // Las aguas: la de la derecha se ve entera, la de la izquierda asoma. alero: cuánto sobresale. Devuelve la cumbrera.
  function dosAguas(p, b, zb, ht, techo, pared, o) {
    o = o || {};
    const al = o.alero === undefined ? 0.12 : o.alero, x0 = b.x - al, x1 = b.x + b.w + al, y0 = b.y - al, y1 = b.y + b.h + al, cx = b.x + b.w / 2;
    if (o.quiebre) { // a la holandesa (granero): dos pendientes por lado
      const kx0 = b.x + b.w * 0.14, kx1 = b.x + b.w * 0.86, kz = zb + ht * 0.55;
      cara(p, [[x0, y0, zb - 1], [kx0, y0, kz], [kx0, y1, kz], [x0, y1, zb - 1]], techo, 0.9);
      cara(p, [[kx0, y0, kz], [cx, y0, zb + ht], [cx, y1, zb + ht], [kx0, y1, kz]], techo, 1.08);
      cara(p, [[cx, y0, zb + ht], [kx1, y0, kz], [kx1, y1, kz], [cx, y1, zb + ht]], techo, 0.86);
      cara(p, [[kx1, y0, kz], [x1, y0, zb - 1], [x1, y1, zb - 1], [kx1, y1, kz]], techo, 0.7);
      cara(p, [[b.x, b.y + b.h, zb], [kx0 + al * 0.5, b.y + b.h, kz], [cx, b.y + b.h, zb + ht - 1], [kx1 - al * 0.5, b.y + b.h, kz], [b.x + b.w, b.y + b.h, zb]], pared, 1);
      p.line(p.P(x0, y1, zb - 1), p.P(kx0, y1, kz), '#2a1a10'); p.line(p.P(kx0, y1, kz), p.P(cx, y1, zb + ht), '#2a1a10');
      p.line(p.P(cx, y1, zb + ht), p.P(kx1, y1, kz), '#2a1a10'); p.line(p.P(kx1, y1, kz), p.P(x1, y1, zb - 1), '#2a1a10');
      p.info.roofs.push({ r0: [cx, y0], r1: [cx, y1], z: zb + ht });
      return { r0: [cx, y0], r1: [cx, y1], z: zb + ht };
    }
    cara(p, [[x0, y0, zb - 1], [cx, y0, zb + ht], [cx, y1, zb + ht], [x0, y1, zb - 1]], techo, 1.02);
    cara(p, [[cx, y0, zb + ht], [x1, y0, zb - 1], [x1, y1, zb - 1], [cx, y1, zb + ht]], techo, 0.74);
    cara(p, [[b.x, b.y + b.h, zb], [cx, b.y + b.h, zb + ht - 1], [b.x + b.w, b.y + b.h, zb]], pared, 1);
    p.line(p.P(x0, y1, zb - 1), p.P(cx, y1, zb + ht), '#2a1a10'); p.line(p.P(cx, y1, zb + ht), p.P(x1, y1, zb - 1), '#2a1a10');
    p.line(p.P(cx, y0, zb + ht), p.P(cx, y1, zb + ht), 'rgba(255,240,210,0.35)');
    p.info.roofs.push({ r0: [cx, y0], r1: [cx, y1], z: zb + ht });
    return { r0: [cx, y0], r1: [cx, y1], z: zb + ht };
  }
  // Rueda vertical en el plano x = cte (mira a la derecha): llanta, rayos y cubo.
  function ruedaR(p, x, cy, cz, R, col, rayos, paletas, gira) { // gira: 0..1, cuánto avanzó hacia el rayo siguiente
    const g0 = ((gira || 0) / (rayos || 8)) * Math.PI * 2, ctx = p.ctx, pt = (u, v) => p.P(x, cy + u, cz + v);
    for (let a = 0; a < 64; a++) { const t = (a / 64) * Math.PI * 2, q = pt(Math.cos(t) * R / 16, Math.sin(t) * R); ctx.fillStyle = col; ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 2); }
    for (let k = 0; k < (rayos || 8); k++) { const t = g0 + (k / (rayos || 8)) * Math.PI * 2; p.line(pt(0, 0), pt(Math.cos(t) * R / 16, Math.sin(t) * R), col); if (paletas) { const q = pt(Math.cos(t) * R / 16, Math.sin(t) * R); ctx.fillStyle = '#5a3a20'; ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 3, 3); } }
    const h = pt(0, 0); ctx.fillStyle = '#2a2a30'; ctx.fillRect(Math.round(h[0]) - 1, Math.round(h[1]) - 1, 3, 3);
  }
  // Un engranaje de frente en la pared L (plano y = cte)
  function engranajeL(p, cx, y, cz, R, col, gira) { // gira: 0..1 = un cuarto de vuelta
    const ctx = p.ctx, g0 = (gira || 0) * Math.PI / 2;
    for (let a = 0; a < 80; a++) { const t = g0 + (a / 80) * Math.PI * 2, d = R + (Math.floor(a / 5) % 2 ? 1.6 : 0), q = p.P(cx + Math.cos(t) * d / 22, y, cz + Math.sin(t) * d); ctx.fillStyle = col; ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); }
    for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2, q = p.P(cx + Math.cos(t) * (R * 0.45) / 22, y, cz + Math.sin(t) * R * 0.45); ctx.fillStyle = col; ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); }
    for (let k = 0; k < 4; k++) { const t = g0 + (k / 4) * Math.PI * 2 + 0.4; p.line(p.P(cx + Math.cos(t) * R * 0.45 / 22, y, cz + Math.sin(t) * R * 0.45), p.P(cx + Math.cos(t) * R / 22, y, cz + Math.sin(t) * R), col); }
  }
  // Animales y figuras en píxeles (mirando a la izquierda; volteo los da vuelta)
  const BUEY = ['H...H...........', 'HwBwH...........', '.BBBB.lllllll...', 'EBBBBBBBBBBBBBl.', 'MBBBBBBBBBBBBBBt', 'MbBBBBBBBBBBBBBt', '.bbBBBBBBBBBBBb.', '...bBBbbbbbBBb..', '...LL.L....L.LL.', '...LL.L....L.LL.', '...kk.k....k.kk.'];
  const PAL_BUEY = { H: '#e8dcc0', w: '#5a3c24', B: '#8a5c38', b: '#6a4428', l: '#a8784c', E: '#1a1410', M: '#c49a78', t: '#4a3020', L: '#6a4428', k: '#2a2018' };
  const MULA = ['.E.E..........', '.BEB..........', '.BBB..........', 'BBMBB.........', 'BBBBBlllllll..', '.bBBBBBBBBBBt.', '..BBBBBBBBBBt.', '..bBBbbbbBBb..', '..LL.L...L.L..', '..LL.L...L.L..', '..kk.k...k.k..'];
  const PAL_MULA = { E: '#5a5048', B: '#8a8078', b: '#6a6058', l: '#a29890', M: '#2a2420', t: '#3a3430', L: '#6a6058', k: '#2a2420' };
  // pk-90: piezas para dibujos sueltos (decoraciones, adornos de la Calzada, aspectos del Pase)
  const rect = (p, x, y, w, h, c) => { p.ctx.fillStyle = c; p.ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const suelo = (p, x0, y0, x1, y1, mat, z) => p.fill([p.P(x0, y0, z || 0), p.P(x1, y0, z || 0), p.P(x1, y1, z || 0), p.P(x0, y1, z || 0)], mat, 1, 0);
  // puntitos sueltos sobre el suelo (pasto, hojas, confeti, arena)
  function motas(p, x0, y0, x1, y1, n, cols, seed, z) {
    for (let i = 0; i < n; i++) {
      const q = p.P(x0 + U.hash(i, 1, seed) * (x1 - x0), y0 + U.hash(i, 2, seed) * (y1 - y0), z || 0);
      p.px(q[0], q[1], cols[Math.floor(U.hash(i, 3, seed) * cols.length)]);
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
  // ---------- Lo que se mueve (pk-100) ----------
  // Llama: apoyada en (x, y) de la pantalla, de alto h y medio ancho w. Cambia de forma con el cuadro.
  const LLAMA = ['#fff6c0', '#ffd848', '#f8902c', '#dc4a1c'];
  function llama(p, x, y, w, h, k) {
    const f = p.gira * Math.PI * 2;
    k = k || 0;
    for (let j = 0; j < h; j++) {
      const t = j / h, o = Math.sin(f * 2 - j * 0.75 + k) * 1.3 * t, ww = w * (1 - t) * (0.82 + 0.24 * Math.sin(f + j * 1.1 + k * 2)) + (j < 2 ? -0.4 : 0.35);
      for (let i = -Math.ceil(ww); i <= Math.ceil(ww); i++) {
        const d = Math.abs(i) / (ww + 0.01);
        if (d > 1) continue;
        p.px(x + i + o, y - j, LLAMA[Math.min(3, Math.floor(d * 1.7 + t * 2.1))]);
      }
    }
    for (let i = 0; i < 2; i++) { const q = (p.gira + i * 0.5 + k * 0.13) % 1; p.px(x + Math.sin(k + i * 4 + q * 5) * w * 0.9, y - h * 0.8 - q * h * 0.7, q < 0.6 ? '#ffc24a' : '#e8661c'); } // chispas
  }
  // Boca de horno en una pared: brasas que laten y lenguas de fuego; apagada si el taller no trabaja.
  function horno(p, b, side, u0, u1, z0, z1) {
    const on = p.on, f = p.gira * Math.PI * 2, n = Math.round((u1 - u0) * 16);
    p.quad(b, side, u0 - 0.1, u1 + 0.1, z0 - 1, z1 + 1, '#2a1208');
    p.quad(b, side, u0, u1, z0, z1, on ? '#9a2c0c' : '#1c1210');
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n, a = p.wp(b, side, u, z0);
      if (!on) { p.px(a[0], a[1] - 1, i % 3 ? '#3a2a26' : '#5a2a1a'); continue; }
      const alt = (z1 - z0) * (0.5 + 0.3 * Math.sin(f + i * 1.7) + 0.2 * Math.sin(f * 2 + i * 0.9)) * (1 - 0.5 * Math.pow(Math.abs(i / n - 0.5) * 2, 2));
      for (let j = 1; j < alt; j++) p.px(a[0], a[1] - j, j < alt * 0.35 ? '#fff0a0' : j < alt * 0.65 ? '#ffc040' : '#f07a20');
    }
  }
  // Agua en el piso (elipse): fondo, ondas que se abren desde el centro y brillos
  function aguaRedonda(p, x, y, r, z, o) {
    o = o || {};
    const c = p.P(x, y, z), rx = 22.6 * r, ry = 11.3 * r, col = o.col || [62, 132, 184];
    for (let j = -Math.floor(ry); j <= ry; j++) for (let i = -Math.floor(rx); i <= rx; i++) {
      const d = Math.hypot(i / rx, j / ry);
      if (d > 1) continue;
      const w = Math.sin(d * (o.ondas || 9) - p.gira * Math.PI * 2);
      p.px(c[0] + i, c[1] + j, rgb(sc(col, 0.86 + 0.24 * (1 - d) + (w > 0.8 && d > 0.2 ? 0.24 : 0) - (d > 0.88 ? 0.2 : 0))));
    }
    return c;
  }
  // Chorros que salen de (x, y) y caen en arco hasta r píxeles, `caida` más abajo
  function chorros(p, x, y, n, r, sube, caida) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.35;
      for (let i = 0; i < 5; i++) {
        const t = (i + p.gira) / 5, d = t * r, h = 4 * sube * t * (1 - t) - caida * t * t;
        p.px(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.5 - h, t < 0.35 ? '#f4fcff' : t < 0.75 ? '#c0e6ff' : '#8cc8f0');
        if (i % 2 === 0) p.px(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.5 - h + 1, '#8cc8f0');
      }
    }
  }
  const brilla = (p, x, y, k, c) => { const t = Math.sin((p.gira + k) * Math.PI * 2); if (t > 0.2) p.px(x, y, c || '#ffffff'); if (t > 0.85) { p.px(x - 1, y, c || '#ffffff'); p.px(x + 1, y, c || '#ffffff'); p.px(x, y - 1, c || '#ffffff'); p.px(x, y + 1, c || '#ffffff'); } };

  // pk-89: los aspectos del Pase con dibujo propio. sprites-temas.js llena S.ASPDRAW['tema:edificio' | 'tema:deco'] con
  // funciones (p, col, meta, tier, lvl) como las de BDRAW y S.ASPTOP con el alto extra del lienzo; S.pintar le presta las
  // herramientas de este archivo.
  S.ASPDRAW = {}; S.ASPTOP = {};
  S.pintar = { MAT, sc, mix, rgb, GOLD, GOLD2, GLINT, logsPile, rockPile, cilindro, sello, cara, dosAguas, ruedaR, engranajeL, BUEY, PAL_BUEY, MULA, PAL_MULA, colorDe, rect, suelo, motas, copa, tronco, bola, painter, llama, horno, aguaRedonda, chorros, brilla };
  // Dibujos de cada edificio (origen en la esquina trasera de la planta).
  const BDRAW = {
    // pk-89 (dueño: «estructuras que no se ven como el nombre indica»): granero de verdad, rojo y con techo a la
    // holandesa, puerta del pajar con heno, silo de piedra con cúpula, sacos y gavillas.
    granary(p, col, m, tier) {
      p.box(0.08, 0.08, 1.84, 1.84, 0, 2, 'stone', 'stone', 'paving');
      const ROJO = tier >= 3 ? [176, 64, 44] : [150, 58, 40], b = { x: 0.16, y: 0.55, w: 1.14, h: 1.3 };
      cilindro(p, 1.58, 0.5, 0.3, 2, 30, tier >= 4 ? 'marbleS' : 'stone', { bandas: [9, 17, 25], tapa: 'cupula', tapaMat: tier >= 4 ? 'gilt' : 'slate', h: 9, gajos: 3 });
      const cs = p.P(1.58, 0.5, 30); p.px(cs[0], cs[1] - 10, '#2a2a30'); p.px(cs[0], cs[1] - 11, tier >= 4 ? GOLD : '#6a6a72');
      p.box(b.x, b.y, b.w, b.h, 2, 17, ROJO, sc(ROJO, 0.95), ROJO);
      for (let u = 0.12; u < b.w; u += 0.16) p.line(p.wp(b, 'L', u, 2), p.wp(b, 'L', u, 17), rgb(sc(ROJO, 0.72)));
      for (let u = 0.12; u < b.h; u += 0.16) p.line(p.wp(b, 'R', u, 2), p.wp(b, 'R', u, 17), rgb(sc(ROJO, 0.6)));
      // portón con la cruz blanca y la puerta del pajar con heno asomando
      p.quad(b, 'L', 0.3, 0.84, 2, 12, '#4a2416'); p.quad(b, 'L', 0.34, 0.8, 2, 11, ROJO, 0.92);
      p.line(p.wp(b, 'L', 0.34, 2), p.wp(b, 'L', 0.8, 11), '#f2ead8'); p.line(p.wp(b, 'L', 0.8, 2), p.wp(b, 'L', 0.34, 11), '#f2ead8');
      p.line(p.wp(b, 'L', 0.3, 12), p.wp(b, 'L', 0.84, 12), '#f2ead8'); p.line(p.wp(b, 'L', 0.57, 2), p.wp(b, 'L', 0.57, 12), '#f2ead8');
      dosAguas(p, b, 17, 15, tier >= 3 ? 'slate' : 'tile', ROJO, { quiebre: true, alero: 0.06 });
      p.quad(b, 'L', 0.44, 0.7, 20, 26, '#2a160c');
      const hz = p.wp(b, 'L', 0.57, 20); for (let i = -3; i <= 3; i++) p.px(hz[0] + i, hz[1] + (i % 2 ? 1 : 0), i % 2 ? '#d8b860' : '#f0d27a');
      p.line(p.wp(b, 'L', 0.57, 31), p.wp(b, 'L', 0.57, 28), '#3a2a1a'); p.px(hz[0], hz[1] - 9, '#9a9aa2');
      // sacos y gavillas al frente
      for (const [x, y, z] of [[1.42, 1.25, 0], [1.66, 1.3, 0], [1.54, 1.38, 3]]) p.box(x, y, 0.22, 0.2, 2 + z, 6 + z, [214, 196, 150], [184, 166, 124], [232, 216, 172]);
      for (const [x, y] of [[1.5, 1.72], [1.75, 1.6]]) { const g = p.P(x, y, 2); for (let k = 0; k < 7; k++) p.line([g[0] - 2 + (k % 5), g[1]], [g[0] - 1 + (k % 3), g[1] - 7], k % 2 ? '#d8b04c' : '#f0cc6a'); p.px(g[0], g[1] - 4, '#8a6a30'); }
    },
    // pk-89: patio de cantero. Cobertizo de una sola agua al fondo con sillares terminados, una grúa de pluma que
    // levanta un bloque, el bloque en bruto y el banco con el que se escuadra.
    masonry(p, col, m, tier) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'paving', 0.9, 0);
      for (let i = 0; i < 26; i++) { const q = p.P(0.2 + U.hash(i, 1, 8) * 1.6, 0.9 + U.hash(i, 2, 8) * 1.0, 0); p.px(q[0], q[1], i % 2 ? '#d8d0c0' : '#a8a090'); }
      const SIL = tier >= 4 ? [232, 228, 218] : [204, 194, 172], sil = (x, y, w, h, z0, z1) => { p.box(x, y, w, h, z0, z1, SIL, sc(SIL, 0.78), sc(SIL, 1.1)); p.line(p.P(x, y + h, z1), p.P(x + w, y + h, z1), '#6a6050'); p.line(p.P(x + w, y + h, z0), p.P(x + w, y + h, z1), '#6a6050'); };
      // cobertizo de una sola agua al fondo, y delante los sillares terminados en escalera
      for (const x of [0.12, 0.98, 1.84]) { p.post(x, 0.06, 17); p.post(x, 0.5, 12); }
      cara(p, [[0.04, 0.0, 18], [2.0, 0.0, 18], [2.0, 0.58, 12], [0.04, 0.58, 12]], 'plank', 0.95);
      p.line(p.P(0.04, 0.58, 12), p.P(2.0, 0.58, 12), '#3a2414'); p.line(p.P(2.0, 0.0, 18), p.P(2.0, 0.58, 12), '#3a2414');
      for (const [x, y, z] of [[0.15, 0.68, 0], [0.55, 0.68, 0], [0.95, 0.68, 0], [0.35, 0.72, 5], [0.75, 0.72, 5], [0.55, 0.76, 10]]) sil(x, y, 0.38, 0.4, z, z + 5);
      // grúa de pluma: mástil, torno, pluma doble, vientos y el sillar colgando
      p.box(1.5, 1.05, 0.4, 0.4, 0, 3, 'stone', 'stone', 'paving');
      p.box(1.64, 1.18, 0.13, 0.13, 3, 34, 'darkwood');
      p.box(1.48, 1.5, 0.3, 0.16, 3, 7, 'darkwood', 'darkwood', 'plank'); const cr = p.P(1.78, 1.58, 6); p.px(cr[0] + 1, cr[1] - 1, '#8a8a92'); p.px(cr[0] + 2, cr[1] - 2, '#8a8a92');
      const top = p.P(1.7, 1.25, 34), pun = p.P(0.75, 1.6, 29);
      p.line(top, pun, '#5a3c22'); p.line([top[0], top[1] + 1], [pun[0], pun[1] + 1], '#3a2414'); p.line(p.P(1.7, 1.25, 22), [pun[0] + 3, pun[1] + 2], '#5a3c22');
      p.line(top, p.P(1.97, 0.3, 3), '#8a7a60'); p.line(top, p.P(1.97, 1.97, 3), '#8a7a60');
      const blq = p.P(0.75, 1.6, 15); p.line([pun[0], pun[1] + 2], [blq[0], blq[1] - 3], '#d8c8a0'); p.line([blq[0] - 3, blq[1] - 1], [blq[0], blq[1] - 4], '#d8c8a0'); p.line([blq[0] + 3, blq[1] - 1], [blq[0], blq[1] - 4], '#d8c8a0');
      sil(0.6, 1.46, 0.32, 0.28, 9, 15);
      // bloque en bruto, banco con un sillar a medio tallar, mazo y cincel
      p.box(0.12, 1.5, 0.4, 0.4, 0, 6, 'rock', 'rock', 'rock'); p.box(0.18, 1.56, 0.26, 0.24, 6, 9, 'rock', 'rock', 'rock');
      const h = p.P(0.3, 1.7, 9); p.px(h[0], h[1] - 1, '#3a2a1a'); p.px(h[0] + 1, h[1] - 2, '#3a2a1a'); p.px(h[0] + 2, h[1] - 3, '#8a8a92'); p.px(h[0] + 3, h[1] - 3, '#8a8a92');
    },
    // pk-89: aserradero de rueda. Galpón abierto con la sierra de bastidor y un tronco en el carro pasando por ella,
    // la rueda que la mueve sobre su canal de agua, troncos esperando atrás, tablones apilados con separadores y el
    // montón de aserrín.
    sawmill(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 1, 'soil', 'soil', 'soil');
      p.box(2.05, 0.2, 0.55, 2.4, 0, 1, '#3a6a90', '#2a5878', '#4a86b0'); // canal
      for (let i = 0; i < 8; i++) { const q = p.P(2.15 + (i % 3) * 0.15, 0.3 + ((i + p.gira) % 8) * 0.28, 1); p.px(q[0], q[1], '#a8d4f0'); }
      logsPile(p, 0.05, 0.05, [3, 2]);
      const b = { x: 0.2, y: 0.72, w: 1.7, h: 1.9 };
      p.box(b.x, b.y, b.w, 0.12, 1, 14, 'plank'); // pared del fondo
      p.box(b.x, b.y, 0.1, b.h, 1, 14, 'plank');
      // el carro con el tronco y la sierra de bastidor
      p.box(0.85, 0.95, 0.42, 1.65, 1, 3, 'darkwood', 'darkwood', 'darkwood');
      p.box(0.9, 0.95, 0.32, 1.55, 3, 7, 'bark', 'bark', 'bark');
      p.box(0.9, 2.5, 0.32, 0.06, 3, 7, 'logend', 'logend', 'logend');
      p.box(0.8, 1.6, 0.08, 0.08, 1, 17, 'darkwood'); p.box(1.3, 1.6, 0.08, 0.08, 1, 17, 'darkwood');
      const sz = p.on ? 1.8 * Math.sin(p.gira * Math.PI * 2) : 0; // pk-100: el bastidor sube y baja
      p.line(p.P(0.84, 1.64, 14 + sz), p.P(1.34, 1.64, 14 + sz), '#3a2414'); p.line(p.P(0.84, 1.64, 10 + sz), p.P(1.34, 1.64, 10 + sz), '#3a2414');
      p.line(p.P(1.06, 1.64, 5 + sz), p.P(1.06, 1.64, 14 + sz), '#d8dce6'); p.line(p.P(1.08, 1.64, 5 + sz), p.P(1.08, 1.64, 14 + sz), '#9aa0aa');
      for (const [x, y] of [[b.x + b.w - 0.08, b.y + b.h - 0.08], [b.x + 0.02, b.y + b.h - 0.08], [b.x + b.w - 0.08, b.y + 0.02]]) p.post(x, y, 15);
      dosAguas(p, b, 15, 11, tier >= 3 ? 'slate' : 'thatch', 'plank', { alero: 0.1 });
      // la rueda de paletas sobre el canal y su eje
      p.box(1.9, 1.35, 0.4, 0.08, 9, 11, 'darkwood', 'darkwood', 'darkwood');
      const gr = p.on ? p.gira : 0; ruedaR(p, 2.3, 1.39, 11, 12, '#4a2e18', 8, true, gr); ruedaR(p, 2.32, 1.39, 11, 11, '#8a6438', 8, false, gr);
      // tablones apilados con separadores
      for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) p.box(2.15 + 0, 2.2 + i * 0.22 - 0.02 * r, 0.75, 0.2, 1 + r * 3, 3 + r * 3, 'plank', 'logend', [206, 168, 116]);
      // aserrín
      const a = p.P(0.5, 2.7, 0); for (let i = -5; i <= 5; i++) for (let j = 0; j < 4 - Math.abs(i) * 0.6; j++) p.px(a[0] + i, a[1] - j, U.hash(i, j, 3) > 0.5 ? '#e0c890' : '#c8ac70');
    },
    // pk-89: la casa del Maestro de Obras con su obra al lado: un muro de ladrillo a medio subir con andamio y
    // escalera, ladrillos y vigas esperando, una carretilla y el tablero con los planos.
    builder(p, col, m, tier) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.95, 0.5);
      const b = { x: 0.12, y: 0.12, w: 1.0, h: 1.05 };
      p.box(b.x, b.y, b.w, b.h, 0, 11, 'plaster');
      p.timber(b, 'L', 0, 11, 2); p.timber(b, 'R', 0, 11, 2);
      p.door(b, 'L', 0.55, 0.34, 7);
      p.roof(b.x, b.y, b.w, b.h, 11, 9, 'tile', 0.3, 0.18, 'x');
      // letrero con martillo y escuadra
      const s = p.wp(b, 'R', 0.55, 8); p.ctx.fillStyle = '#5a3c22'; p.ctx.fillRect(s[0] - 3, s[1] - 3, 7, 5); p.ctx.fillStyle = '#e8d8b0'; p.ctx.fillRect(s[0] - 2, s[1] - 2, 5, 3);
      p.px(s[0] - 1, s[1] - 2, '#3a3a40'); p.px(s[0], s[1] - 1, '#3a3a40'); p.px(s[0] + 1, s[1], '#7a4a2a'); p.px(s[0] + 2, s[1] - 2, col ? rgb(col) : '#3a60c0');
      // muro de ladrillo a medio hacer, escalonado
      const LAD = [168, 82, 58];
      for (let i = 0; i < 5; i++) { const ht = 16 - i * 2.5; p.box(1.3, 0.15 + i * 0.32, 0.22, 0.32, 0, ht, LAD, sc(LAD, 0.8), [190, 110, 84]); }
      for (let z = 3; z < 16; z += 3) p.line(p.P(1.52, 0.15, z), p.P(1.52, 0.15 + Math.max(0, (16 - z) / 2.5) * 0.32, z), '#e8d8c0');
      // andamio: postes, tablón y escalera
      for (const y of [0.2, 1.0]) { p.post(1.62, y, 18); p.post(1.86, y, 18); }
      p.box(1.58, 0.15, 0.34, 1.1, 11, 12, 'plank', 'plank', 'plank');
      p.line(p.P(1.62, 0.2, 18), p.P(1.62, 1.04, 18), '#4a2f1c');
      for (let z = 1; z < 11; z += 2.5) p.line(p.P(1.92, 1.3, z), p.P(1.92, 1.42, z), '#8a6a40');
      p.line(p.P(1.92, 1.3, 0), p.P(1.92, 1.3, 12), '#6a4a2a'); p.line(p.P(1.92, 1.42, 0), p.P(1.92, 1.42, 12), '#6a4a2a');
      // ladrillos, vigas, carretilla, planos
      for (let r = 0; r < 3; r++) p.box(0.25, 1.45 + r * 0.02, 0.36, 0.3, r * 2.5, r * 2.5 + 2.5, LAD, sc(LAD, 0.8), [190, 110, 84]);
      for (let i = 0; i < 3; i++) p.box(0.72, 1.5 + i * 0.13, 0.75, 0.12, i % 2 ? 2 : 0, i % 2 ? 4 : 2, 'plank', 'logend', 'plank');
      p.box(0.4, 1.82, 0.3, 0.14, 1, 4, '#6a6a72', '#4a4a52', '#7a7a82'); const rw = p.P(0.36, 1.88, 1); p.px(rw[0], rw[1], '#2a2a30'); p.px(rw[0] - 1, rw[1], '#2a2a30');
      p.post(0.08, 1.4, 9); const pl = p.P(0.08, 1.46, 10); p.ctx.fillStyle = '#f2ead8'; p.ctx.fillRect(pl[0] - 4, pl[1] - 4, 8, 6); p.ctx.fillStyle = '#4a6ab0'; p.ctx.fillRect(pl[0] - 3, pl[1] - 2, 6, 1); p.ctx.fillRect(pl[0] - 2, pl[1] - 3, 1, 4); p.ctx.fillRect(pl[0] + 1, pl[1] - 3, 1, 3);
      p.flag(0.62, 0.62, 20, col, 8);
    },
    // pk-89: cuartel con patio de armas. El pabellón largo al fondo (con escudos del reino), y adelante, tras la
    // empalizada, un muñeco de paja, una diana, el armero con lanzas y escudos y la pila de flechas.
    barracks(p, col, m, tier) {
      if (tier >= 3) { // torre de vigía en la esquina de atrás (desde el nivel 10)
        const t = { x: 0.1, y: 0.1, w: 0.7, h: 0.7 };
        p.box(t.x, t.y, t.w, t.h, 0, 34, 'stone');
        p.quad(t, 'L', 0.28, 0.42, 25, 31, '#141018'); p.quad(t, 'R', 0.28, 0.42, 25, 31, '#141018');
        p.box(t.x - 0.04, t.y - 0.04, t.w + 0.08, t.h + 0.08, 34, 36, 'stone', 'stone', 'paving');
        for (const [x, y] of [[0.06, 0.06], [0.4, 0.06], [0.68, 0.06], [0.68, 0.38], [0.68, 0.68], [0.38, 0.68], [0.06, 0.68], [0.06, 0.38]]) p.box(x, y, 0.16, 0.16, 36, 39, 'stone', 'stone', 'stone');
      }
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], 'soil', 0.95, 0.4);
      const b = { x: 0.85, y: 0.15, w: 2.0, h: 1.15 };
      p.box(b.x, b.y, b.w, b.h, 0, 3, 'stone');
      p.box(b.x, b.y, b.w, b.h, 3, 14, 'darkwood');
      p.door(b, 'L', 1.0, 0.45, 9, 0);
      for (const u of [0.35, 1.65]) { const q = p.wp(b, 'L', u, 9); const C = rgb(col), O = '#e8d070'; p.ctx.fillStyle = '#2a1a10'; p.ctx.fillRect(q[0] - 3, q[1] - 4, 7, 8); p.ctx.fillStyle = C; p.ctx.fillRect(q[0] - 2, q[1] - 3, 5, 5); p.ctx.fillRect(q[0] - 1, q[1] + 2, 3, 1); p.px(q[0], q[1] + 3, C); p.ctx.fillStyle = O; p.ctx.fillRect(q[0], q[1] - 3, 1, 5); p.ctx.fillRect(q[0] - 2, q[1] - 1, 5, 1); }
      p.win(b, 'R', 0.55, 7, 0.28, 3);
      p.roof(b.x, b.y, b.w, b.h, 14, 10, 'plank', 0.6, 0.18, 'x');
      // empalizada del patio (frente y derecha, con la entrada abierta)
      for (let i = 0; i <= 9; i++) { const x = 0.08 + i * 0.32; if (x > 1.1 && x < 1.75) continue; p.box(x, 2.82, 0.12, 0.12, 0, 9, 'bark', 'bark', 'logend'); }
      for (let i = 0; i <= 4; i++) p.box(2.84, 1.45 + i * 0.32, 0.12, 0.12, 0, 9, 'bark', 'bark', 'logend');
      p.line(p.P(0.08, 2.88, 6), p.P(1.1, 2.88, 6), '#5a3c22'); p.line(p.P(1.75, 2.88, 6), p.P(2.96, 2.88, 6), '#5a3c22'); p.line(p.P(2.9, 1.45, 6), p.P(2.9, 2.9, 6), '#5a3c22');
      // armero con lanzas y escudos
      p.box(0.15, 1.45, 0.1, 0.9, 0, 2, 'darkwood', 'darkwood', 'darkwood'); p.box(0.15, 1.45, 0.1, 0.9, 10, 11, 'darkwood', 'darkwood', 'darkwood');
      for (let i = 0; i < 5; i++) { const a = p.P(0.2, 1.52 + i * 0.18, 0), t = p.P(0.2, 1.52 + i * 0.18, 17); p.line(a, t, '#7a5a38'); p.px(t[0], t[1] - 1, '#d8dce6'); p.px(t[0], t[1] - 2, '#d8dce6'); }
      for (const y of [1.6, 2.1]) { const q = p.P(0.32, y, 5); p.ctx.fillStyle = '#2a1a10'; p.ctx.fillRect(q[0] - 2, q[1] - 3, 5, 6); p.ctx.fillStyle = rgb(col); p.ctx.fillRect(q[0] - 1, q[1] - 2, 3, 4); p.px(q[0], q[1] - 1, '#e8d070'); }
      // muñeco de paja con su balde de casco
      p.box(1.05, 1.95, 0.1, 0.1, 0, 15, 'darkwood'); p.line(p.P(0.8, 2.0, 12), p.P(1.4, 2.0, 12), '#5a3c22');
      p.box(0.96, 1.9, 0.28, 0.22, 5, 12, 'thatch', 'thatch', 'thatch'); p.box(1.0, 1.94, 0.2, 0.16, 13, 17, '#8a8a92', '#6a6a72', '#a0a0aa');
      // diana
      const d = p.P(2.3, 2.05, 9); for (let y = -5; y <= 5; y++) for (let x = -4; x <= 4; x++) { const r = Math.hypot(x / 4, y / 5); if (r <= 1) p.px(d[0] + x, d[1] + y, r < 0.25 ? '#e8d070' : r < 0.55 ? '#c83a30' : r < 0.8 ? '#f2ead8' : '#c83a30'); }
      p.line(p.P(2.25, 2.1, 0), [d[0] - 2, d[1] + 4], '#5a3c22'); p.line(p.P(2.45, 2.0, 0), [d[0] + 2, d[1] + 4], '#5a3c22');
      p.line([d[0] + 1, d[1] - 1], [d[0] - 4, d[1] - 3], '#3a2a1a'); p.px(d[0] - 5, d[1] - 3, '#f2ead8');
      p.flag(2.85, 0.2, 14, col, 18);
    },
    // pk-89: casa de fieras (bueyes y mulas domados). Establo largo con medias puertas y las cabezas asomando, y el
    // corral adelante con dos bueyes, una mula, el pesebre con heno y el bebedero.
    beasthouse(p, col, m, tier) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], 'soil', 0.9, 0.3);
      const b = { x: 0.12, y: 0.12, w: 2.75, h: 1.05 };
      p.box(b.x, b.y, b.w, b.h, 0, 13, 'darkwood');
      for (let i = 0; i < 4; i++) {
        const u = 0.35 + i * 0.68;
        p.quad(b, 'L', u - 0.22, u + 0.22, 0, 10, '#2a1a0e'); p.quad(b, 'L', u - 0.2, u + 0.2, 0, 5, 'plank', 0.95);
        p.line(p.wp(b, 'L', u - 0.2, 0), p.wp(b, 'L', u + 0.2, 5), '#5a3c22');
        const q = p.wp(b, 'L', u, 6);
        if (i === 1) sello(p, ['H.H', 'BBB', 'BEB', 'BBB', '.M.'], { H: '#e8dcc0', B: '#8a5c38', E: '#1a1410', M: '#c49a78' }, b.x + u, b.y + b.h, 10);
        else if (i === 2) sello(p, ['E..E', 'EB.E', '.BB.', '.BB.', '.MM.'], { E: '#5a5048', B: '#8a8078', M: '#2a2420' }, b.x + u, b.y + b.h, 10);
        else p.px(q[0], q[1], '#140c08');
      }
      dosAguas(p, { x: b.x, y: b.y, w: b.w, h: b.h }, 13, 10, tier >= 3 ? 'slate' : 'thatch', 'darkwood', { alero: 0.1 });
      // corral
      for (let i = 0; i <= 8; i++) { p.post(0.1 + i * 0.34, 2.85, 7); }
      for (let i = 0; i <= 4; i++) p.post(2.85, 1.45 + i * 0.35, 7);
      for (const z of [3, 6]) { p.line(p.P(0.1, 2.9, z), p.P(2.95, 2.9, z), '#7a5432'); p.line(p.P(2.9, 1.45, z), p.P(2.9, 2.9, z), '#7a5432'); }
      // pesebre con heno y bebedero
      p.box(0.2, 1.45, 0.75, 0.3, 0, 5, 'darkwood', 'darkwood', 'thatch');
      for (let i = 0; i < 8; i++) { const q = p.P(0.25 + i * 0.09, 1.55, 6); p.px(q[0], q[1] - (i % 3), '#e0c070'); }
      p.box(2.15, 1.45, 0.6, 0.25, 0, 4, 'darkwood', 'darkwood', '#4a7aa0');
      sello(p, BUEY, PAL_BUEY, 1.0, 2.25, 0);
      sello(p, BUEY, PAL_BUEY, 1.95, 2.35, 0, true);
      sello(p, MULA, PAL_MULA, 0.65, 2.65, 0);
      p.flag(2.85, 0.15, 13, col, 10);
    },
    // pk-89: taller de ingeniería. Nave de ladrillo con techo de dientes de sierra vidriados, un engranaje grande en
    // la fachada, la chimenea, una caldera remachada y el pórtico con una pieza colgando del gancho.
    workshop(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const LAD = [150, 72, 52];
      p.box(0.25, 0.2, 0.45, 0.45, 2, 46, LAD, sc(LAD, 0.75), LAD); m.smoke.push(p.P(0.47, 0.42, 46));
      for (let z = 8; z < 46; z += 6) p.line(p.P(0.25, 0.65, z), p.P(0.7, 0.65, z), rgb(sc(LAD, 0.7)));
      const b = { x: 0.2, y: 0.75, w: 1.9, h: 1.95 };
      p.box(b.x, b.y, b.w, b.h, 2, 6, 'stone');
      p.box(b.x, b.y, b.w, b.h, 6, 20, LAD, sc(LAD, 0.92), LAD);
      for (let z = 9; z < 20; z += 3) { p.line(p.wp(b, 'L', 0, z), p.wp(b, 'L', b.w, z), rgb(sc(LAD, 0.78))); p.line(p.wp(b, 'R', 0, z), p.wp(b, 'R', b.h, z), rgb(sc(LAD, 0.66))); }
      p.quad(b, 'L', 1.15, 1.75, 2, 15, '#1c120a'); p.quad(b, 'L', 1.2, 1.7, 2, 14, '#3a2a1a');
      for (const u of [0.35, 1.0, 1.6]) p.win(b, 'R', u, 11, 0.32, 6);
      engranajeL(p, b.x + 0.55, b.y + b.h, 13, 6, tier >= 4 ? GOLD : '#7a7a84', p.on ? p.gira : 0);
      // dientes de sierra: cada uno, el faldón y el vidrio vertical mirando al frente
      const n = 3, d = b.h / n, zt = 20;
      for (let i = 0; i < n; i++) {
        const a = b.y + i * d;
        cara(p, [[b.x - 0.05, a, zt], [b.x + b.w + 0.05, a, zt], [b.x + b.w + 0.05, a + d, zt + 9], [b.x - 0.05, a + d, zt + 9]], 'slate', 1.05);
        cara(p, [[b.x + b.w + 0.05, a, zt], [b.x + b.w + 0.05, a + d, zt], [b.x + b.w + 0.05, a + d, zt + 9]], LAD, 0.7);
        cara(p, [[b.x - 0.05, a + d, zt], [b.x + b.w + 0.05, a + d, zt], [b.x + b.w + 0.05, a + d, zt + 9], [b.x - 0.05, a + d, zt + 9]], [120, 170, 200], 1);
        for (let k = 1; k < 6; k++) p.line(p.P(b.x + (b.w * k) / 6, a + d, zt), p.P(b.x + (b.w * k) / 6, a + d, zt + 9), '#3a4a58');
      }
      p.info.roofs.push({ r0: [b.x + b.w / 2, b.y], r1: [b.x + b.w / 2, b.y + b.h], z: zt + 9 });
      // caldera remachada con su caño
      cilindro(p, 2.55, 0.75, 0.3, 2, 18, [84, 88, 98], { bandas: [6, 12], tapa: 'cupula', h: 6 });
      p.line(p.P(2.55, 0.75, 22), p.P(2.12, 0.95, 22), '#4a4e58'); p.line(p.P(2.55, 0.75, 23), p.P(2.12, 0.95, 23), '#6a6e78');
      // pórtico con gancho y un engranaje colgando
      p.box(2.25, 1.6, 0.1, 0.1, 2, 30, 'darkwood'); p.box(2.75, 2.7, 0.1, 0.1, 2, 30, 'darkwood');
      p.line(p.P(2.3, 1.65, 30), p.P(2.8, 2.75, 30), '#3a2414'); p.line(p.P(2.3, 1.65, 29), p.P(2.8, 2.75, 29), '#5a3c22');
      const g = p.P(2.55, 2.2, 29), gz = p.P(2.55, 2.2, 14); p.line(g, [gz[0], gz[1] - 5], '#2a2a30');
      const gg = p.on ? p.gira * Math.PI / 4 : 0; for (let a = 0; a < 16; a++) { const t = gg + (a / 16) * Math.PI * 2, r = a % 2 ? 4 : 5; p.px(gz[0] + Math.round(Math.cos(t) * r), gz[1] + Math.round(Math.sin(t) * r), '#9a9aa4'); }
      p.px(gz[0], gz[1], '#2a2a30');
      p.quad(b, 'R', 0.05, 0.25, 8, 17, col);
    },
    // pk-89: universidad con pórtico de columnas, frontón y una gran cúpula sobre tambor con ventanas y linterna.
    university(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      p.box(0.1, 0.1, 2.8, 2.8, 2, 3, 'paving', 'paving', 'paving');
      const MUR = tier >= 4 ? 'marbleS' : 'plaster', b = { x: 0.25, y: 0.25, w: 2.5, h: 2.0 };
      p.box(b.x, b.y, b.w, b.h, 3, 19, MUR);
      for (const u of [0.3, 0.75, 1.75, 2.2]) { p.win(b, 'L', u, 8, 0.24, 7); const q = p.wp(b, 'L', u, 16); p.px(q[0], q[1], '#8a7a60'); }
      for (const u of [0.35, 0.85, 1.35]) p.win(b, 'R', u, 8, 0.24, 7);
      p.box(b.x - 0.04, b.y - 0.04, b.w + 0.08, b.h + 0.08, 19, 21, 'stone', 'stone', 'paving');
      p.box(b.x + 0.1, b.y + 0.1, b.w - 0.2, b.h - 0.2, 21, 22, 'slate', 'slate', 'slate');
      // tambor y cúpula
      cilindro(p, 1.5, 1.2, 0.58, 21, 31, MUR, { tapa: 'plana' });
      for (const t of [-0.7, -0.25, 0.2, 0.65]) { const q = p.P(1.5, 1.2, 25), x = q[0] + t * 13, y = q[1] + 6.5 * Math.sqrt(1 - t * t); p.ctx.fillStyle = '#2a2030'; p.ctx.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 5); }
      cilindro(p, 1.5, 1.2, 0.62, 31, 31, 'stone', { tapa: 'plana' });
      const k = cilindro(p, 1.5, 1.2, 0.56, 31, 31, tier >= 4 ? 'gilt' : 'verdigris', { tapa: 'cupula', h: 15, gajos: 4 });
      p.ctx.fillStyle = '#e8e0cc'; p.ctx.fillRect(k.cima[0] - 1, k.cima[1] - 4, 3, 4); p.px(k.cima[0], k.cima[1] - 6, GOLD); p.px(k.cima[0], k.cima[1] - 5, GOLD);
      p.info.roofs.push({ r0: [1.5, 1.2], r1: [1.5, 1.2], z: 50 });
      // pórtico: escalinata, columnas, dintel y frontón
      p.box(0.75, 2.25, 1.5, 0.55, 2, 4, 'paving', 'paving', 'paving');
      const COL = tier >= 4 ? 'marbleS' : 'plaster';
      for (let i = 0; i < 4; i++) p.box(0.85 + i * 0.4, 2.62, 0.13, 0.13, 4, 19, COL, COL, COL);
      p.box(0.78, 2.3, 1.44, 0.48, 19, 22, COL, COL, COL);
      const pb = { x: 0.78, y: 2.3, w: 1.44, h: 0.48 };
      dosAguas(p, pb, 22, 8, tier >= 4 ? 'gilt' : 'slate', COL, { alero: 0.04 });
      const fr = p.P(1.5, 2.78, 25); p.ctx.fillStyle = rgb(col); p.ctx.fillRect(fr[0] - 1, fr[1] - 1, 3, 3);
      p.door(b, 'L', 1.25, 0.4, 10, 3);
    },
    tc(p, col, m, tier) {
      p.box(-0.05, -0.05, 4.1, 4.1, 0, 3, 'stone', 'stone', 'paving');
      if (tier >= 3) { // campanario detrás del salón (desde el nivel 10)
        p.box(0.15, 0.15, 0.9, 0.9, 3, 48, 'stone');
        p.quad({ x: 0.15, y: 0.15, w: 0.9, h: 0.9 }, 'L', 0.32, 0.58, 38, 44, '#16121a'); p.quad({ x: 0.15, y: 0.15, w: 0.9, h: 0.9 }, 'R', 0.32, 0.58, 38, 44, '#16121a');
        p.roof(0.15, 0.15, 0.9, 0.9, 48, 14, tier >= 4 ? 'gilt' : 'slate', 0.01, 0.12, 'x');
      }
      const b = { x: 0.35, y: 0.35, w: 3.3, h: 3.3 };
      p.box(b.x, b.y, b.w, b.h, 3, 15, 'stone');
      p.box(b.x, b.y, b.w, b.h, 15, 27, 'plaster');
      p.timber(b, 'L', 15, 27, 6); p.timber(b, 'R', 15, 27, 6);
      p.win(b, 'L', 0.7, 18, 0.35, 6); p.win(b, 'L', 2.6, 18, 0.35, 6);
      p.win(b, 'R', 0.8, 18, 0.35, 6); p.win(b, 'R', 2.5, 18, 0.35, 6); p.win(b, 'R', 1.65, 7, 0.3, 5);
      p.door(b, 'L', 1.65, 0.75, 10, 3);
      p.quad(b, 'L', 1.0, 1.18, 5, 13, col); p.quad(b, 'L', 2.12, 2.3, 5, 13, col);
      const r = p.roof(b.x, b.y, b.w, b.h, 27, 18, 'tile', 0.45, 0.3, 'x');
      p.box(2.3, 1.0, 0.42, 0.42, 36, 50, 'stone'); m.smoke.push(p.P(2.51, 1.21, 50));
      p.flag(r[3][0], r[3][1], 45, col, 15);
    },
    house(p, col, m) {
      p.box(0.1, 0.1, 1.8, 1.8, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.22, y: 0.22, w: 1.56, h: 1.56 };
      p.box(b.x, b.y, b.w, b.h, 2, 13, 'plaster');
      p.timber(b, 'L', 2, 13, 3); p.timber(b, 'R', 2, 13, 3);
      p.door(b, 'L', 1.08, 0.42, 8, 2);
      p.win(b, 'L', 0.4, 6, 0.24, 4); p.win(b, 'R', 0.78, 6, 0.3, 4);
      p.quad(b, 'R', 1.25, 1.38, 4, 10, col);
      p.roof(b.x, b.y, b.w, b.h, 13, 12, 'thatch', 0.3, 0.25, 'x');
      p.box(1.1, 0.6, 0.22, 0.22, 20, 28, 'stone'); m.smoke.push(p.P(1.21, 0.71, 28));
    },
    // pk-87 (pedido del dueño: «se ven muy parecidos y no se ven como lo que son»): el maderero es una cabaña de troncos
    // con su pila de troncos, el tocón con el hacha clavada, leña partida y el caballete con la sierra; el minero, un
    // cerro de roca con la boca del socavón entibada, rieles, la vagoneta cargada, el montón de mineral y el torno.
    lumber(p, col, m, tier) {
      const c = p.ctx;
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.95, 0.5);
      for (let i = 0; i < 80; i++) { // aserrín, astillas y pasto
        const u = U.hash(i, 1, 31) * 1.9 + 0.05, v = U.hash(i, 2, 31) * 1.9 + 0.05, q = p.P(u, v, 0), h = U.hash(i, 3, 31);
        p.px(q[0], q[1], h < 0.45 ? '#d6b27a' : h < 0.7 ? '#e8cc96' : h < 0.85 ? '#5e8a36' : '#76a044');
      }
      // un tronco acostado a lo largo de x, con su cabeza (anillos) mirando a la derecha
      const tronco = (x0, x1, v, z, r) => {
        for (let k = 0; k <= 2 * r; k++) p.line(p.P(x0, v, z + k), p.P(x1, v, z + k), k >= 2 * r - 1 ? '#8a6038' : k <= 1 ? '#3e2814' : k % 3 ? '#5e3e22' : '#4e3218');
        const e = p.P(x1, v, z + r);
        c.fillStyle = '#3e2814'; c.fillRect(e[0] - r + 1, e[1] - r, 2 * r - 1, 2 * r + 1); c.fillRect(e[0] - r, e[1] - r + 1, 2 * r + 1, 2 * r - 1);
        c.fillStyle = '#d8b07a'; c.fillRect(e[0] - r + 1, e[1] - r + 1, 2 * r - 1, 2 * r - 1);
        if (r >= 3) { c.fillStyle = '#b08850'; c.fillRect(e[0] - 1, e[1] - 1, 3, 3); c.fillStyle = '#e8c890'; c.fillRect(e[0], e[1], 1, 1); }
        else { c.fillStyle = '#a07848'; c.fillRect(e[0], e[1], 1, 1); }
      };
      // un tocón (cilindro de pie) con los anillos arriba
      const tocon = (u, v, ht, r) => {
        const q = p.P(u, v, 0);
        c.fillStyle = '#4e3218'; c.fillRect(q[0] - r, q[1] - ht, 2 * r + 1, ht + 1); c.fillStyle = '#6a4626'; c.fillRect(q[0] - r, q[1] - ht, r, ht + 1);
        c.fillStyle = '#3e2814'; c.fillRect(q[0] - r, q[1] - ht - 2, 2 * r + 1, 4);
        c.fillStyle = '#d8b07a'; c.fillRect(q[0] - r + 1, q[1] - ht - 2, 2 * r - 1, 3);
        c.fillStyle = '#b08850'; c.fillRect(q[0] - 1, q[1] - ht - 1, 3, 1);
        return [q[0], q[1] - ht - 1];
      };
      // cabaña de troncos (atrás a la izquierda)
      const b = { x: 0.1, y: 0.1, w: 0.9, h: 0.72 };
      p.box(b.x, b.y, b.w, b.h, 0, 9, 'bark');
      for (const sd of ['L', 'R']) {
        const len = sd === 'L' ? b.w : b.h;
        for (let z = 2; z <= 9; z += 2) p.line(p.wp(b, sd, 0, z), p.wp(b, sd, len, z), '#2e1c0e');
      }
      for (let z = 1; z <= 8; z += 2) { const q = p.P(b.x + b.w, b.y + b.h, z); c.fillStyle = '#d8b07a'; c.fillRect(q[0] - 1, q[1] - 1, 3, 2); } // esquina de troncos cruzados
      p.door(b, 'L', 0.6, 0.26, 6);
      p.win(b, 'R', 0.36, 4, 0.2, 3);
      p.roof(b.x, b.y, b.w, b.h, 9, 7, 'plank', 0.4, 0.08, 'y');
      p.box(0.2, 0.2, 0.16, 0.16, 11, 18, 'stone'); m.smoke.push(p.P(0.28, 0.28, 18));
      // pila de troncos (a la derecha), cabezas al frente-derecha
      const filas = tier >= 2 ? [4, 3, 2] : [3, 2, 1];
      for (let r = 0; r < filas.length; r++) for (let i = 0; i < filas[r]; i++) tronco(1.12, 1.88, 0.25 + i * 0.36 + r * 0.18, r * 6, 3);
      for (const v of [0.08, 0.1 + filas[0] * 0.36]) { const q = p.P(1.92, v, 0); c.fillStyle = '#3e2814'; c.fillRect(q[0], q[1] - 7, 2, 8); } // estacas que sujetan la pila
      // tocón con el hacha clavada y la leña partida (adelante a la izquierda)
      const tp = tocon(0.45, 1.5, 4, 3);
      p.line([tp[0] + 1, tp[1] - 1], [tp[0] + 5, tp[1] - 8], '#9a6a3a'); p.line([tp[0] + 2, tp[1] - 1], [tp[0] + 6, tp[1] - 8], '#6a4424');
      c.fillStyle = '#9aa0aa'; c.fillRect(tp[0] - 2, tp[1] - 3, 4, 3); c.fillStyle = '#e8ecf2'; c.fillRect(tp[0] - 2, tp[1] - 1, 4, 1);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3 - r; i++) tronco(0.78 + r * 0.06, 1.05 + r * 0.06, 1.62 - i * 0.16 - r * 0.08, r * 3, 1); // leña partida
      // caballete con un tronco a medio aserrar
      const sx = 1.2, sy = 1.62;
      for (const dx of [0, 0.5]) { p.line(p.P(sx + dx, sy - 0.14, 0), p.P(sx + dx, sy + 0.14, 8), '#5a3a22'); p.line(p.P(sx + dx, sy + 0.14, 0), p.P(sx + dx, sy - 0.14, 8), '#5a3a22'); }
      tronco(sx - 0.18, sx + 0.72, sy, 5, 2);
      const s0 = p.P(sx + 0.3, sy, 10);
      c.fillStyle = '#b8bec8'; c.fillRect(s0[0] - 4, s0[1] - 2, 9, 2); c.fillStyle = '#e8ecf2'; c.fillRect(s0[0] - 4, s0[1] - 2, 9, 1);
      c.fillStyle = '#6a4424'; c.fillRect(s0[0] - 6, s0[1] - 4, 2, 4); c.fillRect(s0[0] + 5, s0[1] - 4, 2, 4);
      const s1 = p.P(sx + 0.3, sy, 0); c.fillStyle = '#e8cc96'; c.fillRect(s1[0] - 2, s1[1], 5, 1); c.fillRect(s1[0] - 1, s1[1] - 1, 3, 1); // aserrín bajo el corte
      if (tier >= 3) { // cabria de tres palos para levantar troncos
        const top = p.P(1.55, 0.95, 26);
        for (const [u, v] of [[1.3, 0.8], [1.9, 0.75], [1.6, 1.3]]) p.line(p.P(u, v, 0), top, '#4a3018');
        p.line(top, [top[0], top[1] + 10], '#c8b080'); c.fillStyle = '#6a6e76'; c.fillRect(top[0] - 1, top[1] + 1, 3, 2);
      }
    },
    mining(p, col, m, tier) {
      const c = p.ctx;
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'rock', 0.78, 0.5);
      for (let i = 0; i < 60; i++) { // grava y cascajo
        const u = U.hash(i, 1, 47) * 1.9 + 0.05, v = U.hash(i, 2, 47) * 1.9 + 0.05, q = p.P(u, v, 0), h = U.hash(i, 3, 47);
        p.px(q[0], q[1], h < 0.4 ? '#a8a49a' : h < 0.7 ? '#6a665e' : h < 0.85 ? '#8a5a3a' : '#5e8a36');
      }
      // el cerro de roca (atrás), con la boca del socavón en su cara del frente: roca lisa (la textura 'rock' tiene juntas y
      // parecía un edificio de piedra), con grietas, vetas y matas
      const RK = [126, 118, 106], RK2 = [108, 102, 94], RKT = [150, 142, 128];
      const b = { x: 0.04, y: 0.04, w: 1.3, h: 1.0 };
      p.box(1.0, 0.45, 0.5, 0.5, 0, 6, RK2, RK2, RKT);           // laja baja a la derecha
      p.box(b.x, b.y, b.w, b.h, 0, 12, RK, RK, RKT);
      p.box(0.08, 0.06, 0.78, 0.62, 12, 19, RK, RK, RKT);        // la cima
      p.box(0.7, 0.12, 0.5, 0.45, 12, 15, RK2, RK2, RKT);
      p.box(0.18, 0.12, 0.42, 0.34, 19, 23, RK, RK, RKT);
      for (let i = 0; i < 40; i++) { // motas y grietas en las caras
        const sd = i % 2 ? 'L' : 'R', bb = i % 5 === 0 ? { x: 0.08, y: 0.06, w: 0.78, h: 0.62 } : b, len = sd === 'L' ? bb.w : bb.h, z0 = bb === b ? 0 : 12, z1 = bb === b ? 12 : 19;
        const q = p.wp(bb, sd, 0.05 + U.hash(i, 1, 13) * (len - 0.1), z0 + 1 + U.hash(i, 2, 13) * (z1 - z0 - 2)), h = U.hash(i, 3, 13);
        if (h < 0.35) { p.line(q, [q[0] + (sd === 'L' ? 1 : -1), q[1] + 2], 'rgba(40,34,30,0.55)'); p.px(q[0], q[1] + 3, 'rgba(40,34,30,0.45)'); }
        else p.px(q[0], q[1], h < 0.7 ? 'rgba(255,250,235,0.28)' : 'rgba(30,26,22,0.35)');
      }
      for (let i = 0; i < 16; i++) { const q = p.P(0.1 + U.hash(i, 5, 9) * 1.1, 0.08 + U.hash(i, 6, 9) * 0.6, 12 + Math.round(U.hash(i, 7, 9) * 7)); p.px(q[0], q[1], U.hash(i, 8, 9) > 0.5 ? '#6a9a3e' : '#4e7a2e'); p.px(q[0] + 1, q[1], '#4e7a2e'); } // matas en el cerro
      for (let i = 0; i < 8; i++) { const q = p.wp(b, i % 2 ? 'L' : 'R', 0.1 + U.hash(i, 4, 3) * 0.85, 2 + U.hash(i, 5, 3) * 8); p.px(q[0], q[1], i % 3 ? '#c0783c' : '#f0d060'); p.px(q[0] + 1, q[1] + 1, i % 3 ? '#8a4a24' : '#b89a30'); } // vetas que asoman
      // boca del socavón: hueco negro con entibado de madera y un farol
      p.quad(b, 'L', 0.42, 0.86, 0, 9, '#0e0a08');
      p.quad(b, 'L', 0.48, 0.8, 0, 6, '#1a120c');
      p.quad(b, 'L', 0.36, 0.43, 0, 10, 'darkwood'); p.quad(b, 'L', 0.85, 0.92, 0, 10, 'darkwood');
      p.quad(b, 'L', 0.33, 0.95, 9, 11, 'darkwood');
      const fa = p.wp(b, 'L', 0.98, 8); c.fillStyle = '#3a2a1a'; c.fillRect(fa[0], fa[1] - 1, 1, 2); c.fillStyle = '#ffc850'; c.fillRect(fa[0] - 1, fa[1] + 1, 3, 3); c.fillStyle = '#fff4b0'; c.fillRect(fa[0], fa[1] + 2, 1, 1);
      // rieles que salen del socavón hacia el frente
      for (let v = 1.1; v < 1.98; v += 0.16) p.line(p.P(0.47, v, 0), p.P(0.87, v, 0), '#4a3420');
      p.line(p.P(0.53, 1.04, 0), p.P(0.53, 1.98, 0), '#9aa0aa'); p.line(p.P(0.81, 1.04, 0), p.P(0.81, 1.98, 0), '#9aa0aa');
      // la vagoneta cargada
      p.box(0.5, 1.4, 0.34, 0.42, 2, 7, '#5a5e66', '#44484e', '#2a2420');
      p.box(0.52, 1.44, 0.3, 0.36, 7, 9, 'rust', 'rock', 'rust');
      for (const [u, v] of [[0.55, 1.82], [0.55, 1.46], [0.84, 1.82]]) { const q = p.P(u, v, 1); c.fillStyle = '#1c1814'; c.fillRect(q[0] - 1, q[1] - 1, 3, 3); }
      const g = p.P(0.66, 1.6, 9); p.px(g[0], g[1] - 1, '#ffe080');
      // montón de mineral, con un pico y una pala clavados (adelante a la derecha)
      rockPile(p, 1.2, 1.2, ['rust', 'rock', 'stone']);
      for (let i = 0; i < 4; i++) { const q = p.P(1.3 + U.hash(i, 1, 5) * 0.5, 1.3 + U.hash(i, 2, 5) * 0.5, 3 + U.hash(i, 3, 5) * 4); p.px(q[0], q[1], '#ffe070'); }
      const pk0 = p.P(1.75, 1.8, 0), pk1 = p.P(1.75, 1.8, 11); p.line(pk0, pk1, '#8a5a30'); c.fillStyle = '#8a8e96'; c.fillRect(pk1[0] - 3, pk1[1], 7, 1); c.fillRect(pk1[0] - 4, pk1[1] + 1, 1, 1); c.fillRect(pk1[0] + 3, pk1[1] + 1, 1, 1);
      const pa0 = p.P(1.9, 1.55, 3), pa1 = p.P(1.9, 1.55, 12); p.line(pa0, pa1, '#8a5a30'); c.fillStyle = '#7a7e86'; c.fillRect(pa0[0] - 1, pa0[1] - 1, 3, 4);
      // torno de mano sobre un pozo de cateo (atrás a la derecha)
      p.box(1.5, 0.2, 0.4, 0.4, 0, 2, 'plank', 'plank', '#120c08');
      p.post(1.5, 0.3, 10); p.post(1.82, 0.3, 10);
      const t0 = p.P(1.55, 0.37, 10), t1 = p.P(1.88, 0.37, 10); p.line(t0, t1, '#6a4424'); p.line([t0[0], t0[1] - 1], [t1[0], t1[1] - 1], '#8a5a30');
      const mz = p.P(1.92, 0.37, 10); c.fillStyle = '#4a3018'; c.fillRect(mz[0], mz[1] - 3, 1, 4);
      const cu = p.P(1.7, 0.4, 10); p.line(cu, [cu[0], cu[1] + 6], '#c8b080'); c.fillStyle = '#6a4a2a'; c.fillRect(cu[0] - 1, cu[1] + 6, 3, 2);
      if (tier >= 2) { p.box(1.15, 0.65, 0.3, 0.3, 6, 9, 'darkwood', 'darkwood', 'plank'); } // cajón de pólvora sobre la laja
      // la bandera del reino en la cima
      p.flag(0.4, 0.3, 23, col, 9);
    },
    mill(p, col, m) {
      const b = { x: 0.3, y: 0.3, w: 1.4, h: 1.4 };
      p.box(b.x, b.y, b.w, b.h, 0, 18, 'stone');
      p.door(b, 'L', 0.7, 0.4, 8);
      p.win(b, 'R', 0.7, 10, 0.25, 4);
      p.roof(b.x, b.y, b.w, b.h, 18, 13, 'thatch', 0.01, 0.18, 'x');
      p.box(1.75, 1.35, 0.22, 0.22, 0, 3, 'plaster', 'plaster', 'plaster');
      p.box(1.78, 1.0, 0.2, 0.2, 0, 3, 'plaster', 'plaster', 'plaster');
      m.hub = p.P(1.0, 1.85, 21);
    },
    // pk-100: trigal tupido que ondea con el viento, con un sendero al medio, un espantapájaros y fardos. Sin granjero, el
    // campo queda recién sembrado, en brotes verdes.
    farm(p) {
      p.fill([p.P(0.05, 0.05, 0), p.P(2.95, 0.05, 0), p.P(2.95, 2.95, 0), p.P(0.05, 2.95, 0)], 'soil', 1, 0.5);
      const fc = '#5a3c22', on = p.on, g = p.gira * Math.PI * 2;
      p.line(p.P(0, 0, 3), p.P(3, 0, 3), fc); p.line(p.P(0, 0, 3), p.P(0, 3, 3), fc);
      const TR = ['#7a5a20', '#a87c2c', '#cc9c3c', '#e8c25a', '#fae08c'], VE = ['#3e6a24', '#5a9034', '#80b84c'];
      for (let v = 0.2; v < 2.9; v += on ? 0.15 : 0.3) for (let u = 0.14; u < 2.9; u += 0.125) {
        if (Math.abs(u - 1.5) < 0.12) continue; // sendero
        const i = Math.round(u * 100), j = Math.round(v * 100), h0 = U.hash(i, j, 3), q = p.P(u + (h0 - 0.5) * 0.05, v, 0);
        if (Math.hypot(u - 2.2, v - 0.9) < 0.2) continue;
        if (!on) { p.px(q[0], q[1], VE[0]); p.px(q[0], q[1] - 1, VE[1 + (h0 > 0.5 ? 1 : 0)]); if (h0 > 0.7) p.px(q[0] + 1, q[1] - 2, VE[2]); continue; }
        const ola = Math.sin(u * 2.1 + v * 1.5 - g), al = 4 + Math.floor(h0 * 2.4), o = ola > 0.55 ? 1 : 0;
        for (let k = 0; k < al; k++) p.px(q[0] + (k > 1 ? o : 0), q[1] - k, k >= al - 2 ? TR[ola > 0.55 ? 4 : ola > -0.4 ? 3 : 2] : TR[k === 0 ? 0 : 1]);
      }
      // espantapájaros
      const e = p.P(2.2, 0.9, 0), s = Math.round(Math.sin(g) * 0.7);
      p.line(e, [e[0], e[1] - 13], '#5a3a1e'); p.line([e[0] - 6, e[1] - 9 + s], [e[0] + 6, e[1] - 9 - s], '#5a3a1e');
      rect(p, e[0] - 2, e[1] - 10, 5, 5, '#a83a30'); rect(p, e[0] - 5, e[1] - 10 + s, 3, 3, '#a83a30'); rect(p, e[0] + 3, e[1] - 10 - s, 3, 3, '#8a2c26'); rect(p, e[0] - 1, e[1] - 14, 3, 4, '#e8cc88'); rect(p, e[0] - 3, e[1] - 15, 7, 1, '#7a5428'); rect(p, e[0] - 1, e[1] - 17, 3, 2, '#8e6432'); p.px(e[0], e[1] - 13, '#3a2414');
      if (on) for (const [x, y] of [[0.32, 2.6], [0.62, 2.72]]) { cilindro(p, x, y, 0.13, 0, 5, [222, 182, 88], { bandas: [2], tapaMat: [240, 208, 120] }); }
      p.line(p.P(0, 3, 3), p.P(3, 3, 3), fc); p.line(p.P(3, 0, 3), p.P(3, 3, 3), fc); p.line(p.P(0, 3, 1.5), p.P(3, 3, 1.5), '#4a3018'); p.line(p.P(3, 0, 1.5), p.P(3, 3, 1.5), '#4a3018');
      for (let i = 0; i <= 4; i++) for (const [x, y] of [[i * 0.75, 0], [i * 0.75, 3], [0, i * 0.75], [3, i * 0.75]]) p.line(p.P(x, y, 0), p.P(x, y, 5), '#3e2816');
    },
    market(p) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], 'paving', 1.0, 0);
      const stall = (x, y, mat) => {
        p.post(x, y, 9); p.post(x + 0.8, y, 9);
        p.box(x, y, 0.9, 0.5, 0, 5, 'plank', 'plank', 'plank');
        for (let i = 0; i < 4; i++) { const g = p.P(x + 0.15 + i * 0.2, y + 0.25, 5); p.px(g[0], g[1] - 1, ['#c43a2a', '#e8b84a', '#6a9a3a', '#e8e0d0'][i]); }
        p.post(x, y + 0.45, 9); p.post(x + 0.8, y + 0.45, 9);
        p.roof(x - 0.05, y - 0.05, 1.0, 0.62, 9, 3, mat, 0.95, 0.04, 'x');
      };
      stall(0.3, 0.3, 'canvasR'); stall(1.75, 0.35, 'canvasB'); stall(0.35, 1.75, 'canvasB');
      p.box(1.9, 1.85, 0.5, 0.5, 0, 4, 'stone', 'stone', '#24405a');
      p.box(2.45, 2.4, 0.3, 0.3, 0, 4, 'plank', 'plank', 'plank');
      p.box(2.05, 2.55, 0.28, 0.28, 0, 4, 'darkwood', 'darkwood', 'darkwood');
    },
    granporton() {}, granportonv() {}, // pk-43: se dibujan con S.porton (dependen del material de la muralla)
    // pk-43: galpón largo de tablas con techo de paja, abierto al frente: adentro, un carromato con su toldo; al lado,
    // un corral con fardos de heno y un bebedero.
    establo(p, col) {
      p.box(0, 0, 4, 3, 0, 1, 'paving', 'paving', 'paving');
      const b = { x: 0.15, y: 0.15, w: 2.6, h: 1.7 };
      p.box(b.x, b.y, 0.2, b.h, 1, 16, 'plank'); p.box(b.x, b.y, b.w, 0.2, 1, 16, 'plank'); // paredes de atrás
      p.box(b.x + b.w - 0.2, b.y, 0.2, b.h, 1, 16, 'plank');
      // carromato guardado: caja, toldo del color del reino
      p.box(0.6, 0.55, 1.7, 0.8, 4, 9, 'plank', 'plank', 'plank');
      const lona = rgb(mix(col, [238, 226, 198], 0.45));
      p.box(0.65, 0.6, 1.6, 0.7, 9, 15, lona, lona, lona);
      p.post(b.x + 1.25, b.y + b.h - 0.1, 16); p.post(b.x + 0.05, b.y + b.h - 0.1, 16);
      p.roof(b.x, b.y, b.w, b.h, 16, 12, 'thatch', 0.55, 0.22, 'x');
      // corral
      for (let i = 0; i < 5; i++) p.post(2.95 + (i % 3) * 0.45, i < 3 ? 0.3 : 0.3 + (i - 2) * 1.0, 6);
      p.box(2.95, 0.3, 1.0, 0.08, 4, 5, 'darkwood', 'darkwood', 'darkwood');
      p.box(3.85, 0.3, 0.08, 2.4, 4, 5, 'darkwood', 'darkwood', 'darkwood');
      for (const [x, y] of [[3.1, 1.2], [3.15, 1.75]]) p.box(x, y, 0.45, 0.35, 1, 5, 'thatch', 'thatch', 'thatch'); // fardos
      p.box(0.4, 2.3, 1.2, 0.35, 1, 4, 'darkwood', 'darkwood', '#4a7aa0'); // bebedero
      p.flag(b.x + b.w, b.y + 0.2, 26, col, 10);
    },
    cartwright(p, col) {
      // galpón abierto al frente con una carreta a medio armar y ruedas apoyadas
      p.box(0, 0, 3, 3, 0, 1, 'paving', 'paving', 'paving');
      const b = { x: 0.2, y: 0.2, w: 1.7, h: 2.6 };
      p.box(b.x, b.y, b.w, b.h, 1, 14, 'plank');
      p.quad(b, 'L', 0.25, 1.45, 1, 11, '#24160c');
      p.win(b, 'R', 0.7, 7, 0.3, 4); p.win(b, 'R', 1.9, 7, 0.3, 4);
      p.quad(b, 'L', 0.1, 0.24, 3, 12, col);
      p.roof(b.x, b.y, b.w, b.h, 14, 10, 'plank', 0.5, 0.22, 'y');
      // carreta en obra: caja + varas
      p.box(2.15, 0.6, 0.65, 1.1, 3, 6, 'plank', 'plank', 'plank');
      p.box(2.4, 1.7, 0.12, 0.8, 4, 5, 'darkwood', 'darkwood', 'darkwood');
      // ruedas de pixeles (aro, rayos y maza), igual que las de las carretas pero más grandes
      const W9 = ['...ooo...', '.oo.s.oo.', '.os.s.so.', 'o..sss..o', 'ossshssso', 'o..sss..o', '.os.s.so.', '.oo.s.oo.', '...ooo...'];
      const WC = { o: '#5a3a20', s: '#9a7048', h: '#2a1a0e' };
      const wheel = (x, y, z) => {
        const c = p.P(x, y, z), cx = p.ctx, x0 = Math.round(c[0]) - 4, y0 = Math.round(c[1]) - 4;
        for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
          const ch = W9[j][i];
          if (ch === '.') continue;
          cx.fillStyle = ch === 'o' && j < 2 ? '#8a6a40' : WC[ch];
          cx.fillRect(x0 + i, y0 + j, 1, 1);
        }
      };
      wheel(2.15, 1.7, 4); wheel(2.8, 1.7, 4);
      wheel(0.6, 2.95, 5); wheel(1.25, 2.95, 5);
      p.box(2.3, 2.6, 0.5, 0.3, 0, 3, 'logend', 'bark', 'bark');
    },
    // ---------- Estructuras de las Leyendas ----------
    tavern(p, col, m) {
      p.box(0, 0, 3, 3, 0, 1, 'paving', 'paving', 'paving');
      const b = { x: 0.3, y: 0.3, w: 2.2, h: 2.4 };
      p.box(b.x, b.y, b.w, b.h, 1, 10, 'stone');
      p.box(b.x, b.y, b.w, b.h, 10, 20, 'plaster');
      p.timber(b, 'L', 10, 20, 4); p.timber(b, 'R', 10, 20, 5);
      p.door(b, 'L', 1.1, 0.55, 9, 1);
      for (const u of [0.45, 1.75]) p.quad(b, 'L', u - 0.15, u + 0.15, 4, 8, '#f0c060');
      for (const u of [0.6, 1.6]) p.quad(b, 'R', u - 0.15, u + 0.15, 12, 17, '#f0c060');
      p.roof(b.x, b.y, b.w, b.h, 20, 12, 'tile', 0.5, 0.22, 'y');
      p.box(1.85, 0.55, 0.35, 0.35, 26, 35, 'stone'); m.smoke.push(p.P(2.02, 0.72, 35));
      // letrero con una jarra dorada, colgado de un brazo de madera
      const s0 = p.P(2.55, 1.0, 17);
      p.line(s0, [s0[0] + 7, s0[1] - 3], '#3a2414');
      p.ctx.fillStyle = '#3a2414'; p.ctx.fillRect(s0[0] + 3, s0[1] - 2, 7, 6);
      p.ctx.fillStyle = '#7a4a24'; p.ctx.fillRect(s0[0] + 4, s0[1] - 1, 5, 4);
      p.ctx.fillStyle = '#e8b83a'; p.ctx.fillRect(s0[0] + 5, s0[1], 2, 3); p.ctx.fillRect(s0[0] + 7, s0[1] + 1, 1, 1);
      p.box(2.6, 1.95, 0.32, 0.32, 0, 5, 'darkwood', 'darkwood', 'logend');
      p.box(2.6, 2.4, 0.32, 0.32, 0, 5, 'darkwood', 'darkwood', 'logend');
      p.box(2.25, 2.6, 0.32, 0.32, 0, 5, 'darkwood', 'darkwood', 'logend');
      p.box(2.6, 2.15, 0.32, 0.32, 5, 10, 'darkwood', 'darkwood', 'logend');
    },
    // pk-100: la fuente mágica, redonda, con el cristal que sube y baja, su resplandor y las monedas del fondo
    wishwell(p) {
      const M = [226, 222, 212];
      p.box(0.05, 0.05, 1.9, 1.9, 0, 1, 'paving', 'paving', 'paving');
      cilindro(p, 1, 1, 0.82, 1, 6, M, { bandas: [3], tapaMat: [240, 236, 226] }); aguaRedonda(p, 1, 1, 0.72, 5.5, { col: [52, 124, 176], ondas: 14 });
      for (let k = 0; k < 7; k++) { const a = k * 0.9, q = p.P(1 + Math.cos(a) * 0.45, 1 + Math.sin(a) * 0.45, 5); p.px(q[0], q[1], k === p.f % 7 ? '#fffbd0' : '#e0b040'); }
      cilindro(p, 1, 1, 0.2, 5, 13, M, { bandas: [8, 11] }); cilindro(p, 1, 1, 0.38, 13, 16, M, { bandas: [14] }); aguaRedonda(p, 1, 1, 0.31, 16, { col: [96, 190, 226], ondas: 7 });
      const b = p.P(1, 1, 16); chorros(p, b[0], b[1], 8, 14, 2, 9);
      const c = p.P(1, 1, 25 + 1.6 * Math.sin(p.gira * Math.PI * 2));
      p.fill([[c[0], c[1] - 8], [c[0] + 5, c[1]], [c[0], c[1] + 7], [c[0] - 5, c[1]]], '#8ae0f0'); p.fill([[c[0], c[1] - 8], [c[0] + 5, c[1]], [c[0], c[1] + 7]], '#3a9ac0'); p.fill([[c[0], c[1] - 8], [c[0] - 1, c[1] - 1], [c[0] - 5, c[1]]], '#d4f8ff');
      for (let k = 0; k < 4; k++) { const q = (p.gira + k / 4) % 1, a = k * 1.9 + q * 4; p.px(c[0] + Math.cos(a) * 9, c[1] + 8 - q * 18, q < 0.7 ? '#c8f8ff' : '#78c8e0'); }
    },
    arena(p, col) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], '#c8a874', 1, 0);
      // gradas: altas atrás, bajas adelante para ver la pista
      p.box(0, 0, 3, 0.45, 0, 12, 'stone', 'stone', 'plank');
      p.box(0, 0.45, 0.45, 2.55, 0, 12, 'stone', 'stone', 'plank');
      p.box(0.2, 0.15, 2.6, 0.3, 12, 15, 'plank', 'plank', 'plank');
      p.box(0.15, 0.4, 0.3, 2.4, 12, 15, 'plank', 'plank', 'plank');
      for (const [x, y] of [[0.05, 0.05], [2.75, 0.05], [0.05, 2.75]]) p.flag(x + 0.1, y + 0.1, 15, col, 14);
      // muñecos de práctica y armero
      for (const [x, y] of [[1.2, 1.1], [2.0, 1.5]]) {
        p.post(x, y, 11);
        p.box(x - 0.12, y - 0.04, 0.38, 0.22, 7, 11, '#c8a060', '#a07a40', '#d8b878');
        p.box(x - 0.02, y + 0.02, 0.18, 0.12, 11, 14, '#d8b878', '#b8905a', '#e8c890');
      }
      p.box(1.0, 2.1, 0.9, 0.18, 0, 7, 'darkwood', 'darkwood', 'darkwood');
      for (let i = 0; i < 4; i++) { const s = p.P(1.1 + i * 0.22, 2.12, 7); p.line(s, [s[0], s[1] - 6], '#c8ccd4'); }
      p.box(0, 2.8, 3, 0.2, 0, 4, 'stone', 'stone', 'stone');
      p.box(2.8, 0.45, 0.2, 2.35, 0, 4, 'stone', 'stone', 'stone');
    },
    // pk-100: torre redonda con una cúpula de cobre que se abre en una ranura, el gran telescopio de latón asomando y una
    // esfera armilar en la terraza.
    observatory(p, col, m, tier) {
      const PI = tier >= 3 ? [226, 222, 210] : [156, 150, 138], CO = tier >= 4 ? [218, 172, 66] : tier >= 1 ? [78, 146, 128] : [170, 104, 62];
      p.box(0.05, 0.05, 1.9, 1.9, 0, 3, 'stone', 'stone', 'paving');
      cilindro(p, 0.92, 0.92, 0.68, 3, 9, sc(PI, 0.86), { bandas: [5], tapaMat: PI });
      cilindro(p, 0.92, 0.92, 0.58, 9, 37, PI, { bandas: [14, 20, 26, 32], tapaMat: PI });
      const q = p.P(0.92, 0.92, 0), arco = (x, y, w, h, c0, c1) => { for (let j = 0; j < h; j++) { const k = j > h - w ? w * Math.sqrt(Math.max(0, 1 - Math.pow((j - h + w) / w, 2))) : w; for (let i = -Math.round(k); i <= Math.round(k); i++) p.px(x + i, y - j, Math.abs(i) >= Math.round(k) || j === h - 1 ? c0 : c1); } };
      arco(q[0] - 5, q[1] + 3, 4, 11, tier >= 4 ? GOLD2 : '#5a4630', '#4a2e18'); // puerta
      const L = tier >= 2 ? '#f4c868' : '#1c1a26';
      arco(q[0] + 6, q[1] - 10, 2, 7, '#5a4c3c', L); arco(q[0] - 7, q[1] - 17, 2, 7, '#5a4c3c', L); arco(q[0] + 3, q[1] - 22, 2, 7, '#5a4c3c', L);
      cilindro(p, 0.92, 0.92, 0.72, 37, 40, sc(PI, 0.95), { tapaMat: PI });
      cilindro(p, 0.92, 0.92, 0.6, 40, 44, sc(CO, 0.8), { bandas: [41], tapaMat: CO });
      cilindro(p, 0.92, 0.92, 0.6, 44, 45, CO, { tapa: 'cupula', h: 17, tapaMat: CO, gajos: 5 });
      // la ranura, el telescopio y el brillo de lo que mira
      const c = p.P(0.92, 0.92, 45);
      for (let j = 0; j < 15; j++) { const x = 3 + Math.round(j * 0.12); for (let i = 0; i < 4; i++) p.px(c[0] + x + i - (j > 11 ? 2 : 0), c[1] + 3 - j, i === 0 ? rgb(sc(CO, 0.55)) : '#161a30'); }
      const t0 = [c[0] + 3, c[1] - 3], t1 = [c[0] + 17, c[1] - 15];
      for (let k = -1; k <= 2; k++) p.line([t0[0] + (k > 0 ? 1 : 0), t0[1] + k], [t1[0] + (k > 0 ? 1 : 0), t1[1] + k], ['#fff0b0', '#e8bc58', '#c08c34', '#7e5a20'][k + 1]);
      p.line([t0[0] + 8, t0[1] - 8], [t0[0] + 10, t0[1] - 4], '#6a4a1c'); rect(p, t1[0] - 1, t1[1] - 2, 3, 6, '#8a6424'); rect(p, t1[0] + 1, t1[1] - 1, 2, 4, '#bfe8ff');
      brilla(p, t1[0] + 3, t1[1] - 2, 0, '#e8f8ff');
      p.box(1.62, 0.72, 0.26, 0.26, 3, 8, 'stone', 'stone', 'paving'); // esfera armilar: sus anillos giran
      const e = p.P(1.75, 0.85, 14), g = p.gira * Math.PI;
      for (let a = 0; a < 26; a++) { const t = (a / 26) * Math.PI * 2; p.px(e[0] + Math.cos(t) * 5, e[1] + Math.sin(t) * 5, '#c89a3c'); p.px(e[0] + Math.cos(t) * 5 * Math.cos(g), e[1] + Math.sin(t) * 5, '#f0cc58'); }
      rect(p, e[0] - 1, e[1] - 1, 2, 2, '#5aa0e0'); p.line([e[0], e[1] + 5], [e[0], e[1] + 7], '#7a5a24');
      p.flag(0.25, 1.75, 3, col, 16);
    },
    sanctum(p) {
      p.box(0, 0, 3, 3, 0, 3, 'marbleS', 'marbleS', 'paving');
      p.box(0.35, 0.35, 2.3, 2.3, 3, 5, 'marbleS', 'marbleS', 'marbleS');
      for (const [x, y] of [[0.45, 0.45], [2.25, 0.45], [0.45, 2.25], [2.25, 2.25]]) {
        p.box(x, y, 0.3, 0.3, 5, 26, 'marbleS');
        p.box(x - 0.05, y - 0.05, 0.4, 0.4, 26, 29, 'marbleS', 'marbleS', 'gilt');
      }
      // gran cristal en el centro
      const c = p.P(1.5, 1.5, 5), top = [c[0], c[1] - 34];
      p.fill([top, [c[0] + 9, c[1] - 14], [c[0], c[1]], [c[0] - 9, c[1] - 14]], '#8ae0f0');
      p.fill([top, [c[0] + 9, c[1] - 14], [c[0], c[1]]], '#3a9ac0');
      p.fill([top, [c[0] - 3, c[1] - 16], [c[0], c[1] - 4], [c[0] - 9, c[1] - 14]], '#c8f4ff');
      for (const [dx, dy, k] of [[-12, -30, 0], [12, -24, 0.3], [-15, -8, 0.6], [14, -40, 0.8], [0, -44, 0.45], [-3, -18, 0.15], [4, -11, 0.7]]) brilla(p, c[0] + dx, c[1] + dy, k, '#e8fbff');
      // cristales chicos
      for (const [x, y] of [[0.9, 2.0], [2.1, 1.0]]) { const s = p.P(x, y, 5); p.fill([[s[0], s[1] - 9], [s[0] + 3, s[1] - 3], [s[0], s[1]], [s[0] - 3, s[1] - 3]], '#8ae0f0'); }
    },
    runeforge(p, col, m) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.3, y: 0.3, w: 1.6, h: 2.3 };
      p.box(b.x, b.y, b.w, b.h, 2, 18, '#4a4650', '#3a3640', '#5a5660');
      p.quad(b, 'L', 0.35, 1.2, 2, 11, '#1a1014'); horno(p, b, 'L', 0.48, 1.07, 2, 9);
      // runas brillantes en los muros
      for (const [u, z] of [[0.3, 14], [0.9, 15], [1.4, 13]]) { const r = p.wp(b, 'R', u, z); const v = Math.sin(p.gira * Math.PI * 2 + u * 5) > 0; p.px(r[0], r[1], v ? '#d8b4ff' : '#8a58d8'); p.px(r[0] + 1, r[1] - 1, v ? '#d8b4ff' : '#8a58d8'); p.px(r[0], r[1] - 2, v ? '#ffffff' : '#b890f0'); }
      for (const u of [0.25, 1.4]) { const r = p.wp(b, 'L', u, 14); p.px(r[0], r[1], '#6ae8ff'); p.px(r[0] + 1, r[1] + 1, '#6ae8ff'); }
      p.roof(b.x, b.y, b.w, b.h, 18, 8, 'slate', 0.3, 0.15, 'y');
      p.box(0.5, 1.9, 0.5, 0.5, 18, 36, '#4a4650', '#3a3640', '#2a2630'); m.smoke.push(p.P(0.75, 2.15, 36));
      // yunque y canal de fuego
      p.box(2.2, 1.0, 0.5, 0.3, 0, 4, '#3a3a40', '#2a2a30', '#3a3a40');
      p.box(2.1, 0.95, 0.7, 0.4, 4, 7, '#6a6c78', '#4a4c58', '#9a9ca8');
      p.box(2.1, 2.1, 0.7, 0.6, 0, 2, '#3a3640', '#2a2630', '#ff8a2a');
      const lv = p.P(2.45, 2.4, 2); for (let i = 0; i < 5; i++) { const q = (p.gira + i / 5) % 1; p.px(lv[0] - 6 + i * 3, lv[1] + Math.round(Math.sin(i * 2) * 2), q < 0.35 ? '#fff6c0' : q < 0.7 ? '#ffd050' : '#ff9a34'); }
      p.flag(2.85, 0.2, 0, col, 20);
    },
    dragontower(p, col) {
      p.box(0, 0, 2, 2, 0, 4, 'slate', 'slate', 'paving');
      const t = { x: 0.3, y: 0.3, w: 1.4, h: 1.4 };
      p.box(t.x, t.y, t.w, t.h, 4, 58, 'slate');
      p.win(t, 'L', 0.7, 20, 0.25, 8); p.win(t, 'R', 0.7, 34, 0.25, 8); p.win(t, 'L', 0.7, 44, 0.2, 5);
      p.door(t, 'L', 0.7, 0.45, 10, 4);
      p.box(0.15, 0.15, 1.7, 1.7, 58, 62, 'slate', 'slate', 'paving');
      for (const [x, y] of [[0.15, 0.15], [0.85, 0.15], [1.55, 0.15], [0.15, 0.85], [0.15, 1.55]]) p.box(x, y, 0.3, 0.3, 62, 66, 'slate', 'slate', 'slate');
      // el dragón posado en la almena (pk-50: con volumen y alas de membrana, fauna.js)
      if (PK.Fauna) { const dr = PK.Fauna.dragon(); p.img(dr.c, dr.patas[0], dr.patas[1], 1.0, 1.0, 64); p.flag(0.25, 1.75, 66, col, 12); return; }
      const R = '#b8302a', Rd = '#7a1a16', Rl = '#e8604a';
      p.box(0.7, 0.8, 0.7, 0.4, 62, 68, R, Rd, Rl);
      p.box(1.3, 0.9, 0.25, 0.2, 66, 74, R, Rd, Rl);
      p.box(1.4, 0.85, 0.4, 0.28, 74, 78, R, Rd, Rl);
      const e = p.P(1.75, 0.9, 77); p.px(e[0], e[1], '#ffe070');
      const w1 = p.P(0.9, 0.8, 68), w2 = p.P(1.1, 0.9, 68);
      p.fill([w1, [w1[0] - 14, w1[1] - 18], [w1[0] - 6, w1[1] - 4], [w1[0] - 10, w1[1] - 2]], Rd);
      p.fill([w2, [w2[0] + 4, w2[1] - 20], [w2[0] + 10, w2[1] - 8], [w2[0] + 6, w2[1] - 2]], R);
      p.line(p.P(0.7, 1.0, 64), p.P(0.2, 1.6, 58), Rd); p.line(p.P(0.7, 1.05, 63), p.P(0.25, 1.65, 57), R);
      p.flag(0.25, 1.75, 66, col, 12);
    },
    // H4 (pk-17)
    herbolario(p, col) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.9, 0.3);
      const b = { x: 0.2, y: 0.2, w: 1.2, h: 1.1 };
      p.box(b.x, b.y, b.w, b.h, 0, 14, 'plaster');
      p.timber(b, 'L', 0, 14, 3); p.timber(b, 'R', 0, 14, 3);
      p.door(b, 'L', 0.6, 0.35, 8, 0); p.win(b, 'R', 0.55, 7, 0.3, 4);
      p.roof(b.x, b.y, b.w, b.h, 14, 10, 'thatch', 0.1, 0.15, 'x');
      // huerto de hierbas y un caldero
      for (let i = 0; i < 3; i++) { p.box(0.2 + i * 0.4, 1.55, 0.3, 0.3, 0, 2, 'soil', 'soil', '#3a7a3a'); const h = p.P(0.35 + i * 0.4, 1.7, 3); p.px(h[0], h[1] - 1, ['#9ae070', '#e070c0', '#70c0e0'][i]); }
      p.box(1.55, 0.6, 0.35, 0.35, 0, 5, '#2a2a30', '#1a1a20', '#4ac070');
      const c = p.P(1.72, 0.78, 6); for (let i = 0; i < 4; i++) { const q = (p.gira + i / 4) % 1; p.px(c[0] + Math.sin(i * 2.3 + q * 3) * 3, c[1] - q * 11, q < 0.4 ? '#7af08a' : q < 0.75 ? '#a8ffb0' : '#d8ffdc'); }
      p.flag(1.4, 0.2, 14, col, 8);
    },
    titanforge(p, col, m) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.3, y: 0.3, w: 1.8, h: 1.8 };
      p.box(b.x, b.y, b.w, b.h, 2, 22, 'rock', 'rock', 'rock');
      p.quad(b, 'L', 0.5, 1.3, 2, 14, '#1a1010'); horno(p, b, 'L', 0.63, 1.17, 2, 11);
      p.roof(b.x, b.y, b.w, b.h, 22, 8, 'slate', 0.3, 0.2, 'y');
      p.box(1.6, 0.4, 0.4, 0.4, 22, 42, 'rock', 'rock', '#2a2020'); m.smoke.push(p.P(1.8, 0.6, 42));
      // el yunque de hueso de titán
      p.box(2.25, 1.6, 0.6, 0.35, 0, 5, '#d8d0b8', '#a8a088', '#f2ead4');
      p.box(2.15, 1.55, 0.8, 0.45, 5, 9, '#e8e0cc', '#b8b098', '#fffaea');
      const k = p.P(2.55, 1.75, 10); if (p.on) for (let i = 0; i < 6; i++) { const q = (p.gira + 0.02 * i) % 1, a = -0.35 - i * 0.48; if (q < 0.55) p.px(k[0] + Math.cos(a) * q * 16, k[1] + Math.sin(a) * q * 13 + q * q * 12, q < 0.25 ? '#fff0a0' : '#ffa030'); }
      p.flag(2.85, 2.7, 0, col, 20);
    },
    // pk-100: un faro de verdad: torre que se afina, franjas de azulejo, balcón con baranda y la linterna de cristal con el
    // haz dando vueltas.
    faro(p, col, m, tier) {
      const B = [232, 230, 222], A = [44, 108, 146];
      p.box(0, 0, 2, 2, 0, 3, 'stone', 'stone', 'paving');
      cilindro(p, 1, 1, 0.8, 3, 7, [140, 134, 124], { bandas: [5], tapaMat: [172, 166, 154] });
      const tr = [[7, 18, 0.62, B], [18, 28, 0.575, A], [28, 38, 0.53, B], [38, 47, 0.485, A], [47, 57, 0.44, B]];
      for (const [z0, z1, r, c] of tr) cilindro(p, 1, 1, r, z0, z1, c, { bandas: [z0 + 5], tapaMat: c });
      const q = p.P(1, 1, 0);
      for (let j = 0; j < 11; j++) { const w = j > 7 ? 3 : 4; for (let i = -w; i <= w; i++) p.px(q[0] - 3 + i, q[1] + 1 - j, Math.abs(i) === w || j === 10 ? (tier >= 4 ? GOLD2 : '#6a5a48') : '#3e2614'); }
      for (const [x, z] of [[4, 24], [-4, 34], [3, 44]]) { rect(p, q[0] + x - 1, q[1] - z, 3, 5, '#26384a'); rect(p, q[0] + x, q[1] - z + 1, 1, 3, '#ffd878'); }
      cilindro(p, 1, 1, 0.64, 57, 60, [204, 200, 190], { tapaMat: [220, 216, 206] }); // balcón
      const c = p.P(1, 1, 60), l = p.P(1, 1, 61);
      cilindro(p, 1, 1, 0.36, 60, 63, [60, 66, 80], { tapaMat: [80, 88, 104] });
      // linterna: el haz pasa de un lado al otro y, al mirar al frente, encandila
      const g = p.gira * Math.PI * 2, bx = Math.sin(g) * 7, frente = Math.cos(g) > 0;
      for (let j = 3; j < 13; j++) for (let i = -8; i <= 8; i++) { const d = Math.abs(i - bx), y = l[1] - j + Math.round(3.6 * Math.sqrt(1 - (i / 8.4) * (i / 8.4))); p.px(l[0] + i, y, i % 4 === 0 ? '#3c4a58' : frente && d < 2.5 ? '#ffffff' : d < 5 ? '#fff2b0' : '#a8ece4'); }
      if (frente) for (let k = 2; k < 9; k++) { const x = l[0] + bx * (1 + k * 0.16), y = l[1] - 6; if (k % 2 === 0) p.px(x, y, '#fff8d0'); }
      cilindro(p, 1, 1, 0.4, 73, 74, [44, 108, 146], { tapa: 'cupula', h: 8, tapaMat: tier >= 4 ? [214, 170, 64] : [64, 142, 130], gajos: 4 });
      const t = p.P(1, 1, 82); p.line(t, [t[0], t[1] - 4], GOLD2); p.px(t[0], t[1] - 5, GOLD);
      for (let a = 0; a < 22; a++) { const t2 = (a / 22) * Math.PI * 2, x = c[0] + Math.cos(t2) * 13.5, y = c[1] + Math.sin(t2) * 6.7; if (Math.sin(t2) < -0.2) continue; if (a % 2 === 0) rect(p, x, y - 4, 1, 4, '#e8e4d8'); p.px(x, y - 4, '#ffffff'); }
      p.flag(0.2, 1.8, 3, col, 13);
    },
    library(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.3, y: 0.3, w: 2.4, h: 2.4 };
      p.box(b.x, b.y, b.w, b.h, 2, 21, 'stone');
      p.win(b, 'L', 0.5, 8, 0.28, 9); p.win(b, 'L', 1.9, 8, 0.28, 9);
      p.win(b, 'R', 0.5, 8, 0.28, 9); p.win(b, 'R', 1.2, 8, 0.28, 9); p.win(b, 'R', 1.9, 8, 0.28, 9);
      p.door(b, 'L', 1.2, 0.5, 10, 2);
      p.quad(b, 'L', 1.05, 1.35, 14, 18, '#d8b850');
      p.roof(b.x, b.y, b.w, b.h, 21, 16, 'slate', 0.35, 0.28, 'x');
      if (tier >= 3) { // linterna con cúpula sobre el tejado (desde el nivel 10)
        const l = { x: 1.25, y: 1.25, w: 0.5, h: 0.5 };
        p.box(l.x, l.y, l.w, l.h, 33, 42, 'plaster');
        p.win(l, 'L', 0.25, 35, 0.2, 5); p.win(l, 'R', 0.25, 35, 0.2, 5);
        p.roof(l.x, l.y, l.w, l.h, 42, 9, tier >= 4 ? 'gilt' : 'slate', 0.01, 0.08, 'x');
      }
    },
    // G5 (pk-62): el Fuerte fronterizo. Un recinto de piedra con cuatro torreones y una torre del homenaje con su bandera.
    fuerte(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      p.box(0.2, 0.2, 2.6, 2.6, 2, 14, 'stone', 'stone', 'paving'); // el recinto
      const b = { x: 0.2, y: 0.2, w: 2.6, h: 2.6 };
      p.door(b, 'L', 1.3, 0.7, 9, 2);
      p.quad(b, 'R', 0.9, 1.0, 6, 10, '#141018'); p.quad(b, 'R', 1.7, 1.8, 6, 10, '#141018');
      for (let i = 0; i < 6; i++) { p.box(0.2 + i * 0.47, 2.62, 0.22, 0.18, 14, 17, 'stone'); p.box(2.62, 0.2 + i * 0.47, 0.18, 0.22, 14, 17, 'stone'); } // almenas del frente
      for (const [x, y] of [[0, 0], [2.3, 0], [0, 2.3], [2.3, 2.3]]) { // torreones
        p.box(x, y, 0.7, 0.7, 0, 24, 'stone', 'stone', 'paving');
        for (const [dx, dy] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]]) p.box(x + dx, y + dy, 0.2, 0.2, 24, 27, 'stone');
      }
      const k = { x: 0.95, y: 0.95, w: 1.1, h: 1.1 }; // torre del homenaje
      p.box(k.x, k.y, k.w, k.h, 14, tier >= 2 ? 40 : 34, 'stone');
      const h = tier >= 2 ? 40 : 34;
      p.quad(k, 'L', 0.45, 0.6, h - 14, h - 7, '#141018'); p.quad(k, 'R', 0.45, 0.6, h - 12, h - 5, '#141018');
      p.quad(k, 'L', 0.15, 0.32, 16, h - 16, col); p.quad(k, 'R', 0.78, 0.95, 16, h - 16, col);
      if (tier >= 3) { p.roof(k.x, k.y, k.w, k.h, h, 12, tier >= 4 ? 'gilt' : 'slate', 0.01, 0.08, 'x'); p.flag(1.5, 1.5, h + 12, col, 9); }
      else { for (const [dx, dy] of [[0, 0], [0.45, 0], [0.9, 0], [0, 0.45], [0, 0.9], [0.9, 0.45], [0.45, 0.9], [0.9, 0.9]]) p.box(k.x + dx, k.y + dy, 0.2, 0.2, h, h + 3, 'stone'); p.flag(1.5, 1.5, h, col, 14); }
    },
    tower(p, col, m, tier) {
      const b = { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
      p.box(b.x, b.y, b.w, b.h, 0, 32, 'stone');
      p.quad(b, 'L', 0.36, 0.48, 14, 21, '#141018'); p.quad(b, 'R', 0.36, 0.48, 18, 25, '#141018');
      if (tier >= 2) p.box(0.02, 0.02, 0.96, 0.96, 20, 22, 'stone', 'stone', 'stone'); // cornisa intermedia
      p.box(0, 0, 1, 1, 32, 35, 'stone', 'stone', 'paving');
      for (const [x, y] of [[0, 0], [0.4, 0], [0, 0.4], [0.8, 0], [0, 0.8], [0.8, 0.4], [0.4, 0.8], [0.8, 0.8]]) p.box(x, y, 0.2, 0.2, 35, 39, 'stone', 'stone', 'stone');
      if (tier >= 3) { // chapitel cónico (desde el nivel 10)
        p.roof(0.15, 0.15, 0.7, 0.7, 39, 15, tier >= 6 ? 'verdigris' : tier >= 5 ? 'glaze' : tier >= 4 ? 'gilt' : 'slate', 0.01, 0.06, 'x');
        p.flag(0.5, 0.5, 54, col, 7);
      } else p.flag(0.5, 0.5, 35, col, 14);
    },
    // Salón del Consejo: sala con entramado, estandartes del reino y una linterna con su bandera sobre el tejado.
    consejo(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.3, y: 0.3, w: 2.4, h: 2.4 };
      p.box(b.x, b.y, b.w, b.h, 2, 9, 'stone');
      p.box(b.x, b.y, b.w, b.h, 9, 19, 'plaster');
      p.timber(b, 'L', 9, 19, 5); p.timber(b, 'R', 9, 19, 5);
      p.door(b, 'L', 1.2, 0.55, 10, 2);
      p.win(b, 'R', 0.6, 11, 0.3, 6); p.win(b, 'R', 1.8, 11, 0.3, 6);
      p.quad(b, 'L', 0.3, 0.55, 4, 17, col); p.quad(b, 'L', 1.85, 2.1, 4, 17, col);
      p.quad(b, 'L', 0.38, 0.47, 12, 15, [232, 192, 80]); p.quad(b, 'L', 1.93, 2.02, 12, 15, [232, 192, 80]);
      p.roof(b.x, b.y, b.w, b.h, 19, 13, tier >= 4 ? 'glaze' : 'slate', 0.3, 0.25, 'x');
      const l = { x: 1.15, y: 1.15, w: 0.7, h: 0.7 };
      p.box(l.x, l.y, l.w, l.h, 27, 35, 'plaster');
      p.win(l, 'L', 0.35, 29, 0.22, 5); p.win(l, 'R', 0.35, 29, 0.22, 5);
      p.roof(l.x, l.y, l.w, l.h, 35, 10, tier >= 3 ? 'gilt' : 'tile', 0.01, 0.1, 'x');
      p.flag(1.5, 1.5, 45, col, 10);
    },
    guild(p) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.25, y: 0.25, w: 2.5, h: 2.5 };
      p.box(b.x, b.y, b.w, b.h, 2, 10, 'stone');
      p.box(b.x, b.y, b.w, b.h, 10, 20, 'plaster');
      p.timber(b, 'L', 10, 20, 4); p.timber(b, 'R', 10, 20, 4);
      p.door(b, 'L', 1.25, 0.7, 9, 2);
      p.win(b, 'R', 0.6, 13, 0.3, 5); p.win(b, 'R', 1.9, 13, 0.3, 5);
      const pur = [106, 58, 150], gold = [220, 180, 70];
      p.quad(b, 'L', 0.35, 0.65, 4, 17, pur); p.quad(b, 'L', 1.85, 2.15, 4, 17, pur);
      p.quad(b, 'L', 0.45, 0.55, 10, 13, gold); p.quad(b, 'L', 1.95, 2.05, 10, 13, gold);
      const r = p.roof(b.x, b.y, b.w, b.h, 20, 15, 'tile', 0.5, 0.25, 'y');
      p.flag(r[3][0], r[3][1], 35, pur, 12);
    },
    // pk-100: alto horno de piedra con zunchos de hierro, boca al rojo, el canal por donde corre el metal hasta los moldes,
    // el fuelle en su cobertizo y el montón de mineral.
    smelter(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 1, 'stone', 'stone', 'paving');
      // cobertizo del fuelle, atrás a la derecha
      const c = { x: 1.75, y: 0.3, w: 1.05, h: 1.2 };
      p.box(c.x, c.y, c.w, 0.1, 1, 13, 'plank'); for (const [x, y] of [[c.x, c.y + c.h - 0.1], [c.x + c.w - 0.1, c.y + c.h - 0.1], [c.x + c.w - 0.1, c.y]]) p.post(x, y, 13);
      const inf = p.on ? 0.5 + 0.5 * Math.sin(p.gira * Math.PI * 2) : 0.3; // el fuelle respira
      p.box(1.95, 0.75, 0.6, 0.4, 1, 3, 'darkwood', 'darkwood', 'darkwood');
      p.box(1.98, 0.78, 0.54, 0.34, 3, 5 + inf * 4, [150, 72, 48], [118, 52, 36], [176, 92, 62]);
      p.box(1.95, 0.75, 0.6, 0.4, 5 + inf * 4, 6.5 + inf * 4, 'plank', 'darkwood', 'plank');
      p.roof(c.x, c.y, c.w, c.h, 13, 7, 'slate', 0.4, 0.14, 'x');
      // el horno
      const PI = tier >= 3 ? [214, 210, 198] : [140, 132, 122];
      cilindro(p, 0.95, 0.95, 0.72, 1, 20, PI, { bandas: [5, 9, 13, 17], tapaMat: sc(PI, 0.8) });
      cilindro(p, 0.95, 0.95, 0.56, 20, 34, sc(PI, 0.95), { bandas: [24, 28, 32], tapaMat: sc(PI, 0.8) });
      for (const [r, z] of [[0.735, 11], [0.735, 19], [0.575, 30]]) cilindro(p, 0.95, 0.95, r, z, z + 1.6, tier >= 4 ? [214, 170, 64] : [70, 72, 82], { tapa: 'nada' });
      cilindro(p, 0.95, 0.95, 0.4, 34, 46, [96, 88, 86], { bandas: [38, 42], tapaMat: [112, 104, 100] }); cilindro(p, 0.95, 0.95, 0.3, 45, 46, [96, 88, 86], { tapaMat: p.on ? [255, 150, 50] : [36, 28, 28] });
      if (p.on) { const t = p.P(0.95, 0.95, 46); llama(p, t[0], t[1] + 1, 4, 7, 1); }
      m.smoke.push(p.P(0.95, 0.95, 50));
      // la boca: arco al rojo en la cara de adelante
      const q = p.P(0.95, 0.95, 0), bx = q[0] - 1, by = q[1] + 13;
      for (let j = 0; j < 12; j++) { const w = j < 7 ? 6 : Math.round(6 * Math.sqrt(1 - Math.pow((j - 6) / 6, 2))); for (let i = -w - 1; i <= w + 1; i++) p.px(bx + i, by - j, Math.abs(i) > w - 1 || j > 10 ? '#4a4640' : p.on ? '#7a2008' : '#1c1412'); }
      if (p.on) { llama(p, bx - 2, by - 1, 3, 9, 0); llama(p, bx + 2, by - 1, 3, 8, 3); }
      // canal de colada y moldes: el metal corre hacia el frente
      const met = t => (!p.on ? (t % 3 ? '#4a4650' : '#5e5a66') : ['#fff2a8', '#ffc648', '#ff9226', '#f06a1c'][Math.floor((((t / 5 - p.gira * 2) % 1) + 1) * 4) % 4]);
      p.box(1.2, 1.72, 0.32, 1.12, 1, 3, [92, 84, 78], [70, 62, 58], [104, 96, 90]);
      const a0 = p.P(1.36, 1.72, 3), a1 = p.P(1.36, 2.75, 3), n = Math.abs(a1[1] - a0[1]) * 2;
      for (let i = 0; i <= n; i++) for (let j = -1; j <= 1; j++) p.px(a0[0] + ((a1[0] - a0[0]) * i) / n + j, a0[1] + ((a1[1] - a0[1]) * i) / n, j === 1 && !p.on ? '#3a363e' : met(i + Math.abs(j)));
      for (let k = 0; k < 3; k++) { const x = 0.25 + k * 0.32; p.box(x, 2.25, 0.24, 0.5, 1, 2.6, [92, 84, 78], [70, 62, 58], p.on && k !== Math.floor(p.f / 3) % 3 ? [255, 160, 60] : [120, 124, 136]); }
      // mineral esperando y lingotes listos
      for (const [x, y, z, r, k] of [[2.2, 2.1, 0, 4, 0], [2.6, 1.95, 0, 4, 1], [2.45, 2.45, 0, 4, 0], [2.72, 2.3, 0, 3, 1], [2.45, 2.15, 5, 4, 0]]) { const t = p.P(x, y, z + 1); bola(p, t[0], t[1] - r, r, k ? [126, 116, 112] : [170, 92, 60]); p.px(t[0] + 1, t[1] - r, '#e8a070'); }
      if (tier >= 1) for (let k = 0; k < 3; k++) p.box(1.75 + (k % 2) * 0.26, 2.62, 0.2, 0.3, 1 + (k >> 1) * 2.4, 3 + (k >> 1) * 2.4, [176, 182, 196], [130, 136, 150], [220, 226, 238]);
      p.flag(2.8, 0.35, 13, col, 13);
    },
    // pk-100: herrería abierta: fogón de piedra con campana, el yunque con la pieza al rojo y el martillo golpeando, barril
    // de temple y armas colgadas.
    forge(p, col, m, tier) {
      p.box(0, 0, 2, 2, 0, 1, 'stone', 'stone', 'paving');
      p.box(0.08, 0.08, 1.84, 0.12, 1, 17, 'stone'); p.box(0.08, 0.08, 0.12, 1.1, 1, 17, 'stone');
      // fogón con brasas
      p.box(0.3, 0.3, 0.75, 0.6, 1, 7, 'stone', 'stone', p.on ? [190, 60, 20] : [52, 44, 42]);
      const q = p.P(0.68, 0.6, 7);
      if (p.on) { llama(p, q[0] - 3, q[1] + 1, 3, 8, 0); llama(p, q[0] + 3, q[1] + 1, 3, 9, 2); } else for (let i = -4; i < 5; i += 2) p.px(q[0] + i, q[1], '#7a3018');
      // armas en la pared del fondo
      for (let i = 0; i < 3; i++) { const a = p.P(1.3 + i * 0.18, 0.2, 13); p.line(a, [a[0], a[1] + 7], '#c8ccd6'); p.line([a[0] - 1, a[1] + 5], [a[0] + 1, a[1] + 5], '#c89a3c'); }
      p.box(1.76, 1.1, 0.12, 0.12, 1, 17, 'darkwood'); p.box(0.1, 1.1, 0.12, 0.12, 1, 17, 'darkwood');
      p.box(0.42, 0.34, 0.42, 0.42, 14, 34, 'stone', 'stone', '#1c1614'); m.smoke.push(p.P(0.63, 0.55, 35));
      const te = { x: 0.08, y: 0.08, w: 1.84, h: 1.14 };
      p.roof(te.x, te.y, te.w, te.h, 17, 10, 'tile', 0.62, 0.12, 'x');
      p.box(0.44, 0.36, 0.38, 0.38, 25, 35, 'stone', 'stone', '#1c1614');
      // yunque con la pieza al rojo; el martillo cae una vez por vuelta
      p.box(0.95, 1.45, 0.3, 0.24, 1, 5, 'bark', 'bark', 'logend');
      p.box(0.98, 1.5, 0.24, 0.14, 5, 6, [60, 62, 72], [44, 46, 54], [84, 88, 100]); p.box(0.84, 1.46, 0.54, 0.22, 6, 9, [74, 78, 90], [50, 52, 62], [142, 148, 164]);
      const y = p.P(1.12, 1.57, 9);
      if (p.on) {
        p.line([y[0] - 4, y[1] - 2], [y[0] + 3, y[1] + 1], '#ff8a2a'); p.line([y[0] - 1, y[1] - 1], [y[0] + 2, y[1]], '#ffe890');
        const g = p.f, alto = [11, 13, 14, 13, 8, 2, 4, 8][g], hx = y[0] + 2, hy = y[1] - 1 - alto; // martillo
        p.line([hx + 1, hy], [hx + 8, hy - 2 + (alto < 6 ? 2 : 0)], '#8a5a30'); rect(p, hx - 1, hy - 1, 3, 4, '#4a4e5a'); rect(p, hx - 1, hy - 1, 3, 1, '#a8b0c0');
        if (g === 5 || g === 6) for (let i = 0; i < 7; i++) { const a = -0.3 - i * 0.42, d = g === 5 ? 4 : 8; p.px(y[0] + 1 + Math.cos(a) * d, y[1] - 1 + Math.sin(a) * d * 0.8 + (g === 6 ? 2 : 0), i % 2 ? '#ffe070' : '#ff9a30'); }
      } else p.line([y[0] - 4, y[1] - 2], [y[0] + 3, y[1] + 1], '#5a5e6a');
      cilindro(p, 1.62, 1.6, 0.17, 1, 8, [122, 80, 46], { bandas: [3, 6], tapaMat: [70, 130, 176] });
      if (tier >= 1) { p.box(0.2, 1.55, 0.5, 0.14, 1, 3, 'darkwood', 'darkwood', 'darkwood'); for (let i = 0; i < 3; i++) { const a = p.P(0.28 + i * 0.16, 1.62, 3); p.line(a, [a[0], a[1] - 8], '#7a5030'); p.line([a[0], a[1] - 8], [a[0], a[1] - 11], '#d0d4de'); } }
      p.flag(1.82, 1.16, 17, col, 11);
    },
    // pk-100: galpón de carga. Techo a dos aguas, portón abierto con la mercadería adentro, un aparejo que sube y baja un
    // cajón desde el altillo, y el patio lleno: cajones, barriles y sacos.
    warehouse(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.3, y: 0.2, w: 1.75, h: 2.1 }, CAJ = [178, 130, 76], cajon = (x, y, s, z, a, c) => {
        c = c || CAJ;
        p.box(x, y, s, s, z, z + a, c, sc(c, 0.95), sc(c, 1.08));
        const L = { x, y, w: s, h: s }, k = rgb(sc(c, 0.58));
        for (const S2 of ['L', 'R']) { p.line(p.wp(L, S2, 0, z + a - 1), p.wp(L, S2, s, z + a - 1), k); p.line(p.wp(L, S2, 0, z), p.wp(L, S2, s, z), k); p.line(p.wp(L, S2, 0.02, z), p.wp(L, S2, s - 0.02, z + a - 1), k); }
      };
      p.box(b.x, b.y, b.w, b.h, 2, 6, 'stone');
      p.box(b.x, b.y, b.w, b.h, 6, 18, 'plank');
      p.timber(b, 'R', 6, 18, 4);
      dosAguas(p, b, 18, 15, 'tile', 'plank', { alero: 0.14 });
      // portón abierto: hojas a los costados y adentro la mercadería apilada
      p.quad(b, 'L', 0.42, 1.33, 2, 15, '#1a1009');
      for (const [u, z, w, h, c] of [[0.5, 2, 0.24, 4, '#a87a44'], [0.76, 2, 0.26, 5, '#8a6236'], [1.04, 2, 0.22, 4, '#c89c5c'], [0.6, 7, 0.24, 3, '#b88a50']]) { p.quad(b, 'L', u, u + w, z, z + h, c); p.quad(b, 'L', u, u + w, z + h - 1, z + h, '#d8b074'); }
      p.quad(b, 'L', 0.12, 0.42, 2, 15, 'darkwood', 1.05); p.quad(b, 'L', 1.33, 1.63, 2, 15, 'darkwood', 0.9);
      for (const u of [0.12, 1.33]) { p.line(p.wp(b, 'L', u, 3), p.wp(b, 'L', u + 0.3, 14), '#4a2f1c'); p.line(p.wp(b, 'L', u, 14), p.wp(b, 'L', u + 0.3, 3), '#4a2f1c'); }
      p.quad(b, 'L', 0.7, 1.05, 19, 26, '#1a1009'); // altillo
      p.quad(b, 'R', 1.35, 1.6, 8, 16, col); p.quad(b, 'R', 1.35, 1.6, 9, 10, GOLD2);
      // aparejo: viga que sobresale del hastial, cuerda y cajón que sube y baja
      const y1 = b.y + b.h, vig = p.P(b.x + b.w / 2, y1 + 0.5, 28);
      p.line(p.P(b.x + b.w / 2, y1, 28), vig, '#3a2414'); p.line(p.P(b.x + b.w / 2, y1, 27), [vig[0], vig[1] + 1], '#5a3c22');
      const z = 9 + 6 * (0.5 - 0.5 * Math.cos(p.gira * Math.PI * 2));
      p.line([vig[0], vig[1] + 1], p.P(b.x + b.w / 2, y1 + 0.5, z + 5), '#d8c49a');
      cajon(b.x + b.w / 2 - 0.13, y1 + 0.37, 0.26, z, 5, [206, 158, 96]);
      // patio de carga
      cajon(2.3, 0.3, 0.5, 2, 8); cajon(2.38, 0.36, 0.36, 10, 6, [200, 152, 92]); cajon(2.35, 0.95, 0.42, 2, 7, [160, 112, 62]);
      for (const [x, y] of [[2.45, 1.62], [2.72, 1.9], [2.38, 2.02]]) cilindro(p, x, y, 0.15, 2, 9, [140, 92, 52], { bandas: [4, 7], tapaMat: [176, 126, 78] });
      for (const [x, y, dz] of [[2.05, 2.62, 0], [2.4, 2.6, 0], [2.22, 2.58, 4]]) { const q = p.P(x, y, 2 + dz); bola(p, q[0], q[1] - 3, 3, [214, 192, 146]); p.px(q[0], q[1] - 7, '#8a7048'); }
      if (tier >= 1) cajon(0.12, 2.5, 0.34, 2, 6);
      if (tier >= 2) { cajon(0.5, 2.6, 0.28, 2, 5, [196, 148, 88]); cajon(0.16, 2.54, 0.26, 8, 5, [206, 158, 96]); }
    },
    // pk-83: Taller del Hachero. Cabaña de troncos con techo de tablas, tajo con un hacha clavada, piedra de afilar en su
    // caballete y hachas colgadas al frente. Por nivel: leña apilada (tier 1) y un banco de sierra con su sierra (tier 2+).
    hachero(p, col, m, tier) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.9, 0.5);
      const b = { x: 0.15, y: 0.15, w: 1.25, h: 1.25 };
      p.box(b.x, b.y, b.w, b.h, 0, 10, 'bark', 'bark', 'bark');
      for (let z = 2; z < 10; z += 2.5) { p.line(p.P(b.x, b.y + b.h, z), p.P(b.x + b.w, b.y + b.h, z), '#4e3420'); p.line(p.P(b.x + b.w, b.y, z), p.P(b.x + b.w, b.y + b.h, z), '#4e3420'); }
      p.door(b, 'L', 0.6, 0.36, 7);
      p.roof(b.x - 0.05, b.y - 0.05, b.w + 0.1, b.h + 0.1, 10, 6, 'thatch', 0.4, 0.18, 'x');
      // hachas colgadas en la pared derecha
      for (const t of [0.35, 0.8]) { const a0 = p.P(b.x + b.w + 0.01, b.y + t, 8), a1 = p.P(b.x + b.w + 0.01, b.y + t, 3); p.line(a0, a1, '#8a5a30'); p.px(a1[0] + 1, a1[1], '#c8ccd4'); p.px(a1[0] + 1, a1[1] - 1, '#9aa0aa'); }
      // tajo con el hacha clavada
      p.box(1.55, 1.5, 0.32, 0.32, 0, 3, 'bark', 'logend', 'logend');
      const h0 = p.P(1.71, 1.66, 3), h1 = p.P(1.85, 1.6, 7);
      p.line(h0, h1, '#8a5a30'); p.px(h0[0], h0[1] - 1, '#c8ccd4'); p.px(h0[0] - 1, h0[1] - 1, '#e4e8ee');
      // piedra de afilar en su caballete
      p.post(1.55, 0.35, 4); p.post(1.85, 0.35, 4);
      const c = p.P(1.7, 0.42, 5);
      p.ctx.fillStyle = '#8c8a86'; p.ctx.fillRect(c[0] - 2, c[1] - 4, 4, 6); p.ctx.fillStyle = '#b2b0aa'; p.ctx.fillRect(c[0] - 1, c[1] - 3, 2, 4);
      if (tier >= 1) logsPile(p, 0.25, 1.55, [2]);
      if (tier >= 2) {
        p.box(1.45, 0.85, 0.5, 0.45, 0, 4, 'plank', 'plank', 'plank');
        const s0 = p.P(1.45, 1.05, 4.5), s1 = p.P(1.95, 1.05, 4.5);
        p.line(s0, s1, '#c8ccd4'); for (let i = 1; i < 5; i++) { const q = p.P(1.45 + i * 0.1, 1.05, 4.5); p.px(q[0], q[1] + 1, '#8a8e96'); }
      }
      p.flag(0.3, 0.3, 17, col, 6);
    },
    // pk-84: Mina Profunda en la superficie. Castillete sobre la boca del pozo con su rueda (polea), la casa del torno y la
    // escombrera, que crece con los pisos. Por nivel: castillete de madera (tier 0–1), con chimenea en la casa del torno
    // (tier 1+), de hierro remachado (tier 2+) y con dos ruedas, la doble jaula (tier 3+).
    mina(p, col, m, tier) {
      p.fill([p.P(0, 0, 0), p.P(4, 0, 0), p.P(4, 3, 0), p.P(0, 3, 0)], 'soil', 0.85, 0.5);
      // escombrera (atrás a la derecha)
      const esc = tier >= 2 ? ['rock', 'stone', 'rock', 'rust', 'stone'] : ['rock', 'stone', 'soil'];
      rockPile(p, 3.0, 0.15, esc);
      if (tier >= 1) rockPile(p, 3.25, 0.85, esc);
      // casa del torno
      const h = { x: 2.1, y: 1.55, w: 1.6, h: 1.25 };
      p.box(h.x, h.y, h.w, h.h, 0, 10, tier >= 2 ? 'stone' : 'plank');
      p.door(h, 'L', 0.55, 0.4, 7);
      p.win(h, 'R', 0.6, 6, 0.3, 3);
      p.roof(h.x, h.y, h.w, h.h, 10, 6, tier >= 1 ? 'tile' : 'thatch', 0.35, 0.18, 'y');
      if (tier >= 1) p.box(3.35, 1.7, 0.22, 0.22, 10, 24, 'stone', 'stone', '#2a2420'); // chimenea de la máquina
      // boca del pozo y rieles hasta el frente
      p.fill([p.P(0.55, 0.55, 0.2), p.P(1.65, 0.55, 0.2), p.P(1.65, 1.55, 0.2), p.P(0.55, 1.55, 0.2)], '#1a1410', 1, 0);
      p.box(0.45, 0.45, 1.3, 0.12, 0, 1.5, 'darkwood'); p.box(0.45, 1.53, 1.3, 0.12, 0, 1.5, 'darkwood');
      for (const x of [0.85, 1.35]) { p.line(p.P(x, 1.65, 0.6), p.P(x, 2.95, 0.6), '#5a5a62'); }
      for (let y = 1.8; y < 2.95; y += 0.3) p.line(p.P(0.75, y, 0.3), p.P(1.45, y, 0.3), '#4a3420');
      p.box(0.8, 2.3, 0.6, 0.45, 0.6, 3.2, 'rust', 'rust', 'rock'); // vagoneta con mineral
      // castillete: cuatro patas inclinadas hacia la rueda
      const pata = tier >= 2 ? '#5c6068' : '#6a4426', pata2 = tier >= 2 ? '#3e4248' : '#4a2e18', alto = 30 + tier * 3;
      const top = [p.P(0.9, 0.9, alto), p.P(1.3, 0.9, alto), p.P(1.3, 1.2, alto), p.P(0.9, 1.2, alto)];
      const base = [p.P(0.5, 0.5, 0), p.P(1.7, 0.5, 0), p.P(1.7, 1.6, 0), p.P(0.5, 1.6, 0)];
      for (let i = 0; i < 4; i++) { p.line(base[i], top[i], i === 2 ? pata2 : pata); p.line([base[i][0] + 1, base[i][1]], [top[i][0] + 1, top[i][1]], pata2); }
      for (let z = 8; z < alto; z += 8) { // travesaños
        const k = z / alto, mid = (a, c) => [Math.round(a[0] + (c[0] - a[0]) * k), Math.round(a[1] + (c[1] - a[1]) * k)];
        const q = [0, 1, 2, 3].map(i => mid(base[i], top[i]));
        p.line(q[0], q[1], pata2); p.line(q[1], q[2], pata2); p.line(q[3], q[0], pata);
      }
      // rueda (polea) arriba, y el cable a la casa del torno
      const ruedas = tier >= 3 ? [[1.0, 1.05], [1.25, 1.05]] : [[1.1, 1.05]];
      for (const [rx, ry] of ruedas) {
        const c = p.P(rx, ry, alto + 4), ctx = p.ctx;
        ctx.strokeStyle = tier >= 2 ? '#8a8e96' : '#3a2a1c'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(c[0], c[1], 5, 0, Math.PI * 2); ctx.stroke();
        const gi = p.gira * Math.PI / 2, gx = Math.cos(gi) * 5, gy = Math.sin(gi) * 5; // pk-100: gira
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(c[0] - gx, c[1] - gy); ctx.lineTo(c[0] + gx, c[1] + gy); ctx.moveTo(c[0] + gy, c[1] - gx); ctx.lineTo(c[0] - gy, c[1] + gx); ctx.stroke();
        const t = p.P(2.3, 1.9, 9);
        p.line([c[0] + 4, c[1] + 2], t, '#2a2420');
      }
      p.flag(1.1, 1.05, alto + 10, col, 6);
    },
    // pk-84: Posada de los Viajeros. Casona de dos pisos con entramado, balcón de madera y un letrero con una llave; al
    // costado, un patio con un abrevadero y una diligencia esperando. Por nivel: un segundo cuerpo (tier 1+) y faroles.
    posada(p, col, m, tier) {
      p.box(0, 0, 3, 3, 0, 1, 'paving', 'paving', 'paving');
      const b = { x: 0.2, y: 0.2, w: 1.9, h: 2.0 };
      p.box(b.x, b.y, b.w, b.h, 1, 9, 'stone');
      p.box(b.x, b.y, b.w, b.h, 9, 19, 'plaster');
      p.timber(b, 'L', 9, 19, 4); p.timber(b, 'R', 9, 19, 4);
      p.door(b, 'L', 1.0, 0.5, 8, 1);
      for (const u of [0.4, 1.6]) p.quad(b, 'L', u - 0.15, u + 0.15, 3, 7, '#f0c060');
      for (const u of [0.5, 1.4]) p.quad(b, 'R', u - 0.14, u + 0.14, 12, 16, '#f0c060');
      p.box(b.x - 0.05, b.y + b.h, b.w + 0.1, 0.22, 9, 10, 'plank', 'plank', 'plank'); // balcón
      for (let i = 0; i < 6; i++) p.post(b.x + 0.1 + i * 0.35, b.y + b.h + 0.12, 3);
      p.roof(b.x, b.y, b.w, b.h, 19, 11, 'tile', 0.5, 0.22, 'x');
      p.box(0.4, 0.4, 0.3, 0.3, 24, 32, 'stone'); m.smoke.push(p.P(0.55, 0.55, 32));
      if (tier >= 1) { const c = { x: 2.2, y: 0.25, w: 0.65, h: 1.2 }; p.box(c.x, c.y, c.w, c.h, 1, 12, 'plaster'); p.timber(c, 'R', 1, 12, 2); p.roof(c.x, c.y, c.w, c.h, 12, 6, 'tile', 0.4, 0.2, 'y'); }
      // patio: abrevadero y diligencia
      p.box(2.3, 1.7, 0.55, 0.25, 0, 2, 'plank', 'plank', '#4a78a8');
      p.box(0.5, 2.45, 1.0, 0.45, 1, 5, 'darkwood', 'darkwood', col ? [col[0], col[1], col[2]] : 'canvasR'); // la diligencia, con el color del reino
      for (const x of [0.65, 1.35]) { const w = p.P(x, 2.92, 1); p.ctx.fillStyle = '#2a1c12'; p.ctx.fillRect(w[0] - 2, w[1] - 2, 4, 4); p.ctx.fillStyle = '#8a6a40'; p.ctx.fillRect(w[0] - 1, w[1] - 1, 2, 2); }
      // letrero con una llave dorada
      const s0 = p.P(b.x + b.w + 0.05, 1.0, 16);
      p.line(s0, [s0[0] + 7, s0[1] - 3], '#3a2414');
      p.ctx.fillStyle = '#3a2414'; p.ctx.fillRect(s0[0] + 3, s0[1] - 2, 8, 6);
      p.ctx.fillStyle = '#e8c060'; p.ctx.fillRect(s0[0] + 5, s0[1] - 1, 4, 1); p.ctx.fillRect(s0[0] + 5, s0[1], 1, 3); p.ctx.fillRect(s0[0] + 8, s0[1], 1, 2);
      if (tier >= 2) for (const x of [0.2, 2.8]) { p.post(x, 2.85, 10); const l = p.P(x + 0.07, 2.92, 10); p.ctx.fillStyle = '#ffd770'; p.ctx.fillRect(l[0] - 1, l[1] - 2, 3, 3); }
    },
    scout(p, col) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.9, 0.5);
      for (let i = 0; i <= 6; i++) p.post(0.1 + i * 0.3, 0.1, 6);
      for (let i = 1; i <= 6; i++) p.post(0.1, 0.1 + i * 0.3, 6);
      const b = { x: 0.5, y: 0.5, w: 0.9, h: 0.9 };
      for (const [x, y] of [[0.5, 0.5], [1.25, 0.5], [0.5, 1.25], [1.25, 1.25]]) p.box(x, y, 0.15, 0.15, 0, 26, 'darkwood');
      p.box(b.x - 0.1, b.y - 0.1, b.w + 0.2, b.h + 0.2, 26, 30, 'plank', 'plank', 'plank');
      p.roof(b.x - 0.15, b.y - 0.15, b.w + 0.3, b.h + 0.3, 30, 8, 'thatch', 0.01, 0.05, 'x');
      p.line(p.P(0.6, 1.3, 2), p.P(1.3, 0.6, 24), '#5a3c22'); p.line(p.P(0.7, 1.3, 2), p.P(1.3, 0.7, 24), '#5a3c22');
      p.box(1.55, 1.5, 0.35, 0.25, 0, 3, '#7a6a4a', '#5a4a34', '#9a8a64');
      p.flag(1.0, 1.0, 34, col, 9);
    },
    // pk-100: casa de los copistas: planta baja de piedra, el piso alto con un ventanal de arco iluminado donde trabaja un
    // escriba, pergaminos secándose en una cuerda, el letrero de la pluma y libros en la entrada.
    scriptorium(p, col, m, tier) {
      p.box(0, 0, 2, 2, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.15, y: 0.15, w: 1.25, h: 1.35 }, a = { x: 0.1, y: 0.1, w: 1.35, h: 1.45 };
      p.box(b.x, b.y, b.w, b.h, 2, 10, 'stone'); p.box(a.x, a.y, a.w, a.h, 10, 23, 'plaster');
      p.timber(a, 'L', 10, 23, 3); p.timber(a, 'R', 10, 23, 3);
      p.door(b, 'L', 0.95, 0.36, 7, 2); p.win(b, 'L', 0.38, 4, 0.26, 4); p.win(b, 'R', 0.4, 4, 0.24, 4);
      // ventanal con el escriba a contraluz: la pluma va y viene
      p.quad(a, 'L', 0.3, 1.05, 12, 21, '#4a2f1c'); p.quad(a, 'L', 0.35, 1.0, 13, 20, p.on ? '#f6cf72' : '#28303e');
      if (p.on) {
        const q = p.wp(a, 'L', 0.62, 13); rect(p, q[0] - 2, q[1] - 5, 4, 4, '#5a3440'); rect(p, q[0] - 1, q[1] - 7, 3, 2, '#7a4c30'); p.line([q[0] - 4, q[1] + 0], [q[0] + 6, q[1] + 3], '#6a4424');
        const k = Math.round(Math.sin(p.gira * Math.PI * 2) * 1.5); p.line([q[0] + 4 + k, q[1] + 1], [q[0] + 6 + k, q[1] - 5], '#ffffff');
      }
      p.line(p.wp(a, 'L', 0.67, 13), p.wp(a, 'L', 0.67, 20), '#4a2f1c');
      p.win(a, 'R', 0.42, 13, 0.3, 6); p.win(a, 'R', 1.0, 13, 0.3, 6);
      p.roof(a.x, a.y, a.w, a.h, 23, 13, 'slate', 0.4, 0.14, 'y');
      p.box(0.3, 0.3, 0.2, 0.2, 28, 38, 'stone', 'stone', '#2a2420'); m.smoke.push(p.P(0.4, 0.4, 38));
      // letrero con una pluma
      const s0 = p.wp(a, 'L', 1.25, 12); p.line(s0, [s0[0] + 1, s0[1] + 6], '#3a2414'); rect(p, s0[0] - 3, s0[1] + 2, 7, 6, '#3a2414'); rect(p, s0[0] - 2, s0[1] + 3, 5, 4, '#f0e2bc'); p.line([s0[0] - 1, s0[1] + 6], [s0[0] + 2, s0[1] + 3], '#3a5aa8');
      // pergaminos en la cuerda, que se mecen
      p.box(1.8, 0.2, 0.08, 0.08, 2, 14, 'darkwood'); p.box(1.8, 1.5, 0.08, 0.08, 2, 14, 'darkwood');
      const c0 = p.P(1.84, 0.24, 13), c1 = p.P(1.84, 1.54, 13); p.line(c0, c1, '#d8c49a');
      for (let i = 0; i < 4; i++) { const t = (i + 0.7) / 4.6, x = Math.round(c0[0] + (c1[0] - c0[0]) * t), y = Math.round(c0[1] + (c1[1] - c0[1]) * t); for (let j = 0; j < 7; j++) { const o = Math.round(Math.sin(p.gira * Math.PI * 2 + i * 1.4 - j * 0.4) * (j / 6)); rect(p, x - 1 + o, y + 1 + j, 3, 1, j === 6 ? '#c8b080' : '#f4e8c8'); if (j % 2 === 1 && j < 6) p.px(x + o, y + 1 + j, '#7a6a5a'); } }
      // pila de libros y baúl
      for (const [i, k] of [[0, [170, 50, 44]], [1, [52, 90, 164]], [2, [58, 132, 84]]]) p.box(0.32 + (i % 2) * 0.03, 1.66, 0.26, 0.2, 2 + i * 2, 4 + i * 2, [238, 228, 200], [208, 196, 164], k);
      if (tier >= 1) { p.box(1.0, 1.68, 0.34, 0.2, 2, 6, 'darkwood', 'darkwood', 'plank'); const q = p.P(1.17, 1.88, 5); p.px(q[0], q[1], GOLD); }
      p.quad(a, 'R', 0.62, 0.8, 11, 22, col);
    },
    monastery(p) {
      p.box(0, 0, 3, 3, 0, 2, 'stone', 'stone', 'paving');
      const b = { x: 0.3, y: 0.9, w: 2.4, h: 1.8 };
      p.box(b.x, b.y, b.w, b.h, 2, 18, 'stone');
      for (const u of [0.5, 1.2, 1.9]) p.win(b, 'L', u, 8, 0.2, 8);
      p.door(b, 'R', 0.9, 0.5, 11, 2);
      p.roof(b.x, b.y, b.w, b.h, 18, 13, 'tile', 0.7, 0.18, 'x');
      const t = { x: 0.35, y: 0.2, w: 0.75, h: 0.75 };
      p.box(t.x, t.y, t.w, t.h, 2, 42, 'stone');
      p.win(t, 'L', 0.37, 30, 0.2, 7); p.win(t, 'R', 0.37, 30, 0.2, 7);
      p.roof(t.x, t.y, t.w, t.h, 42, 14, 'slate', 0.01, 0.08, 'x');
      const c = p.P(0.72, 0.57, 58);
      p.line(c, [c[0], c[1] - 7], '#e8c050'); p.line([c[0] - 2, c[1] - 5], [c[0] + 2, c[1] - 5], '#e8c050');
    },
    // pk-100: acería: nave de ladrillo con ventanal, dos chimeneas zunchadas y, al frente, el convertidor que vuelca acero
    // líquido en la cuchara.
    steelworks(p, col, m, tier) {
      const LAD = [148, 78, 58], HI = [88, 94, 108];
      p.box(0, 0, 3, 3, 0, 1, 'stone', 'stone', 'paving');
      for (const [x, y, z] of [[0.45, 0.45, 50], [1.2, 0.35, 43]]) {
        cilindro(p, x, y, 0.23, 1, z, LAD, { bandas: [12, 18, 24, 30, 36, 42], tapaMat: [40, 30, 28] });
        cilindro(p, x, y, 0.26, z - 4, z, sc(HI, 1.1), { tapaMat: p.on ? [120, 60, 36] : [30, 24, 24] });
        m.smoke.push(p.P(x, y, z + 2));
      }
      const b = { x: 0.2, y: 0.8, w: 1.55, h: 1.95 };
      p.box(b.x, b.y, b.w, b.h, 1, 5, 'stone'); p.box(b.x, b.y, b.w, b.h, 5, 19, LAD, sc(LAD, 0.95), LAD);
      for (let z = 8; z < 19; z += 3) { p.line(p.wp(b, 'L', 0, z), p.wp(b, 'L', b.w, z), rgb(sc(LAD, 0.8))); p.line(p.wp(b, 'R', 0, z), p.wp(b, 'R', b.h, z), rgb(sc(LAD, 0.62))); }
      horno(p, b, 'L', 0.25, 0.7, 2, 9); horno(p, b, 'L', 0.95, 1.35, 2, 9);
      for (let i = 0; i < 5; i++) { const u = 0.14 + i * 0.36, k = p.on ? 0.85 + 0.15 * Math.sin(p.gira * 6.283 + i * 1.3) : 0; p.quad(b, 'R', u, u + 0.26, 9, 17, '#3a2c2a'); p.quad(b, 'R', u + 0.04, u + 0.22, 10, 16, p.on ? rgb([255 * k, 176 * k, 74 * k]) : '#26303c'); }
      p.roof(b.x, b.y, b.w, b.h, 19, 11, 'slate', 0.62, 0.14, 'y');
      // convertidor: una pera de acero entre dos soportes; al trabajar vuelca hacia la cuchara
      for (const y of [1.0, 1.72]) p.box(2.22, y, 0.14, 0.12, 1, 17, HI, sc(HI, 0.9), sc(HI, 1.2));
      const c = p.P(2.3, 1.42, 15), on = p.on;
      for (let j = -9; j <= 8; j++) for (let i = -9; i <= 9; i++) {
        const t = on ? 0.62 : 0, x = i * Math.cos(t) - j * Math.sin(t), y = i * Math.sin(t) + j * Math.cos(t); // y: −9 la boca
        const w = y < -3 ? 4 + (y + 9) * 0.45 : 6.7 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 1) / 9.2, 2)));
        if (y < -9 || Math.abs(x) > w) continue;
        const l = 1.12 - ((x / w + 1) / 2) * 0.5;
        p.px(c[0] + i, c[1] + j, y < -7.2 ? (on ? '#ffd860' : '#2a2628') : Math.abs(y + 2) < 1 || Math.abs(y - 4) < 0.8 ? rgb(sc(HI, l * 0.7)) : rgb(sc(HI, l * 1.12)));
      }
      const cu = p.P(2.62, 2.05, 1), bo = [c[0] + 5, c[1] - 6];
      cilindro(p, 2.62, 2.05, 0.24, 1, 8, sc(HI, 0.75), { bandas: [3], tapaMat: on ? [255, 176, 56] : [60, 58, 64] });
      if (on) { // el chorro, con salpicaduras
        const fin = [cu[0], cu[1] - 7];
        for (let i = 0; i <= 18; i++) { const t = i / 18, x = bo[0] + (fin[0] - bo[0]) * (1 - (1 - t) * (1 - t)), y = bo[1] + (fin[1] - bo[1]) * t * t, k = Math.floor(((t * 3 - p.gira * 2) % 1 + 1) * 3) % 3; p.px(x, y, ['#fff8d0', '#ffd860', '#ffb038'][k]); p.px(x + 1, y, k ? '#ff9a2c' : '#ffd860'); }
        for (let i = 0; i < 4; i++) { const q = (p.gira + i / 4) % 1, a = -0.4 - i * 0.7; p.px(fin[0] + Math.cos(a) * q * 9, fin[1] + Math.sin(a) * q * 8 + q * q * 7, '#ffe070'); }
      }
      for (let k = 0; k < 4; k++) p.box(1.95 + (k % 2) * 0.05, 2.6, 0.85, 0.12, 1 + k * 1.8, 2.4 + k * 1.8, [150, 176, 200], [108, 130, 152], [196, 216, 234]); // vigas listas
      p.flag(1.7, 0.95, 19, col, 13);
    },
    // Jardines Colgantes: tres terrazas con pasto, enredaderas que cuelgan, arbolitos y una fuente arriba.
    gardens(p, col) {
      const G1 = [96, 154, 62], LEAF = ['#3e7a30', '#5a9a40', '#78b450'];
      p.box(-0.05, -0.05, 3.1, 3.1, 0, 3, 'stone', 'stone', 'paving');
      for (const [o, s, z0, z1] of [[0.2, 2.6, 3, 10], [0.6, 1.8, 10, 17], [1.0, 1.0, 17, 24]]) {
        p.box(o, o, s, s, z0, z1, 'stone', 'stone', G1);
        for (let i = 0; i < 10; i++) { // enredaderas con alguna flor
          const u = (s * (i + 0.5)) / 10, len = 2 + Math.floor(U.hash(i, z0, 5) * 4);
          for (const side of ['L', 'R']) {
            const a = side === 'L' ? p.P(o + u, o + s, z1) : p.P(o + s, o + s - u, z1);
            for (let k = 0; k < len; k++) p.px(a[0], a[1] + k, k === len - 1 && U.hash(i, k + (side === 'L' ? 0 : 9), z0) > 0.55 ? '#e86a8a' : LEAF[k % 2]);
          }
        }
        for (const [dx, dy] of [[0.25, 0.25], [s - 0.35, 0.25], [0.25, s - 0.35]]) { // arbolitos
          const c = p.P(o + dx, o + dy, z1);
          p.px(c[0], c[1] - 1, '#5a3c22'); p.px(c[0], c[1] - 2, '#5a3c22');
          for (const [x, y, k] of [[-1, -3, 0], [0, -3, 1], [1, -3, 0], [-2, -4, 0], [-1, -4, 2], [0, -4, 1], [1, -4, 1], [2, -4, 0], [-1, -5, 2], [0, -5, 2], [1, -5, 1], [0, -6, 2]]) p.px(c[0] + x, c[1] + y, LEAF[k]);
        }
      }
      const f = p.P(1.5, 1.5, 24); // fuente en la cima
      for (const [x, y, c] of [[-2, 0, '#9a9488'], [-1, 0, '#5a9ad8'], [0, 0, '#7ab8ec'], [1, 0, '#5a9ad8'], [2, 0, '#9a9488'], [0, -1, '#bfe0ff'], [0, -2, '#7ab8ec'], [-1, -3, '#bfe0ff'], [1, -3, '#bfe0ff']]) p.px(f[0] + x, f[1] + y, c);
      p.flag(2.6, 0.4, 10, col, 12);
    },
    // Gran Archivo: templo de columnas sobre una escalinata, frontón de pizarra y una pequeña cúpula dorada.
    archive(p, col) {
      p.box(0, 0, 3, 3, 0, 3, 'stone', 'stone', 'paving');
      p.box(0.2, 0.2, 2.6, 2.6, 3, 5, 'marbleS', 'marbleS', 'marbleS');
      const b = { x: 0.45, y: 0.45, w: 2.1, h: 2.1 };
      p.box(b.x, b.y, b.w, b.h, 5, 24, 'plaster');
      for (let i = 0; i < 6; i++) { const u = 0.1 + i * 0.37; p.quad(b, 'L', u, u + 0.14, 5, 24, '#f2ece0'); p.quad(b, 'R', u, u + 0.14, 5, 24, '#c8c0b0'); }
      p.door(b, 'L', 1.05, 0.5, 11, 5);
      p.win(b, 'R', 0.6, 13, 0.28, 7); p.win(b, 'R', 1.5, 13, 0.28, 7);
      p.box(b.x - 0.08, b.y - 0.08, b.w + 0.16, b.h + 0.16, 24, 27, 'marbleS', 'marbleS', 'marbleS');
      p.roof(b.x, b.y, b.w, b.h, 27, 12, 'slate', 0.5, 0.12, 'y');
      p.box(1.2, 1.2, 0.6, 0.6, 33, 40, 'plaster');
      const r = p.roof(1.2, 1.2, 0.6, 0.6, 40, 9, 'gilt', 0.01, 0.06, 'x');
      p.flag(r[3][0], r[3][1], 49, col, 9);
    },
    // Coloso del Reino: una estatua de bronce sobre pedestal de mármol, con escudo del reino y antorcha encendida.
    colossus(p, col) {
      const BR = [176, 118, 62], BR2 = [124, 82, 44];
      p.box(0.1, 0.1, 1.8, 1.8, 0, 4, 'stone', 'stone', 'paving');
      p.box(0.4, 0.4, 1.2, 1.2, 4, 15, 'marbleS', 'marbleS', 'marbleS');
      p.box(0.35, 0.35, 1.3, 1.3, 15, 17, 'gilt', 'gilt', 'marbleS');
      if (PK.Fauna) { // pk-50: la estatua con volumen (fauna.js) y su antorcha
        const e = PK.Fauna.estatua(1, col);
        p.img(e.c, e.pies[0], e.pies[1], 1.0, 1.0, 17);
        const q = p.P(1.0, 1.0, 17), t = [Math.round(q[0] - e.pies[0] + e.llama[0]), Math.round(q[1] - e.pies[1] + e.llama[1])];
        llama(p, t[0], t[1], 2, 7, 0);
        return;
      }
      p.box(0.6, 0.86, 0.3, 0.3, 17, 36, BR, BR2, BR); p.box(1.04, 0.86, 0.3, 0.3, 17, 36, BR, BR2, BR); // piernas
      p.box(0.56, 0.8, 0.82, 0.44, 34, 41, BR2, BR2, BR);                                                     // faldón
      p.box(0.54, 0.78, 0.86, 0.48, 41, 55, BR, BR2, BR);                                                     // torso
      p.box(0.46, 0.8, 1.02, 0.44, 52, 57, BR, BR2, BR);                                                      // hombros
      p.box(0.82, 0.86, 0.32, 0.3, 57, 65, BR, BR2, BR);                                                      // cabeza
      p.box(0.78, 0.82, 0.4, 0.38, 65, 67, 'gilt', 'gilt', 'gilt');                                            // corona
      p.box(1.36, 0.9, 0.2, 0.2, 50, 76, BR, BR2, BR);                                                        // brazo alzado
      p.box(0.4, 0.88, 0.18, 0.18, 40, 55, BR, BR2, BR);                                                      // brazo bajo
      p.box(0.2, 1.08, 0.38, 0.1, 34, 52, col, sc(col, 0.7), col);                                          // escudo del reino
      const sh = p.P(0.39, 1.18, 45); p.px(sh[0], sh[1], '#f0cc58'); p.px(sh[0] - 1, sh[1], '#f0cc58'); p.px(sh[0], sh[1] - 1, '#f0cc58');
      const t = p.P(1.46, 1.0, 78); // llama de la antorcha
      llama(p, t[0], t[1], 2, 7, 0);
    },
    // La Maravilla no tiene tope: cada 5 niveles suma una fase (obeliscos, columnata, linterna, anillo de luz,
    // torres de las esquinas y un halo).
    wonder(p, col, m, tier, lvl) {
      const ph = Math.min(6, Math.floor((lvl || 1) / 5));
      p.box(-0.1, -0.1, 4.2, 4.2, 0, 4, 'stone', 'stone', 'marbleS');
      if (ph >= 5) for (const [x, y] of [[0.0, 0.0], [3.45, 0.0], [0.0, 3.45]]) { p.box(x, y, 0.55, 0.55, 4, 40, 'marbleS'); p.roof(x, y, 0.55, 0.55, 40, 12, 'gilt', 0.01, 0.06, 'x'); }
      if (ph >= 1) for (const [x, y] of [[0.05, 1.85], [1.85, 0.05]]) { // obeliscos que asoman por detrás
        p.box(x, y, 0.3, 0.3, 4, 46, 'marbleS'); p.roof(x, y, 0.3, 0.3, 46, 6, 'gilt', 0.01, 0.02, 'x');
        const t = p.P(x + 0.15, y + 0.15, 53); p.px(t[0], t[1], GLINT);
      }
      p.box(0.3, 0.3, 3.4, 3.4, 4, 8, 'marbleS', 'marbleS', 'marbleS');
      const b = { x: 0.6, y: 0.6, w: 2.8, h: 2.8 };
      p.box(b.x, b.y, b.w, b.h, 8, 30, 'marbleS');
      for (let i = 0; i < 6; i++) { const u = 0.25 + i * 0.47; p.quad(b, 'L', u, u + 0.12, 8, 30, '#b8b2a2'); p.quad(b, 'R', u, u + 0.12, 8, 30, '#9a9486'); }
      p.door(b, 'L', 1.4, 0.6, 14, 8);
      p.box(b.x, b.y, b.w, b.h, 30, 34, 'gilt', 'gilt', 'marbleS');
      const d = { x: 1.2, y: 1.2, w: 1.6, h: 1.6 };
      p.box(d.x, d.y, d.w, d.h, 34, 50, 'marbleS');
      if (ph >= 2) { // columnata alrededor del tambor
        for (let i = 0; i < 4; i++) { const u = 1.0 + i * 0.6; p.box(u, 3.0, 0.14, 0.14, 34, 47, 'marbleS'); p.box(3.0, u, 0.14, 0.14, 34, 47, 'marbleS'); }
        p.box(0.95, 2.95, 2.2, 0.24, 47, 50, 'gilt', 'gilt', 'marbleS'); p.box(2.95, 0.95, 0.24, 2.2, 47, 50, 'gilt', 'gilt', 'marbleS');
      }
      p.roof(d.x, d.y, d.w, d.h, 50, 22, 'gilt', 0.01, 0.15, 'x');
      let fz = 72;
      if (ph >= 3) { p.box(1.85, 1.85, 0.3, 0.3, 70, 80, 'marbleS'); p.roof(1.85, 1.85, 0.3, 0.3, 80, 8, 'gilt', 0.01, 0.04, 'x'); fz = 88; }
      if (ph >= 4) { // anillo de luz alrededor de la cúpula
        const c = p.P(2.0, 2.0, 58);
        for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2, x = c[0] + Math.cos(t) * 30, y = c[1] + Math.sin(t) * 11; if (Math.sin(t) > -0.2 || a % 2) p.px(x, y, a % 3 ? GOLD : GLINT); }
      }
      if (ph >= 6) { const t = p.P(2.0, 2.0, fz + 18); for (const [dx, dy] of [[0, -4], [-3, -2], [3, -2], [-4, 1], [4, 1], [0, -7]]) p.px(t[0] + dx, t[1] + dy, GLINT); }
      p.flag(2.0, 2.0, fz, col, 14);
    },
    // ---------- Fase 3 (pk-19): muelle, decoraciones y las cuatro Maravillas ----------
    // Muelle de pesca: tablado sobre pilotes, una caseta con techo de paja, redes y un secadero de pescado. El bote
    // se dibuja aparte (render.js), sobre el agua más cercana, y se mece.
    muelle(p, col) {
      p.box(0, 0, 2, 2, 0, 3, 'plank', 'darkwood', 'plank');
      for (const [x, y] of [[0, 1.85], [0.9, 1.85], [1.85, 1.85], [1.85, 0.9], [1.85, 0]]) p.box(x, y, 0.15, 0.15, 0, 5, 'darkwood');
      const b = { x: 0.1, y: 0.1, w: 1.0, h: 0.9 };
      p.box(b.x, b.y, b.w, b.h, 3, 13, 'plank');
      p.door(b, 'L', 0.5, 0.32, 7, 3);
      p.roof(b.x, b.y, b.w, b.h, 13, 8, 'thatch', 0.4, 0.1, 'x');
      // secadero con pescados
      p.box(1.3, 0.3, 0.08, 0.08, 3, 13, 'darkwood'); p.box(1.3, 1.2, 0.08, 0.08, 3, 13, 'darkwood');
      const a = p.P(1.34, 0.34, 12), c = p.P(1.34, 1.24, 12);
      p.line(a, c, '#5a3c22');
      for (let i = 1; i < 5; i++) { const t = i / 5, x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t, o = Math.round(Math.sin(p.gira * Math.PI * 2 + i) * 0.8); p.px(x, y + 1, '#b8c4cc'); p.px(x, y + 2, '#98a4b0'); p.px(x + o, y + 3, '#d0dae0'); }
      // red recogida y barril
      const r = p.P(0.5, 1.6, 3);
      for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) p.px(r[0] + i, r[1] - j, '#d8c8a0');
      p.box(1.45, 1.45, 0.3, 0.3, 3, 9, [120, 82, 48], [90, 60, 34], [150, 110, 70]);
      p.flag(0.15, 0.15, 21, col, 9);
    },
    // pk-90 (dueño: «los adornos… no se parecen al estilo del resto del juego»): las decoraciones chicas eran un palito o
    // unos pocos píxeles; ahora son piezas del mismo pintor que los edificios, con su base, volumen y luz.
    farol(p) {
      p.box(0.34, 0.34, 0.32, 0.32, 0, 3, 'stone', 'stone', 'paving');
      p.box(0.42, 0.42, 0.16, 0.16, 3, 6, 'stone', 'stone', 'stone');
      p.box(0.46, 0.46, 0.08, 0.08, 6, 22, [58, 56, 66], [38, 36, 44]);
      const b = { x: 0.37, y: 0.37, w: 0.26, h: 0.26 };
      p.box(b.x - 0.03, b.y - 0.03, b.w + 0.06, b.h + 0.06, 22, 23, [44, 40, 48], [32, 30, 36], [58, 54, 62]);
      p.box(b.x, b.y, b.w, b.h, 23, 30, [44, 40, 48], [32, 30, 36]);
      p.quad(b, 'L', 0.04, 0.22, 24, 29, [255, 214, 120]); p.quad(b, 'R', 0.04, 0.22, 24, 29, [232, 168, 72]);
      p.quad(b, 'L', 0.1, 0.16, 25, 28, [255, 246, 200]);
      p.roof(b.x - 0.04, b.y - 0.04, b.w + 0.08, b.h + 0.08, 30, 5, [50, 46, 54], 0.01, 0.02, 'x');
      const t = p.P(0.5, 0.5, 35); p.px(t[0], t[1], '#c89a3c'); p.px(t[0], t[1] - 1, '#f0cc58');
    },
    banca(p) {
      p.fill([p.P(0.12, 0.28, 0), p.P(0.88, 0.28, 0), p.P(0.88, 0.8, 0), p.P(0.12, 0.8, 0)], [170, 160, 142], 1, 0);
      const H = [54, 52, 60], Hd = [38, 36, 44];
      for (const x of [0.2, 0.76]) { p.box(x, 0.4, 0.04, 0.04, 0, 5, H, Hd); p.box(x, 0.62, 0.04, 0.04, 0, 5, H, Hd); p.box(x, 0.38, 0.04, 0.04, 5, 12, H, Hd); }
      p.box(0.16, 0.38, 0.68, 0.3, 5, 6, 'plank', 'darkwood', 'plank');
      for (let k = 1; k < 4; k++) { const a = p.P(0.16, 0.38 + k * 0.075, 6), b = p.P(0.84, 0.38 + k * 0.075, 6); p.line(a, b, 'rgba(60,36,18,0.6)'); }
      p.box(0.16, 0.37, 0.68, 0.05, 7, 9, 'plank', 'darkwood', 'plank'); p.box(0.16, 0.37, 0.68, 0.05, 10, 12, 'plank', 'darkwood', 'plank');
      cilindro(p, 0.88, 0.2, 0.08, 0, 4, [176, 96, 60], { tapa: 'plana', tapaMat: [90, 60, 40] });
      bola(p, p.P(0.88, 0.2, 4)[0], p.P(0.88, 0.2, 4)[1] - 3, 3, [74, 140, 54]);
      for (const [dx, dy] of [[-1, -5], [2, -3], [0, -2]]) p.px(p.P(0.88, 0.2, 4)[0] + dx, p.P(0.88, 0.2, 4)[1] + dy, '#f06a8a');
    },
    pozo(p) {
      cilindro(p, 0.5, 0.5, 0.32, 0, 8, [150, 144, 132], { bandas: [3, 6], tapa: 'plana', tapaMat: [70, 112, 150] });
      const c = p.P(0.5, 0.5, 8); for (let a = 0; a < 28; a++) { const t = (a / 28) * Math.PI * 2; p.px(c[0] + Math.cos(t) * 6, c[1] + Math.sin(t) * 3, Math.sin(t) < 0 ? '#c8c0b0' : '#8a8478'); }
      p.px(c[0] - 1, c[1], '#a8d4f0'); p.px(c[0] + 2, c[1] + 1, '#a8d4f0');
      p.box(0.22, 0.46, 0.07, 0.08, 8, 22, 'darkwood'); p.box(0.71, 0.46, 0.07, 0.08, 8, 22, 'darkwood');
      p.line(p.P(0.26, 0.5, 19), p.P(0.74, 0.5, 19), '#5a3a1e'); p.line(p.P(0.26, 0.5, 18), p.P(0.74, 0.5, 18), '#3a2414');
      const r = p.P(0.52, 0.5, 18); p.line(r, [r[0], r[1] + 7], '#c8b890');
      rect(p, r[0] - 2, r[1] + 7, 4, 3, '#7a5430'); rect(p, r[0] - 2, r[1] + 7, 4, 1, '#a07848');
      const m = p.P(0.78, 0.5, 19); p.line(m, [m[0] + 3, m[1] + 3], '#3a2414');
      p.roof(0.14, 0.32, 0.72, 0.36, 22, 7, 'tile', 0.01, 0.06, 'x');
    },
    frutal(p) {
      p.fill([p.P(0.12, 0.12, 0), p.P(0.88, 0.12, 0), p.P(0.88, 0.88, 0), p.P(0.12, 0.88, 0)], [92, 126, 56], 1, 0);
      tronco(p, 0.5, 0.5, 0, 16, '#6a4428', '#4a2e18');
      const t = p.P(0.5, 0.5, 12); p.line(t, [t[0] - 5, t[1] - 6], '#5a3a20'); p.line([t[0] + 1, t[1]], [t[0] + 5, t[1] - 5], '#5a3a20');
      copa(p, 0.5, 0.5, 27, 12, ['#2a5a24', '#3e7a30', '#5a9a40', '#78b450', '#9ccc64'], 31, { manchas: 6, frutos: { n: 9, c: '#d8402c', c2: '#f07a5a' } });
      for (const [x, y] of [[0.3, 0.75], [0.72, 0.68], [0.62, 0.84]]) { const q = p.P(x, y, 0); p.px(q[0], q[1], '#c83a28'); p.px(q[0] + 1, q[1], '#e8604a'); }
      p.box(0.68, 0.22, 0.2, 0.16, 0, 4, [176, 132, 76], [140, 100, 56], [120, 84, 46]);
      const k = p.P(0.78, 0.3, 4); p.px(k[0] - 1, k[1], '#d8402c'); p.px(k[0] + 1, k[1], '#e8b030'); p.px(k[0], k[1] - 1, '#d8402c');
    },
    estandarte(p, col) {
      p.box(0.3, 0.3, 0.4, 0.4, 0, 3, 'stone', 'stone', 'paving');
      p.box(0.38, 0.38, 0.24, 0.24, 3, 6, 'stone', 'stone', 'paving');
      p.box(0.47, 0.47, 0.06, 0.06, 6, 36, [110, 74, 40], [80, 52, 28]);
      const tp = p.P(0.5, 0.5, 36); p.px(tp[0], tp[1] - 1, '#c89a3c'); p.px(tp[0], tp[1] - 2, '#f0cc58'); p.px(tp[0], tp[1] - 3, '#fff4c0'); p.px(tp[0] - 1, tp[1] - 1, '#c89a3c'); p.px(tp[0] + 1, tp[1] - 1, '#c89a3c');
      // travesaño y estandarte colgado mirando al frente (plano y = cte), con cola de golondrina y emblema
      const y = 0.56, x0 = 0.12, x1 = 0.88, zt = 33, zb = 12;
      p.line(p.P(x0 - 0.04, y, zt + 1), p.P(x1 + 0.04, y, zt + 1), '#5a3a1e');
      cara(p, [[x0, y, zt], [x1, y, zt], [x1, y, zb], [0.5, y, zb + 5], [x0, y, zb]], col, 1);
      cara(p, [[x0, y, zt], [x0 + 0.06, y, zt], [x0 + 0.06, y, zb + 1], [x0, y, zb]], sc(col, 1.25), 1);
      cara(p, [[x1 - 0.06, y, zt], [x1, y, zt], [x1, y, zb], [x1 - 0.06, y, zb + 1]], sc(col, 0.7), 1);
      cara(p, [[x0, y, zt - 3], [x1, y, zt - 3], [x1, y, zt - 4], [x0, y, zt - 4]], [240, 204, 88], 1);
      const e = p.P(0.5, y, 22); rect(p, e[0] - 1, e[1] - 4, 3, 8, '#f0cc58'); rect(p, e[0] - 3, e[1] - 1, 7, 2, '#f0cc58'); p.px(e[0], e[1] - 4, '#fff4c0');
      p.info.flags++;
    },
    hoguera(p) {
      p.fill([p.P(0.12, 0.12, 0), p.P(0.88, 0.12, 0), p.P(0.88, 0.88, 0), p.P(0.12, 0.88, 0)], [104, 86, 62], 1, 0);
      const c = p.P(0.5, 0.5, 0);
      for (let a = 0; a < 10; a++) { const t = (a / 10) * Math.PI * 2 + 0.3; if (Math.sin(t) > 0.2) continue; rect(p, c[0] + Math.cos(t) * 11 - 2, c[1] + Math.sin(t) * 5.5 - 3, 4, 3, a % 2 ? '#8a8a90' : '#a8a8ac'); }
      for (const [dx, d] of [[-7, 2], [7, -2], [-3, 1], [4, -1], [0, 0]]) { p.line([c[0] + dx, c[1] + 1], [c[0] + d, c[1] - 12], '#4a2e18'); p.line([c[0] + dx + 1, c[1] + 1], [c[0] + d + 1, c[1] - 12], '#6a4428'); }
      llama(p, c[0] - 3, c[1] - 2, 3.5, 13, 1); llama(p, c[0] + 3, c[1] - 2, 3.5, 12, 4); llama(p, c[0], c[1] - 1, 5, 20, 0); // pk-100: arde de verdad
      for (let a = 0; a < 10; a++) { const t = (a / 10) * Math.PI * 2 + 0.3; if (Math.sin(t) <= 0.2) continue; rect(p, c[0] + Math.cos(t) * 11 - 2, c[1] + Math.sin(t) * 5.5 - 3, 4, 3, a % 2 ? '#7a7a80' : '#9a9aa0'); }
      p.box(0.7, 0.12, 0.2, 0.42, 0, 4, 'bark', 'logend', 'bark');
    },
    // pk-88: el Árbol del Reino en el menú y el fantasma al ponerlo (en el mapa lo dibuja js/arbol.js, según sus riegos)
    arbol(p) {
      p.box(0.6, 0.6, 1.8, 1.8, 0, 2, [70, 108, 44], [58, 92, 36], [86, 134, 54]);
      p.box(1.36, 1.36, 0.28, 0.28, 0, 30, 'bark');
      const L = ['#2e5a26', '#3e7a30', '#5a9a40', '#80bc56'];
      for (const [cx, cy, r] of [[-12, 4, 11], [12, 2, 11], [0, -8, 14], [-6, 10, 9], [7, 10, 9]]) {
        const c = p.P(1.5, 1.5, 44);
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) p.px(c[0] + cx + x, c[1] + cy + y, L[Math.max(0, Math.min(3, Math.round(1.6 - (x + y) / r + (U.hash(x, y, 5) - 0.5))))]);
      }
      const c = p.P(1.5, 1.5, 44);
      for (const [x, y, k] of [[-8, 8, '#e04038'], [9, 6, '#f4c846'], [1, 12, '#508cfa'], [-2, -4, '#f68cba'], [5, -9, '#f4c846']]) { p.px(c[0] + x, c[1] + y, k); p.px(c[0] + x, c[1] + y + 1, k); p.px(c[0] + x + 1, c[1] + y, k); }
    },
    // pk-100: fuente redonda de tres platos, con chorros que caen y ondas en el agua
    fuente(p) {
      const M = [222, 218, 206], G2 = [160, 154, 142];
      cilindro(p, 1, 1, 0.86, 0, 2, [150, 144, 132], { tapaMat: [172, 166, 152] });
      cilindro(p, 1, 1, 0.78, 2, 7, G2, { bandas: [4], tapaMat: M });
      aguaRedonda(p, 1, 1, 0.69, 6.5, { ondas: 15 });
      for (let k = 0; k < 4; k++) { const q = p.P(1 + [0.48, 0, -0.3, 0.3][k], 1 + [0, 0.48, 0.32, -0.3][k], 6); p.px(q[0], q[1], '#e8c050'); } // monedas
      cilindro(p, 1, 1, 0.14, 6, 14, M, { bandas: [9, 12] });
      cilindro(p, 1, 1, 0.36, 14, 16.5, M, { bandas: [15] }); aguaRedonda(p, 1, 1, 0.3, 16.5, { col: [92, 164, 212], ondas: 7 });
      const b = p.P(1, 1, 17); chorros(p, b[0], b[1], 8, 14, 3, 10);
      cilindro(p, 1, 1, 0.08, 16, 21, M); cilindro(p, 1, 1, 0.17, 21, 22.5, M, { tapaMat: [150, 206, 240] });
      const t = p.P(1, 1, 23); chorros(p, t[0], t[1], 6, 7, 5, 6);
      const z = p.f % 4; rect(p, t[0], t[1] - 6 - (z < 2 ? z : 4 - z), 1, 6, '#e8f8ff'); p.px(t[0], t[1] - 9, '#ffffff');
    },
    // pk-90: cuatro canteros con borde de seto recortado, flores apretadas de colores, senderos de maicillo en cruz y un
    // arbusto redondo en el centro. Es plano (se pisa): nada pasa de unos pocos píxeles de alto.
    jardin(p) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], [196, 176, 132], 1, 0);
      const F = ['#e8607a', '#f0d050', '#f4f0f8', '#b070d8', '#f09040', '#ff90b8'];
      for (const [x0, y0] of [[0.08, 0.08], [1.1, 0.08], [0.08, 1.1], [1.1, 1.1]]) {
        const x1 = x0 + 0.82, y1 = y0 + 0.82;
        p.fill([p.P(x0, y0, 0), p.P(x1, y0, 0), p.P(x1, y1, 0), p.P(x0, y1, 0)], [78, 128, 50], 1, 0);
        p.box(x0, y1 - 0.08, x1 - x0, 0.08, 0, 2, [62, 112, 44], [48, 92, 34], [92, 150, 60]);
        p.box(x1 - 0.08, y0, 0.08, y1 - y0 - 0.08, 0, 2, [62, 112, 44], [48, 92, 34], [92, 150, 60]);
        for (let i = 0; i < 46; i++) {
          const u = x0 + 0.06 + U.hash(i, 1, x0 * 10 + y0 * 3) * 0.66, v = y0 + 0.06 + U.hash(i, 2, x0 * 10 + y0 * 3) * 0.66, q = p.P(u, v, 0);
          const c = F[Math.floor(U.hash(i, 3, x0 * 7 + y0) * F.length)];
          p.px(q[0], q[1], '#3a7a2a'); p.px(q[0], q[1] - 1, c); if (i % 3 === 0) { p.px(q[0] - 1, q[1] - 1, c); p.px(q[0] + 1, q[1] - 1, c); p.px(q[0], q[1] - 2, c); }
        }
      }
      const c = p.P(1, 1, 0); bola(p, c[0], c[1] - 3, 4, [70, 130, 52]); rect(p, c[0] - 4, c[1], 9, 1, '#8a7a5a');
    },
    plaza(p) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], [172, 162, 144], 1, 0);
      for (let i = 1; i < 6; i++) { p.line(p.P(i / 3, 0, 0), p.P(i / 3, 2, 0), 'rgba(90,80,70,0.45)'); p.line(p.P(0, i / 3, 0), p.P(2, i / 3, 0), 'rgba(90,80,70,0.45)'); }
      const c = p.P(1, 1, 0);
      for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; p.px(c[0] + Math.cos(t) * 8, c[1] + Math.sin(t) * 4, '#8a7a64'); }
    },
    // pk-100: estanque de orilla irregular con piedras y juncos, nenúfares y dos carpas que dan vueltas
    estanque(p, col, m) {
      m.cuadros = 24;
      const c = p.P(1, 1, 0), giro = p.gira * Math.PI * 2, orilla = a => 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5);
      for (let j = -14; j <= 14; j++) for (let i = -28; i <= 28; i++) {
        const a = Math.atan2(j * 2, i), d = Math.hypot(i / 26, j / 13) / orilla(a);
        if (d > 1.06) continue;
        const h = U.hash(i + 40, j + 40, 12), w = Math.sin(i * 0.34 + j * 0.9 + giro * 2) + Math.sin(i * 0.17 - j * 0.6 - giro);
        p.px(c[0] + i, c[1] + j, d > 1 ? (h > 0.5 ? '#6a8a3c' : '#54742e') : d > 0.9 ? (h > 0.6 ? '#c8b484' : '#a8946a') : rgb(sc(mix([88, 164, 178], [34, 96, 132], U.clamp((0.95 - d) * 2.4, 0, 1)), w > 1.45 ? 1.28 : w < -1.5 ? 0.92 : 1)));
      }
      const carpa = (g, cols) => { // cabeza adelante y cola que ondea
        const x = Math.cos(g) * 12, y = Math.sin(g) * 5.4, vx = -Math.sin(g), vy = Math.cos(g) * 0.5;
        for (let k = -3; k <= 4; k++) { const o = k > 1 ? Math.sin(giro * 6 + k) * 0.9 : 0, X = c[0] + x - vx * k + vy * o, Y = c[1] + y - vy * k + o * 0.4; p.px(X, Y, cols[k < -1 ? 0 : k < 2 ? 1 : 2]); if (k > -3 && k < 2) p.px(X, Y - 1, cols[k === 0 ? 0 : 1]); }
      };
      carpa(giro, ['#fff2e0', '#f0742c', '#f6a868']); carpa(giro + Math.PI, ['#f07a34', '#fdf4e8', '#f8d8c0']);
      for (const [x, y, r, flor] of [[-13, -3, 3, 1], [9, -7, 3, 0], [15, 3, 2, 1], [-5, 8, 2, 0]]) { const o = Math.round(Math.sin(giro + x) * 0.6); for (let j = -1; j <= 1; j++) for (let i = -r; i <= r; i++) if (Math.abs(j) + Math.abs(i) / r < 1.7 && !(j === 0 && i > 0 && i < r)) p.px(c[0] + x + i, c[1] + y + j + o, j < 0 ? '#7cc058' : '#4a9238'); if (flor) { p.px(c[0] + x - 1, c[1] + y - 1 + o, '#f8b0d0'); p.px(c[0] + x, c[1] + y - 2 + o, '#ffe4f0'); p.px(c[0] + x + 1, c[1] + y - 1 + o, '#f08cb8'); p.px(c[0] + x, c[1] + y - 1 + o, '#ffe070'); } }
      for (let k = 0; k < 17; k++) { const a = (k / 17) * Math.PI * 2 + 0.2, r = 1.5 + U.hash(k, 3, 5) * 2, R = orilla(a) * 1.02; if (U.hash(k, 9, 2) < 0.25) continue; bola(p, Math.round(c[0] + Math.cos(a) * 26 * R), Math.round(c[1] + Math.sin(a) * 13 * R - r + 1), Math.round(r), sc([154, 150, 142], 0.85 + U.hash(k, 1, 7) * 0.3)); }
      for (const [x, y, h] of [[-23, 1, 9], [-21, 3, 11], [-19, 2, 8], [21, -5, 8], [23, -3, 10]]) { const o = Math.round(Math.sin(giro + x * 0.4)); p.line([c[0] + x, c[1] + y], [c[0] + x + o, c[1] + y - h], '#4e8232'); rect(p, c[0] + x + o, c[1] + y - h - 2, 1, 3, '#7a4c28'); }
    },
    // pk-100: el fundador, de bronce, con capa, corona y la espada apoyada en el pedestal
    estatua(p, col) {
      p.box(0.12, 0.12, 0.76, 0.76, 0, 2, 'stone', 'stone', 'paving'); p.box(0.2, 0.2, 0.6, 0.6, 2, 9, 'marbleS', 'marbleS', 'marbleS'); p.box(0.15, 0.15, 0.7, 0.7, 9, 11, 'stone', 'stone', 'paving');
      const L = { x: 0.2, y: 0.2, w: 0.6, h: 0.6 }; p.quad(L, 'L', 0.14, 0.46, 4, 7, '#c89a3c'); p.quad(L, 'L', 0.18, 0.42, 5, 6, '#7a5a24');
      sello(p, ['....o.o.o....', '....ooooo....', '....hhhhd....', '....hEhEd....', '....bbbbd....', '...cbbbbdc...', '..ccmhhmdcc..', '.cchmmhmmdcc.', '.chhmmmmmddc.', '.chdmmhmmddc.', '.chdgggggddc.', '.cchhmhmddcc.', '..cchssdhcc..', '..cm.sg.mdc..', '..cm.sg.mdc..', '..cm.sg.mdc..', '..cm.sg.mdc..', '..mm.sg.mdd..', '.hmm.sg.mmdd.', '.ddd..s..ddd.'],
        { o: GOLD, h: '#e0a868', m: '#b87c44', d: '#7c4e2a', b: '#8c5a30', E: '#3a2414', c: rgb(sc(col, 0.85)), g: '#9aa2b0', s: '#dfe6ee' }, 0.5, 0.5, 11);
    },
    glorieta(p, col) {
      p.box(0.1, 0.1, 1.8, 1.8, 0, 3, 'plank', 'darkwood', 'plank');
      for (const [x, y] of [[0.15, 0.15], [1.7, 0.15], [0.15, 1.7], [1.7, 1.7]]) p.box(x, y, 0.14, 0.14, 3, 16, 'plaster');
      p.box(0.1, 0.1, 1.8, 1.8, 16, 18, 'plaster', 'plaster', 'plaster');
      p.roof(0.1, 0.1, 1.8, 1.8, 18, 12, 'tile', 0.01, 0.12, 'x');
      p.flag(1.0, 1.0, 30, col, 7);
    },
    escenario(p, col) {
      p.box(0, 0, 2, 2, 0, 6, 'plank', 'darkwood', 'plank');
      p.box(0.05, 0.05, 1.9, 0.25, 6, 26, 'plank');
      const b = { x: 0.05, y: 0.05, w: 1.9, h: 0.25 };
      p.quad(b, 'L', 0.1, 0.6, 6, 24, rgb(col)); p.quad(b, 'L', 1.3, 1.8, 6, 24, rgb(col));
      p.quad(b, 'L', 0.6, 1.3, 20, 24, rgb(sc(col, 0.8)));
      p.roof(0, 0, 2, 0.4, 26, 8, 'canvasR', 0.01, 0.1, 'x');
      for (const [x, y] of [[0.1, 1.8], [1.8, 1.8]]) p.box(x, y, 0.1, 0.1, 6, 18, 'darkwood');
      const lu = p.P(1, 1, 6); p.px(lu[0], lu[1], '#ffe28a'); p.px(lu[0] - 6, lu[1] + 3, '#ffe28a'); p.px(lu[0] + 6, lu[1] + 3, '#ffe28a');
    },
    columna(p) {
      p.box(0.15, 0.15, 0.7, 0.7, 0, 5, 'stone', 'stone', 'paving');
      p.box(0.32, 0.32, 0.36, 0.36, 5, 34, 'marbleS');
      for (let z = 9; z < 34; z += 6) { const a = p.P(0.32, 0.68, z), b2 = p.P(0.68, 0.68, z); p.line(a, b2, 'rgba(120,110,90,0.4)'); }
      p.box(0.26, 0.26, 0.48, 0.48, 34, 37, 'gilt', 'gilt', 'gilt');
      const t = p.P(0.5, 0.5, 40); for (const [x, y, c] of [[0, 0, GOLD], [0, -1, GOLD], [-1, -1, GOLD2], [1, -1, GOLD2], [0, -2, GLINT], [0, -3, GOLD]]) p.px(t[0] + x, t[1] + y, c);
    },
    arco(p, col) {
      p.box(0.05, 0.6, 0.5, 0.8, 0, 26, 'marbleS'); p.box(1.45, 0.6, 0.5, 0.8, 0, 26, 'marbleS');
      p.box(0.0, 0.55, 2.0, 0.9, 26, 34, 'marbleS', 'marbleS', 'marbleS');
      p.box(0.0, 0.55, 2.0, 0.9, 34, 36, 'gilt', 'gilt', 'gilt');
      const b = { x: 0.0, y: 0.55, w: 2.0, h: 0.9 };
      p.quad(b, 'L', 0.7, 1.3, 28, 32, rgb(col));
      p.flag(1.0, 1.0, 36, col, 10);
    },
    // Las cuatro Maravillas (V6): 5×5, una etapa visible cada 5 niveles (fase 0 a 6, como la vieja).
    m_faro(p, col, m, tier, lvl) {
      const ph = Math.min(6, Math.floor((lvl || 1) / 5));
      p.box(-0.1, -0.1, 5.2, 5.2, 0, 4, 'stone', 'stone', 'paving');
      p.box(0.5, 0.5, 4, 4, 4, 8, 'stone', 'stone', 'paving');
      for (const [x, y] of [[0.3, 4.1], [4.1, 0.3]]) { p.box(x, y, 0.5, 0.5, 4, 12, 'stone'); const f = p.P(x + 0.25, y + 0.25, 13); p.px(f[0], f[1], '#ffd060'); }
      p.box(1.2, 1.2, 2.6, 2.6, 8, 34, 'stone');
      const b = { x: 1.2, y: 1.2, w: 2.6, h: 2.6 };
      p.door(b, 'L', 1.3, 0.5, 10, 8);
      for (const z of [18, 26]) { p.win(b, 'L', 0.6, z, 0.25, 5); p.win(b, 'R', 1.3, z, 0.25, 5); }
      let top = 34;
      if (ph >= 1) { p.box(1.6, 1.6, 1.8, 1.8, 34, 58, 'plaster'); p.win({ x: 1.6, y: 1.6, w: 1.8, h: 1.8 }, 'L', 0.9, 44, 0.25, 6); top = 58; }
      if (ph >= 4) for (const z of [34, top]) p.box(1.45, 1.45, 2.1, 2.1, z, z + 2, 'gilt', 'gilt', 'paving'); // galerías
      if (ph >= 2) { p.box(1.9, 1.9, 1.2, 1.2, top, top + 16, 'marbleS'); top += 16; }
      // la linterna
      p.box(2.0, 2.0, 1.0, 1.0, top, top + 10, [40, 34, 30], [30, 26, 22], [60, 52, 44]);
      const L = p.P(2.5, 3.0, top + 5);
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) p.px(L[0] + i, L[1] + j, Math.abs(i) + Math.abs(j) < 3 ? '#fff4c0' : '#ffd060');
      if (ph >= 3) { const g = p.P(2.0, 2.5, top + 5); for (let j = -3; j <= 2; j++) { p.px(g[0], g[1] + j, GOLD); p.px(g[0] - 1, g[1] + j, GOLD2); } } // espejo
      p.roof(1.95, 1.95, 1.1, 1.1, top + 10, 12, ph >= 5 ? 'gilt' : 'slate', 0.01, 0.08, 'x');
      if (ph >= 5) { const f = p.P(2.5, 2.5, top + 24); for (const [x, y, c] of [[0, 0, '#e8701e'], [0, -1, '#f0a030'], [-1, -1, '#e8701e'], [1, -1, '#e8701e'], [0, -2, '#ffd060'], [0, -3, '#fff0a0']]) p.px(f[0] + x, f[1] + y, c); }
      if (ph >= 6) { const t = p.P(2.5, 2.5, top + 30); for (const [dx, dy] of [[0, -4], [-4, -1], [4, -1], [-3, 3], [3, 3], [0, -7]]) p.px(t[0] + dx, t[1] + dy, GLINT); }
      p.flag(1.3, 1.3, 34, col, 12);
    },
    m_coloso(p, col, m, tier, lvl) {
      const ph = Math.min(6, Math.floor((lvl || 1) / 5)), BR = [176, 118, 62], BR2 = [124, 82, 44];
      p.box(-0.1, -0.1, 5.2, 5.2, 0, 4, 'stone', 'stone', 'paving');
      p.box(1.0, 1.0, 3, 3, 4, 18, 'marbleS', 'marbleS', 'marbleS');
      p.box(0.95, 0.95, 3.1, 3.1, 18, 21, 'gilt', 'gilt', 'marbleS');
      p.quad({ x: 1, y: 1, w: 3, h: 3 }, 'L', 1.1, 1.9, 8, 14, rgb(col));
      if (ph === 0) { for (const [x, y] of [[1.4, 2.1], [2.5, 2.1]]) p.box(x, y, 0.6, 0.6, 21, 34, 'plank', 'darkwood'); p.box(1.3, 2.0, 2.0, 0.8, 34, 36, 'plank', 'darkwood', 'plank'); }
      if (ph >= 1 && PK.Fauna) { // pk-50: la estatua con volumen, que se completa por fases
        // sin bandera: detrás de la estatua solo asomaba un pedazo blanco junto al escudo (el color va en el escudo)
        const e = PK.Fauna.coloso(col, { piernas: 1, torso: ph >= 2, cabeza: ph >= 3, lanza: ph >= 4, antorcha: ph >= 5, escudo: ph >= 2 });
        p.img(e.c, e.pies[0], e.pies[1], 2.5, 2.5, 21);
        if (e.llama) { const q = p.P(2.5, 2.5, 21), t = [Math.round(q[0] - e.pies[0] + e.llama[0]), Math.round(q[1] - e.pies[1] + e.llama[1])]; llama(p, t[0], t[1], 2, 7, 0); }
        if (ph >= 6) { const q = p.P(2.5, 2.5, 21), t = [q[0] - e.pies[0] + e.cabeza[0], q[1] - e.pies[1] + e.cabeza[1]]; for (let a = 0; a < 28; a++) { const k = (a / 28) * Math.PI * 2; p.px(Math.round(t[0] + Math.cos(k) * 8), Math.round(t[1] + Math.sin(k) * 2.5), a % 2 ? GOLD : GLINT); } } // halo sobre el yelmo
        return;
      }
      if (ph >= 1) { p.box(1.9, 2.15, 0.45, 0.45, 21, 46, BR, BR2, BR); p.box(2.6, 2.15, 0.45, 0.45, 21, 46, BR, BR2, BR); }
      if (ph >= 2) { p.box(1.8, 2.05, 1.35, 0.7, 44, 52, BR2, BR2, BR); p.box(1.75, 2.0, 1.45, 0.8, 52, 72, BR, BR2, BR); p.box(1.6, 2.05, 1.75, 0.7, 68, 75, BR, BR2, BR); }
      if (ph >= 3) { p.box(2.25, 2.15, 0.5, 0.45, 75, 87, BR, BR2, BR); p.box(2.2, 2.1, 0.6, 0.55, 87, 90, 'gilt', 'gilt', 'gilt'); }
      if (ph >= 4) { p.box(1.4, 2.25, 0.25, 0.25, 50, 72, BR, BR2, BR); const a = p.P(1.52, 2.37, 104), b = p.P(1.52, 2.37, 40); p.line(a, b, '#8a5a30'); p.px(a[0], a[1] - 1, '#c8ccd6'); p.px(a[0], a[1] - 2, '#e0e4ec'); }
      if (ph >= 5) { p.box(3.3, 2.25, 0.25, 0.25, 64, 98, BR, BR2, BR); const t = p.P(3.42, 2.37, 100); for (const [x, y, c] of [[0, 0, '#c84a1c'], [-1, -1, '#e8701e'], [0, -1, '#f0a030'], [1, -1, '#e8701e'], [0, -2, '#ffd060'], [0, -3, '#fff0a0'], [0, -4, '#fff0a0']]) p.px(t[0] + x, t[1] + y, c); }
      if (ph >= 6) { const t = p.P(2.5, 2.4, 96); for (let a = 0; a < 24; a++) { const k = (a / 24) * Math.PI * 2; p.px(t[0] + Math.cos(k) * 9, t[1] + Math.sin(k) * 4, a % 2 ? GOLD : GLINT); } }
      p.flag(0.4, 0.4, 4, col, 16);
    },
    m_jardines(p, col, m, tier, lvl) {
      const ph = Math.min(6, Math.floor((lvl || 1) / 5)), G1 = [96, 154, 62], LEAF = ['#3e7a30', '#5a9a40', '#78b450'];
      p.box(-0.1, -0.1, 5.2, 5.2, 0, 4, 'stone', 'stone', 'paving');
      const pisos = [[0.3, 4.4, 4, 12], [0.9, 3.2, 12, 20], [1.5, 2.0, 20, 28], [2.0, 1.0, 28, 36]].slice(0, 1 + Math.min(3, Math.ceil(ph / 1.5)));
      for (const [o, s, z0, z1] of pisos) {
        p.box(o, o, s, s, z0, z1, 'stone', 'stone', G1);
        for (let i = 0; i < 14; i++) {
          const u = (s * (i + 0.5)) / 14, len = 2 + Math.floor(U.hash(i, z0, 5) * 5);
          for (const side of ['L', 'R']) { const a = side === 'L' ? p.P(o + u, o + s, z1) : p.P(o + s, o + s - u, z1); for (let k = 0; k < len; k++) p.px(a[0], a[1] + k, ph >= 5 && k === len - 1 && U.hash(i, k, z0) > 0.4 ? '#f0d050' : k === len - 1 && U.hash(i, k + 3, z0) > 0.55 ? '#e86a8a' : LEAF[k % 2]); }
        }
        if (ph >= 4) for (const [dx, dy] of [[0.3, 0.3], [s - 0.45, 0.3], [0.3, s - 0.45]]) { const c = p.P(o + dx, o + dy, z1); p.px(c[0], c[1] - 1, '#5a3c22'); for (const [x, y, k] of [[-1, -3, 0], [0, -3, 1], [1, -3, 0], [-2, -4, 0], [-1, -4, 2], [0, -4, 1], [1, -4, 1], [2, -4, 0], [0, -5, 2]]) p.px(c[0] + x, c[1] + y, LEAF[k]); }
      }
      if (ph >= 2) { const a = p.P(2.5, 4.7, 4), top = pisos[pisos.length - 1][3]; for (let z = 4; z < top; z++) { const c = p.P(2.5, 2.5 + (2.2 * (top - z)) / top, z); p.px(c[0], c[1], z % 3 ? '#7ab8ec' : '#bfe0ff'); p.px(c[0] + 1, c[1], '#5a9ad8'); } void a; } // cascada
      const t = pisos[pisos.length - 1], f = p.P(t[0] + t[1] / 2, t[0] + t[1] / 2, t[3]);
      for (const [x, y, c] of [[-2, 0, '#9a9488'], [-1, 0, '#5a9ad8'], [0, 0, '#7ab8ec'], [1, 0, '#5a9ad8'], [2, 0, '#9a9488'], [0, -1, '#bfe0ff'], [0, -2, '#7ab8ec']]) p.px(f[0] + x, f[1] + y, c);
      if (ph >= 6) for (const [dx, dy] of [[0, -6], [-5, -3], [5, -3], [-3, 2], [3, 2]]) p.px(f[0] + dx, f[1] + dy, GLINT);
      p.flag(4.4, 0.4, 4, col, 14);
    },
    m_catedral(p, col, m, tier, lvl) {
      const ph = Math.min(6, Math.floor((lvl || 1) / 5));
      p.box(-0.1, -0.1, 5.2, 5.2, 0, 4, 'stone', 'stone', 'paving');
      const nave = { x: 0.6, y: 1.4, w: 3.8, h: 2.2 };
      p.box(nave.x, nave.y, nave.w, nave.h, 4, ph >= 1 ? 30 : 16, 'stone');
      if (ph >= 1) { for (let i = 0; i < 5; i++) p.win(nave, 'L', 0.5 + i * 0.7, 14, 0.24, 10); p.door(nave, 'R', 1.1, 0.5, 14, 4); }
      if (ph >= 2) { const r = p.P(4.4, 2.5, 22); for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; p.px(r[0] + Math.cos(t) * 3, r[1] + Math.sin(t) * 3, a % 2 ? '#c84a6a' : '#5a8ad8'); } p.px(r[0], r[1], GOLD); }
      if (ph >= 1) p.roof(nave.x, nave.y, nave.w, nave.h, 30, 16, 'slate', 0.7, 0.12, 'x');
      if (ph >= 3) for (const [x, y] of [[0.4, 0.4], [3.6, 0.4]]) { p.box(x, y, 1.0, 1.0, 4, 56, 'stone'); p.win({ x, y, w: 1, h: 1 }, 'L', 0.5, 40, 0.22, 8); p.roof(x, y, 1.0, 1.0, 56, 18, ph >= 6 ? 'gilt' : 'slate', 0.01, 0.08, 'x'); }
      if (ph >= 4) { p.box(2.0, 2.0, 1.0, 1.0, 46, 54, 'marbleS'); p.roof(1.9, 1.9, 1.2, 1.2, 54, 16, 'gilt', 0.01, 0.1, 'x'); }
      if (ph >= 5) for (const x of [0.9, 4.1]) { const c = p.P(x, 0.9, 46); p.px(c[0], c[1], GOLD); p.px(c[0] + 1, c[1], GOLD2); p.px(c[0], c[1] + 1, GOLD2); }
      if (ph === 0) for (const [x, y] of [[0.8, 1.6], [3.6, 1.6], [0.8, 3.2], [3.6, 3.2]]) p.box(x, y, 0.15, 0.15, 4, 26, 'plank', 'darkwood'); // andamios
      if (ph >= 6) { const t = p.P(2.5, 2.5, 76); for (const [dx, dy] of [[0, -4], [-3, -2], [3, -2], [-4, 1], [4, 1]]) p.px(t[0] + dx, t[1] + dy, GLINT); }
      p.flag(0.9, 0.9, ph >= 3 ? 74 : 16, col, 12);
    },
  };
  // Puntos de interés de la exploración (s: 0 sin tocar, 1 resuelto).
  const PDRAW = {
    // ---------- Mazmorras ----------
    cave(p) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.75, 0.3);
      p.box(0.1, 0.1, 1.8, 1.0, 0, 12, 'rock', 'rock', 'rock');
      p.box(0.1, 0.1, 0.9, 1.7, 0, 9, 'rock', 'rock', 'rock');
      p.box(0.4, 0.3, 1.0, 0.6, 12, 18, 'rock', 'rock', 'rock');
      p.quad({ x: 0.1, y: 0.1, w: 1.8, h: 1.0 }, 'L', 1.05, 1.65, 0, 8, '#0e0a10');
      // cristales que asoman
      for (const [x, y, z, h] of [[1.75, 1.2, 0, 10], [1.2, 1.75, 0, 7], [0.6, 0.4, 18, 8], [1.55, 1.45, 0, 6]]) {
        const s = p.P(x, y, z);
        p.fill([[s[0], s[1] - h], [s[0] + 3, s[1] - 2], [s[0], s[1] + 1], [s[0] - 3, s[1] - 2]], '#8ae0f0');
        p.fill([[s[0], s[1] - h], [s[0] + 3, s[1] - 2], [s[0], s[1] + 1]], '#3a9ac0');
      }
    },
    lair(p) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], 'soil', 0.8, 0.3);
      p.box(0.15, 0.1, 1.7, 1.1, 0, 11, 'rock', 'rock', '#5a6a3a');
      p.box(0.1, 0.15, 1.0, 1.6, 0, 8, 'rock', 'rock', '#5a6a3a');
      p.quad({ x: 0.15, y: 0.1, w: 1.7, h: 1.1 }, 'L', 0.95, 1.55, 0, 7, '#100a08');
      const e = p.wp({ x: 0.15, y: 0.1, w: 1.7, h: 1.1 }, 'L', 1.25, 4); p.px(e[0] - 1, e[1], '#ffcc40'); p.px(e[0] + 2, e[1] + 1, '#ffcc40');
      // huesos en la entrada
      for (const [x, y] of [[1.3, 1.6], [1.7, 1.4], [0.9, 1.85]]) { const b = p.P(x, y, 0); p.line([b[0] - 3, b[1]], [b[0] + 3, b[1] - 1], '#e8e0cc'); p.px(b[0] - 3, b[1] - 1, '#e8e0cc'); p.px(b[0] + 3, b[1], '#e8e0cc'); }
      // marcas de garras
      for (let i = 0; i < 3; i++) { const c = p.wp({ x: 0.1, y: 0.15, w: 1.0, h: 1.6 }, 'R', 0.5 + i * 0.12, 6); p.line(c, [c[0] + 2, c[1] + 4], '#3a3430'); }
    },
    crypt(p) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], '#4a5a3a', 1, 0);
      const b = { x: 0.3, y: 0.25, w: 1.3, h: 1.1 };
      p.box(b.x, b.y, b.w, b.h, 0, 15, 'stone');
      p.quad(b, 'L', 0.45, 0.85, 0, 10, '#0c0a10');
      p.roof(b.x, b.y, b.w, b.h, 15, 10, 'slate', 0.05, 0.1, 'x');
      const c = p.P(0.95, 0.8, 26); p.line(c, [c[0], c[1] - 7], '#9a968c'); p.line([c[0] - 2, c[1] - 5], [c[0] + 2, c[1] - 5], '#9a968c');
      // lápidas torcidas
      for (const [x, y, h] of [[0.2, 1.65, 5], [0.7, 1.75, 6], [1.45, 1.6, 4], [1.75, 1.0, 5]]) p.box(x, y, 0.2, 0.1, 0, h, 'stone', 'stone', 'stone');
      const f = p.wp(b, 'L', 0.65, 5); p.px(f[0], f[1], '#7affb0'); p.px(f[0] + 1, f[1] - 2, '#7affb0');
    },
    crater(p) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], '#3a2e28', 1, 0);
      p.fill([p.P(0.6, 0.6, 0), p.P(2.4, 0.6, 0), p.P(2.4, 2.4, 0), p.P(0.6, 2.4, 0)], '#1e1a18', 1, 0);
      // borde de rocas levantadas
      for (let i = 0; i < 6; i++) {
        p.box(0.15 + i * 0.45, 0.1, 0.4, 0.35, 0, 4 + (i % 2) * 3, 'rock', 'rock', 'rock');
        p.box(0.1, 0.15 + i * 0.45, 0.35, 0.4, 0, 4 + ((i + 1) % 2) * 3, 'rock', 'rock', 'rock');
      }
      // la estrella caída: roca negra con vetas azules que brillan
      p.box(1.15, 1.15, 0.7, 0.7, 0, 8, '#2e3850', '#1e2638', '#5a6a8a');
      p.box(1.3, 1.3, 0.4, 0.4, 8, 12, '#2e3850', '#1e2638', '#a8c0e8');
      const s = p.P(1.5, 1.5, 12);
      for (const [dx, dy] of [[0, -6], [6, -2], [-7, 1], [3, 4], [-3, -9]]) p.px(s[0] + dx, s[1] + dy, '#e8f4ff');
      for (let i = 0; i < 4; i++) { p.box(2.6, 0.5 + i * 0.6, 0.35, 0.3, 0, 3 + (i % 2) * 2, 'rock', 'rock', 'rock'); p.box(0.5 + i * 0.6, 2.6, 0.3, 0.35, 0, 3 + ((i + 1) % 2) * 2, 'rock', 'rock', 'rock'); }
    },
    nest(p) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], '#4a3a30', 1, 0);
      p.box(0.2, 0.2, 2.2, 1.4, 0, 20, 'rock', 'rock', 'rock');
      p.box(0.2, 0.2, 1.3, 2.3, 0, 14, 'rock', 'rock', 'rock');
      p.box(0.5, 0.4, 1.2, 0.8, 20, 36, 'rock', 'rock', 'rock');
      p.box(0.8, 0.55, 0.5, 0.4, 36, 46, 'rock', 'rock', 'rock');
      const b = { x: 0.2, y: 0.2, w: 2.2, h: 1.4 };
      p.quad(b, 'L', 1.25, 2.0, 0, 13, '#0a0606');
      const e = p.wp(b, 'L', 1.6, 8); p.px(e[0] - 2, e[1], '#ff3a20'); p.px(e[0] + 2, e[1] - 1, '#ff3a20'); p.px(e[0] - 2, e[1] + 1, '#8a1a10'); p.px(e[0] + 2, e[1], '#8a1a10');
      // montaña de oro y huesos
      p.box(1.6, 1.9, 0.9, 0.7, 0, 3, 'gilt', 'gilt', 'gilt');
      p.box(1.8, 2.05, 0.5, 0.4, 3, 6, 'gilt', 'gilt', 'gilt');
      const g = p.P(2.0, 2.2, 6); p.px(g[0], g[1], '#fff0a0'); p.px(g[0] + 4, g[1] + 2, '#fff0a0');
      for (const [x, y] of [[0.6, 2.7], [1.2, 2.8], [2.6, 1.7]]) { const o = p.P(x, y, 0); p.line([o[0] - 3, o[1]], [o[0] + 3, o[1] - 1], '#e8e0cc'); }
      p.line(p.P(0.6, 0.5, 46), p.P(0.4, 0.3, 54), '#5a5a5a'); p.line(p.P(0.7, 0.5, 46), p.P(0.6, 0.2, 56), '#6a6a6a');
    },
    // H4 (pk-17)
    swamp(p) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], '#3a4a2a', 1, 0);
      p.fill([p.P(0.3, 1.4, 0), p.P(1.6, 1.3, 0), p.P(1.8, 2.7, 0), p.P(0.4, 2.8, 0)], '#2a4a3a', 1, 0);
      p.fill([p.P(0.5, 1.6, 0), p.P(1.4, 1.5, 0), p.P(1.5, 2.4, 0), p.P(0.6, 2.5, 0)], '#3a6a4a', 1, 0);
      // choza de la bruja sobre patas
      for (const [x, y] of [[1.6, 0.5], [2.5, 0.5], [1.6, 1.3], [2.5, 1.3]]) p.box(x, y, 0.12, 0.12, 0, 8, 'darkwood', 'darkwood', 'darkwood');
      const b = { x: 1.5, y: 0.4, w: 1.2, h: 1.0 };
      p.box(b.x, b.y, b.w, b.h, 8, 18, 'darkwood');
      p.win(b, 'L', 0.5, 12, 0.25, 4);
      p.roof(b.x, b.y, b.w, b.h, 18, 10, '#4a5a2a', 0.1, 0.1, 'x');
      const w = p.wp(b, 'L', 0.5, 13); p.px(w[0], w[1], '#9aff7a'); p.px(w[0] + 1, w[1], '#9aff7a');
      // árbol muerto y fuegos fatuos
      p.line(p.P(0.4, 0.5, 0), p.P(0.4, 0.5, 22), '#3a2a18'); p.line(p.P(0.4, 0.5, 16), p.P(0.1, 0.4, 22), '#3a2a18'); p.line(p.P(0.4, 0.5, 19), p.P(0.7, 0.3, 26), '#3a2a18');
      for (const [x, y, z] of [[1.0, 2.0, 6], [2.4, 2.4, 8], [0.8, 1.0, 10]]) { const f = p.P(x, y, z); p.px(f[0], f[1], '#9affb8'); p.px(f[0], f[1] + 1, '#5aff8a'); p.px(f[0] + 1, f[1] + 1, '#5aff8a'); }
    },
    giants(p) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], 'soil', 0.85, 0.3);
      // muralla de bloques enormes con una puerta altísima
      p.box(0.1, 0.1, 2.8, 0.8, 0, 30, 'rock', 'rock', 'rock');
      p.box(0.1, 0.1, 0.8, 2.8, 0, 26, 'rock', 'rock', 'rock');
      p.quad({ x: 0.1, y: 0.1, w: 2.8, h: 0.8 }, 'L', 1.1, 1.9, 0, 22, '#141010');
      for (const x of [0.1, 0.8, 1.5, 2.2]) p.box(x, 0.05, 0.5, 0.5, 30, 36, 'rock', 'rock', 'rock');
      // el mazo de un gigante tirado y un hueso enorme
      p.box(1.6, 2.0, 1.1, 0.25, 0, 4, '#5a3a20', '#3a2410', '#7a5030');
      p.box(2.5, 1.85, 0.45, 0.55, 0, 9, '#8a8a92', '#5a5a62', '#b0b0b8');
      const h = p.P(1.2, 2.6, 0); p.line([h[0] - 8, h[1]], [h[0] + 8, h[1] - 3], '#e8e0cc'); p.line([h[0] - 8, h[1] + 1], [h[0] + 8, h[1] - 2], '#c8c0a8');
      p.px(h[0] - 9, h[1] - 1, '#f2ead4'); p.px(h[0] + 9, h[1] - 4, '#f2ead4');
    },
    temple(p) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], '#2a5a7a', 1, 0);
      p.fill([p.P(0.2, 0.2, 0), p.P(2.8, 0.2, 0), p.P(2.8, 2.8, 0), p.P(0.2, 2.8, 0)], '#3a7a9a', 1, 0);
      // templo a medio hundir: escalinata, columnas rotas y un frontón ladeado
      p.box(0.5, 0.5, 2.0, 1.6, 0, 4, 'marbleS', 'marbleS', 'paving');
      for (const [x, y, h] of [[0.6, 0.6, 22], [1.3, 0.6, 18], [2.0, 0.6, 24], [0.6, 1.6, 14], [2.0, 1.6, 10]]) p.box(x, y, 0.3, 0.3, 4, h, 'marbleS', 'marbleS', 'marbleS');
      p.box(0.55, 0.55, 1.8, 0.4, 24, 28, 'marbleS', 'marbleS', 'verdigris');
      const g = p.P(1.3, 1.3, 6); p.px(g[0], g[1], '#5ae8e0'); p.px(g[0] + 1, g[1] - 1, '#c8fffa');
      for (const [x, y] of [[0.3, 2.5], [2.6, 2.4], [2.6, 0.3]]) { const o = p.P(x, y, 0); p.px(o[0], o[1], '#c8f0ff'); p.px(o[0] + 2, o[1], '#c8f0ff'); }
    },
    // Lugar legendario (H6): un arco de piedras viejas con una luz dorada; investigado, la luz se apaga
    legend(p, s) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], '#5a6a4a', 1, 0);
      p.fill([p.P(0.4, 0.4, 0), p.P(1.6, 0.4, 0), p.P(1.6, 1.6, 0), p.P(0.4, 1.6, 0)], 'paving', 0.9, 0);
      for (const [x, y, h] of [[0.15, 0.15, 26], [1.55, 0.15, 22], [0.15, 1.55, 20], [1.6, 1.6, 12]]) p.box(x, y, 0.3, 0.3, 0, h, 'rock', 'rock', 'rock');
      p.box(0.1, 0.1, 1.8, 0.35, 26, 30, 'rock', 'rock', 'rock');
      const c = p.P(1, 1, 10), col = s ? '#a8a090' : '#ffe070';
      p.ctx.fillStyle = s ? 'rgba(200,190,160,0.3)' : 'rgba(255,220,110,0.35)'; p.ctx.fillRect(c[0] - 5, c[1] - 6, 11, 11);
      p.ctx.fillStyle = col; p.ctx.fillRect(c[0] - 2, c[1] - 3, 5, 5);
      p.ctx.fillStyle = s ? '#d0c8b0' : '#fff8d0'; p.ctx.fillRect(c[0] - 1, c[1] - 2, 2, 2);
      if (!s) for (const [dx, dy] of [[-8, -10], [9, -6], [-5, 6], [7, 8], [0, -14]]) p.px(c[0] + dx, c[1] + dy, '#fff0a0');
    },
    chest(p, s) {
      p.box(0.25, 0.3, 0.5, 0.35, 0, 5, 'darkwood', 'darkwood', s ? '#2a1a0e' : 'plank');
      p.line(p.P(0.25, 0.65, 3), p.P(0.75, 0.65, 3), '#e8b83a');
      if (s) p.box(0.25, 0.25, 0.5, 0.08, 5, 10, 'plank', 'plank', 'plank');
      else { const c = p.P(0.5, 0.65, 4); p.px(c[0], c[1], '#ffe48a'); }
    },
    ruin(p, s) {
      p.fill([p.P(0, 0, 0), p.P(2, 0, 0), p.P(2, 2, 0), p.P(0, 2, 0)], s ? 'soil' : 'paving', 0.8, 0);
      p.box(0.1, 0.1, 1.8, 0.25, 0, s ? 4 : 14, 'stone'); p.box(0.1, 0.1, 0.25, 1.2, 0, s ? 3 : 10, 'stone');
      p.box(1.4, 0.35, 0.25, 0.25, 0, s ? 2 : 20, 'stone'); p.box(0.5, 1.5, 0.3, 0.3, 0, 4, 'stone', 'stone', 'stone');
      p.box(1.2, 1.3, 0.4, 0.3, 0, 3, 'rock', 'rock', 'rock');
      if (!s) { p.box(0.7, 0.6, 0.25, 0.25, 0, 24, 'stone'); p.box(0.6, 0.5, 0.45, 0.45, 24, 27, 'stone', 'stone', 'paving'); }
    },
    camp(p, s) {
      p.fill([p.P(0, 0, 0), p.P(3, 0, 0), p.P(3, 3, 0), p.P(0, 3, 0)], 'soil', s ? 0.6 : 0.85, 0.5);
      if (s) { for (const [x, y] of [[0.8, 0.8], [1.9, 1.2], [1.0, 2.0]]) p.box(x, y, 0.5, 0.4, 0, 2, '#2a2420', '#1a1614', '#3a3028'); return; }
      for (let i = 0; i <= 9; i++) { p.post(i * 0.33, 0, 9); p.post(0, i * 0.33, 9); }
      const tent = (x, y, mat) => p.roof(x, y, 0.9, 0.8, 0, 13, mat, 0.6, 0, 'x');
      tent(0.4, 0.5, 'canvasR'); tent(1.7, 0.6, '#6a5a44'); tent(0.6, 1.8, '#6a5a44');
      p.box(1.75, 1.75, 0.3, 0.3, 0, 2, '#3a2a1a', '#2a1a10', '#ff7a2a'); { const h = p.P(1.9, 1.9, 2); llama(p, h[0], h[1], 3, 10, 0); }
      p.post(2.6, 2.4, 20);
      const f = p.P(2.6, 2.4, 20);
      p.ctx.fillStyle = '#1a1a1a'; p.ctx.fillRect(f[0] + 1, f[1], 7, 4);
      p.ctx.fillStyle = '#c03028'; p.ctx.fillRect(f[0] + 3, f[1] + 1, 3, 2);
    },
    relic(p, s) {
      p.box(0.15, 0.15, 0.7, 0.7, 0, 3, 'stone', 'stone', 'paving');
      p.box(0.3, 0.3, 0.4, 0.4, 3, 9, 'stone', 'stone', 'stone');
      p.post(0.2, 0.2, 14); p.post(0.75, 0.75, 14);
      if (!s) {
        const c = p.P(0.5, 0.5, 12);
        p.ctx.fillStyle = '#ffe070'; p.ctx.fillRect(c[0] - 1, c[1] - 2, 3, 3);
        p.ctx.fillStyle = '#fff6c0'; p.ctx.fillRect(c[0], c[1] - 3, 1, 1); brilla(p, c[0] + 4, c[1] - 6, 0, '#fff6c0'); brilla(p, c[0] - 4, c[1] - 1, 0.5, '#ffe070');
      }
    },
    watch(p) {
      const b = { x: 0.15, y: 0.15, w: 0.7, h: 0.7 };
      p.box(b.x, b.y, b.w, b.h, 0, 30, 'stone');
      p.box(b.x, b.y, 0.25, b.h, 30, 38, 'stone'); p.box(b.x, b.y, b.w, 0.2, 30, 34, 'stone');
      p.quad(b, 'L', 0.3, 0.42, 14, 20, '#141018');
      p.box(0.7, 0.75, 0.3, 0.25, 0, 3, 'rock', 'rock', 'rock');
    },
  };
  S.pintar.BDRAW = BDRAW;
  const PTOP = { chest: 14, ruin: 34, camp: 30, relic: 22, watch: 46, cave: 30, lair: 26, crypt: 36, crater: 24, nest: 60, swamp: 36, giants: 44, temple: 36, legend: 40 };

  const BTOP = { arbol: 64, fuerte: 66, granporton: 58, granportonv: 58, establo: 40, tc: 68, house: 32, lumber: 28, mining: 36, mill: 38, farm: 20, market: 22, sawmill: 34, cartwright: 32, tavern: 48, wishwell: 44, arena: 30, beasthouse: 34, observatory: 74, sanctum: 50, runeforge: 46, dragontower: 92, herbolario: 34, titanforge: 52, faro: 100, library: 42, barracks: 40, tower: 58, guild: 52, masonry: 34, smelter: 66, forge: 48, university: 62, granary: 40, warehouse: 48, builder: 30, scout: 46, scriptorium: 48, monastery: 62, steelworks: 62, workshop: 50, wonder: 92, gardens: 46, archive: 62, colossus: 84, muelle: 32, farol: 36, banca: 16, pozo: 30, frutal: 36, estandarte: 40, hoguera: 30, fuente: 40, jardin: 8, plaza: 8, estanque: 18, estatua: 38, glorieta: 40, escenario: 36, columna: 46, arco: 48, m_faro: 112, m_coloso: 112, m_jardines: 60, m_catedral: 84 };
  // Tramos de nivel: 1-3, 4-6, 7-9, 10-12, 13-15, 16-19 y 20+ (cada era sube 2 niveles el tope).
  S.tier = lvl => (lvl >= 20 ? 6 : lvl >= 16 ? 5 : lvl >= 13 ? 4 : lvl >= 10 ? 3 : lvl >= 7 ? 2 : lvl >= 4 ? 1 : 0);
  // Alto extra del lienzo cuando el edificio crece (campanario, linterna, chapitel, pendones, fases de la Maravilla).
  const TALL = { library: 10, tower: 12, wonder: 0 };
  const wonderPhase = lvl => Math.min(6, Math.floor((lvl || 1) / 5));
  const btopBase = type => (D.temaActivo === 'mar' && S.BTOP_MAR[type]) || BTOP[type] || 40;
  S.btop = (type, lvl) => {
    const t = S.tier(lvl || 1);
    return btopBase(type) + (t >= 3 ? 7 + (TALL[type] || 0) : t >= 2 ? 5 : 0) +(type === 'wonder' || (D.WONDERS && D.WONDERS.includes(type)) ? wonderPhase(lvl) * 4 + (wonderPhase(lvl) >= 3 ? 14 : 0) : 0);
  };
  const bkey = (type, lvl) => S.tier(lvl || 1) + (type === 'wonder' || (D.WONDERS && D.WONDERS.includes(type)) ? '.' + wonderPhase(lvl) : '');

  // Color comprado en la tienda del reino (V8): solo cambia cómo ves tus banderas y estandartes.
  let colorTienda = null;
  S.colorPropio = function (col) {
    if (String(col) === String(colorTienda)) return;
    colorTienda = col;
    for (const k in BCACHE) if (k.includes('|p|')) delete BCACHE[k];
  };
  S.ownerColor = function (owner) {
    if (owner === 'p') return colorTienda || D.PLAYER_COLOR;
    const b = D.BOTS.find(x => x.id === owner);
    return b ? b.color : [150, 150, 150];
  };

  // Daltonismo (resto de U6): además del color, cada reino lleva un patrón (rayas, puntos, cuadros…) en el
  // territorio del mapa y del minimapa, en sus bordes y en su escudo; el tuyo va liso. Solo con el modo activo.
  S.daltonico = () => document.documentElement.classList.contains('daltonico');
  S.patronDe = slot => (slot === undefined || slot === null || slot < 0 || slot === D.MY_SLOT ? -1 : slot % 6);
  S.patronSlotDe = function (owner) { // el patrón de un dueño ('p', id de bot o de jugador)
    const m = /^b(\d+)$/.exec(owner || ''); // D.ownerOfSlot: la casilla i es 'b' + i (la tuya, 'p')
    return m ? S.patronDe(+m[1]) : -1;
  };
  S.enPatron = function (p, x, y) {
    if (p === 0) return (x + y) % 4 === 0;                 // diagonal
    if (p === 1) return x % 3 === 0 && y % 3 === 0;        // puntos
    if (p === 2) return y % 3 === 0;                       // rayas horizontales
    if (p === 3) return x % 3 === 0;                       // rayas verticales
    if (p === 4) return ((x >> 1) + (y >> 1)) % 2 === 0;   // cuadros
    if (p === 5) return (((x - y) % 4) + 4) % 4 === 0;     // la otra diagonal
    return false;
  };
  S.GUIONES = [[10, 4], [2, 3], [10, 3, 2, 3], [5, 5], [16, 4], [2, 2, 7, 2]];
  const TRAMAS = {};
  S.trama = function (ctx, p, rgb, a) { // relleno con el patrón del reino (para el modo territorio)
    const key = p + ':' + rgb.join(',') + ':' + a;
    if (!TRAMAS[key]) {
      const c = mk(36, 36), x = c.getContext('2d'); // 12 × 12 celdas de 3 px: a zoom 1 se sigue leyendo
      x.fillStyle = 'rgba(' + rgb.join(',') + ',' + a * 0.4 + ')'; x.fillRect(0, 0, 36, 36);
      x.fillStyle = 'rgba(' + rgb.join(',') + ',' + Math.min(1, a * 2.6) + ')';
      for (let y = 0; y < 12; y++) for (let i = 0; i < 12; i++) if (S.enPatron(p, i, y)) x.fillRect(i * 3, y * 3, 3, 3);
      TRAMAS[key] = c;
    }
    return ctx.createPattern(TRAMAS[key], 'repeat');
  };

  const BCACHE = {};
  // chica (pk-90): las decoraciones de una casilla llevan una sombra redonda a su medida, no la del lote entero
  function isoSprite(w, h, top, flat, draw, tier, deco, chica, esp) {
    const MX = 10, cw = (w + h) * 16 + MX * 2, ch = (w + h) * 8 + top + 6;
    const c = mk(cw, ch), ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const ox = h * 16 + MX, oy = top;
    const p = painter(ctx, ox, oy, tier, esp && w === h), meta = { smoke: [], hub: null };
    animUsa = false;
    draw(p, meta);
    if (deco && !flat) adorn(p, w, h, deco, tier || 0);
    const vivo = animUsa;
    const im = ctx.getImageData(0, 0, cw, ch), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    ctx.putImageData(im, 0, 0);
    if (!flat) {
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = 'rgba(8,14,4,0.34)';
      if (chica) { const q = p.P0(w / 2, h / 2, 0); ctx.beginPath(); ctx.ellipse(q[0] + 4, q[1] + 1, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); }
      else { // la sombra cae siempre al mismo lado, también en espejo (P0)
        const s = [p.P0(0.2, 0, 0), p.P0(w + 0.45, -0.25, 0), p.P0(w + 0.45, h + 0.15, 0), p.P0(0.2, h + 0.1, 0)];
        ctx.beginPath(); ctx.moveTo(s[0][0] + 5, s[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(s[i][0] + 5, s[i][1]); ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    return withMask({ c, ox, oy, smoke: meta.smoke, hub: meta.hub, hubR: meta.hubR, tier: tier || 0, vivo, cuadros: meta.cuadros || CUADROS });
  }
  // ---------- Edificios en movimiento (pk-100) ----------
  // spr.hacer(f, on) vuelve a pintar el edificio en otro cuadro. S.cuadro junta los cuadros de a uno (cada vista gasta de
  // S.presCuadros, que render.js repone) y, cuando los tiene, guarda una base con lo que no cambia y un parche chico por
  // cuadro: repetir el edificio entero 8 veces ocupaba 8 veces la memoria. Devuelve null mientras no está listo.
  S.presCuadros = 0;
  S.cuadro = function (spr, on, f) {
    if (!spr.vivo || !spr.hacer) return null;
    const an = spr.anim || (spr.anim = {}), k = on ? 'on' : 'off', a = an[k] || (an[k] = { im: [] });
    if (a.base) return a.p[f % a.p.length];
    if (S.presCuadros <= 0) return null;
    S.presCuadros--;
    const c = spr.hacer(a.im.length, on).c, w = c.width, h = c.height;
    a.im.push(c.getContext('2d').getImageData(0, 0, w, h));
    if (a.im.length < spr.cuadros) return null;
    const px = a.im.map(i => new Uint32Array(i.data.buffer)), n = w * h, cambia = new Uint8Array(n);
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0; i < n; i++) for (let j = 1; j < px.length; j++) if (px[j][i] !== px[0][i]) { cambia[i] = 1; const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; break; }
    const b = mk(w, h), im = new ImageData(new Uint8ClampedArray(a.im[0].data), w, h), q = new Uint32Array(im.data.buffer);
    for (let i = 0; i < n; i++) if (cambia[i]) q[i] = 0;
    b.getContext('2d').putImageData(im, 0, 0);
    a.base = b; a.p = px.map((d, j) => {
      if (x1 < 0) return { base: b, c: null };
      if (j) for (let i = 0; i < j; i++) if (px[i].every((v, z) => !cambia[z] || v === d[z])) return i; // un cuadro repetido no se guarda dos veces
      const pw = x1 - x0 + 1, ph = y1 - y0 + 1, im2 = new ImageData(pw, ph), o = new Uint32Array(im2.data.buffer);
      for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const i = (y + y0) * w + x + x0; if (cambia[i]) o[y * pw + x] = d[i]; }
      const pc = mk(pw, ph); pc.getContext('2d').putImageData(im2, 0, 0);
      return { base: b, c: pc, x: x0, y: y0 };
    });
    a.p = a.p.map(v => (typeof v === 'number' ? a.p[v] : v));
    a.im = null;
    return a.p[f % a.p.length];
  };
  function conCuadros(spr, hacer) {
    spr.hacer = (f, on) => { animF = f; animN = spr.cuadros; animOn = on; paraLeer = true; try { return hacer(); } finally { paraLeer = false; animF = 0; animN = CUADROS; animOn = true; } };
    return spr;
  }
  // Aspectos del Pase del Reino (js/ui/pase.js): solo para tus edificios. {col, techo, id}: el color de banderas
  // y estandartes y el material de los techos. La caché los separa por id.
  const ASP_B = {}, ASP_T = {};
  S.aspectoEdificio = function (type, a) {
    const antes = ASP_B[type] ? ASP_B[type].id : null;
    if (a) ASP_B[type] = a; else delete ASP_B[type];
    if (antes !== (a ? a.id : null)) for (const k in BCACHE) if (k.startsWith(type + '|p|')) delete BCACHE[k];
  };
  S.colorTropa = function (type, col) { if (col) ASP_T[type] = col; else delete ASP_T[type]; };
  S.colorDeTropa = type => ASP_T[type] || D.PLAYER_COLOR;
  // pk-36: un edificio puede llevar su propio aspecto (b.asp, elegido en su panel o en la ventana Aspectos):
  // 'normal' es sin aspecto, un id del Pase es ese aspecto y vacío sigue al de su tipo (ASP_B)
  const ASP_OV = {};
  const aspDeId = ov => {
    if (!(ov in ASP_OV)) {
      const a = D.aspecto ? D.aspecto(ov) : null;
      ASP_OV[ov] = a && a.o && (a.tipo === 'edificio' || a.tipo === 'deco') ? { b: a.o.b, col: a.o.col || a.T.col, techo: a.o.techo || null, id: ov } : null;
    }
    return ASP_OV[ov];
  };
  // pk-80 (pedido del dueño: «que las skins las pueda ver todo el mundo»): los aspectos de los vecinos llegan con el
  // sync (net.js → S.aspectosAjenos(owner, {b: {tipo: id}, c: [r, g, b]})); sus edificios piden el suyo por b.asp.
  const ASP_REM = {};
  S.aspectosAjenos = function (owner, a) {
    const antes = JSON.stringify(ASP_REM[owner] || null);
    if (a) { const b = {}; for (const t in a.b || {}) { const o = aspDeId(String(a.b[t])); if (o && o.b === t) b[t] = o; } ASP_REM[owner] = { b, col: Array.isArray(a.c) && a.c.length === 3 ? a.c.map(v => U.clamp(Math.round(+v || 0), 0, 255)) : null }; }
    else delete ASP_REM[owner];
    if (antes !== JSON.stringify(ASP_REM[owner] || null)) for (const k in BCACHE) if (k.includes('|' + owner + '|')) delete BCACHE[k];
  };
  // el color de banderas y estandartes de un reino: el tuyo (tienda o Pase) o el que eligió un vecino
  S.colorBanderas = owner => (owner !== 'p' && ASP_REM[owner] && ASP_REM[owner].col) || S.ownerColor(owner);
  S.aspectoDe = function (type, owner, ov) {
    if (owner !== 'p') {
      const R = ASP_REM[owner];
      if (!R || ov === 'normal') return null;
      const o = ov ? aspDeId(ov) : null;
      return o && o.b === type ? o : R.b[type] || null;
    }
    if (!ov) return ASP_B[type] || null;
    if (ov === 'normal') return null;
    const o = aspDeId(ov);
    return o && o.b === type ? o : ASP_B[type] || null;
  };
  let techoAsp = null;
  // pk-91: espejo. Solo dos posiciones: la normal y la reflejada de izquierda a derecha (las dos caras del frente
  // cambian de lado, así que nunca se ve la espalda). Se redibuja con el pintor en espejo (painter esp), no se voltea
  // la imagen: así la luz y la sombra siguen del lado de todo el pueblo. Solo en huellas cuadradas: ahí ox = ancho/2 y
  // el reflejo cae exacto sobre las mismas casillas (mina, establo y portones ocupan un rectángulo y quedarían corridos).
  S.espejable = type => { const d = D.BUILD[type]; return !!(d && d.w === d.h && !d.porton && type !== 'arbol'); };
  S.building = function (type, owner, lvl, ov, esp) {
    if (D.BUILD[type] && D.BUILD[type].porton) { const st = PK.Game && PK.Game.state; return S.porton(type, owner, owner === 'p' && st && st.def ? st.def.tier : 2, 0, ov); }
    esp = !!esp && S.espejable(type);
    const tier = S.tier(lvl || 1), asp = S.aspectoDe(type, owner, ov), key = type + '|' + owner + '|' + bkey(type, lvl) + (asp ? '|' + asp.id : '') + (esp ? '|e' : '');
    if (BCACHE[key]) return BCACHE[key];
    const def = D.BUILD[type], col = asp && asp.col ? asp.col : S.colorBanderas(owner);
    const mar = D.temaActivo === 'mar' && S.BDRAW_MAR[type];
    // pk-89: un aspecto con dibujo propio (sprites-temas.js) reemplaza el edificio entero; los demás solo cambian el techo
    const propio = !mar && asp && S.ASPDRAW[asp.id], top = S.btop(type, lvl) + (propio ? S.ASPTOP[asp.id] || 0 : 0);
    const draw = propio || mar || BDRAW[type]; // en el mar, su propio dibujo (sprites-mar.js)
    const hacer = () => {
      techoAsp = asp && !propio ? asp.techo : null;
      try { return isoSprite(def.w, def.h, top, def.flat, (p, meta) => draw(p, col, meta, tier, lvl || 1), tier, col, !!def.deco && def.w === 1, esp); } finally { techoAsp = null; }
    };
    const spr = conCuadros(hacer(), hacer); // pk-100: cada cuadro se pinta igual, con otro p.f
    spr.pad = top - btopBase(type); // alto extra arriba (las barras se dibujan donde antes)
    return (BCACHE[key] = spr);
  };

  // pk-43: el Gran Portón. Dos torres con el material de la muralla (empalizada, piedra, sillares, bastión), un arco y,
  // en el paso, dos hojas de madera que se abren (madera) o un rastrillo que sube (piedra o más). frame: 0 cerrado … 4
  // abierto. Se dibuja aparte de S.building porque depende del material de la muralla y de lo abierto.
  const PORC = {};
  S.porton = function (type, owner, wallTier, frame, ov) {
    const asp = S.aspectoDe(type, owner, ov), key = type + '|' + owner + '|' + wallTier + '|' + frame + (asp ? '|' + asp.id : '');
    if (PORC[key]) return PORC[key];
    const def = D.BUILD[type], v = def.porton === 'v', col = asp && asp.col ? asp.col : S.colorBanderas(owner);
    const t = Math.max(1, Math.min(4, wallTier || 1)), H = [0, 24, 30, 34, 38][t];
    const mat = ['', 'bark', 'stone', 'paving', 'slate'][t], top = ['', 'logend', 'paving', 'marbleS', 'paving'][t];
    const abre = frame / 4;
    // pk-55: dos dibujos del mismo tamaño. «fondo» (el piso del paso, la torre de atrás y las hojas de madera) va antes
    // que quien pasa; «frente» (el rastrillo, el arco y la torre de adelante) después. En uno solo, quien cruzaba la
    // mitad de atrás del paso quedaba debajo de todo el portón y parecía hundirse en el piso.
    const dibujo = parte => isoSprite(def.w, def.h, 58, parte === 'frente', p => {
      const fondo = parte === 'fondo';
      // (a, b): a a lo largo de la muralla, b a través. En el girado se cambian x e y.
      const box = (a, b, la, lb, z0, z1, m1, m2, m3) => (v ? p.box(b, a, lb, la, z0, z1, m1, m2, m3) : p.box(a, b, la, lb, z0, z1, m1, m2, m3));
      const P = (a, b, z) => (v ? p.P(b, a, z) : p.P(a, b, z));
      const torre = a0 => {
        if (t === 1) { // empalizada: torre de troncos con techo de tablas
          for (let i = 0; i < 4; i++) box(a0 + 0.06 + i * 0.22, 0.1, 0.2, 1.8, 0, H + (i % 2 ? 2 : 0), 'bark', 'bark', 'logend');
          box(a0, 0.05, 0.95, 1.9, H - 2, H + 1, 'plank', 'plank', 'plank');
          return;
        }
        box(a0 + 0.04, 0.05, 0.92, 1.9, 0, H, mat, mat, top);
        for (let i = 0; i < 4; i++) { box(a0 + 0.04 + (i % 2) * 0.66, i < 2 ? 0.05 : 1.65, 0.26, 0.3, H, H + 4, mat, mat, top); } // almenas
        // tronera y antorcha
        const q = P(a0 + 0.5, 1.95, H * 0.62);
        p.ctx.fillStyle = '#141018'; p.ctx.fillRect(q[0] - 1, q[1] - 3, 2, 5);
        const tq = P(a0 + 0.95, 1.95, H * 0.45);
        p.ctx.fillStyle = '#3a2a1a'; p.ctx.fillRect(tq[0], tq[1], 1, 3);
        p.ctx.fillStyle = '#ffb040'; p.ctx.fillRect(tq[0] - 1, tq[1] - 2, 3, 2); p.ctx.fillStyle = '#fff0a0'; p.ctx.fillRect(tq[0], tq[1] - 3, 1, 1);
      };
      if (fondo) {
      torre(0);
      // suelo del paso
      box(1, 0.1, 2, 1.8, 0, 1, 'paving', 'paving', 'paving');
      }
      if (t === 1 && fondo) { // dos hojas que giran hacia afuera
        const th = abre * Math.PI * 0.45, c = Math.cos(th), s2 = Math.sin(th), hz = H - 6;
        for (const [h0, dir] of [[1, 1], [3, -1]]) {
          const e = [h0 + dir * c * 0.98, 1 + s2 * 0.98];
          p.fill([P(h0, 1, 0), P(e[0], e[1], 0), P(e[0], e[1], hz), P(h0, 1, hz)], 'plank', dir > 0 ? 1.1 : 0.85);
          for (let k = 1; k < 4; k++) { const f = k / 4, m = [h0 + (e[0] - h0) * f, 1 + (e[1] - 1) * f]; p.line(P(m[0], m[1], 1), P(m[0], m[1], hz - 1), '#5a3a20'); } // tablas
          for (const zz of [hz * 0.22, hz * 0.7]) { p.line(P(h0, 1, zz), P(e[0], e[1], zz), '#2a2228'); p.line(P(h0, 1, zz + 1), P(e[0], e[1], zz + 1), '#4a4248'); } // herrajes
          p.line(P(e[0], e[1], 0), P(e[0], e[1], hz), '#2a1a0e');
        }
      } else if (t > 1 && !fondo) { // rastrillo de hierro que sube
        const z0 = abre * (H - 8), hz = H - 6;
        if (z0 < hz - 1) p.fill([P(1.05, 1, Math.min(hz, z0)), P(2.95, 1, Math.min(hz, z0)), P(2.95, 1, hz), P(1.05, 1, hz)], '#1a1418'); // la sombra del paso detrás
        for (let i = 0; i <= 6; i++) { const a = 1.05 + i * 0.315, q0 = P(a, 1, Math.min(hz, z0)), q1 = P(a, 1, hz); p.line(q0, q1, '#6a6a74'); p.line([q0[0] + 1, q0[1]], [q1[0] + 1, q1[1]], '#3a3a40'); }
        for (let z = z0 + 2; z < hz; z += 4) p.line(P(1.05, 1, z), P(2.95, 1, z), '#8a8a94');
        if (abre < 0.9) for (let i = 0; i <= 6; i++) { const a = 1.05 + i * 0.315, q = P(a, 1, z0); p.px(q[0], q[1], '#8a8a94'); } // puntas
      }
      if (fondo) return;
      // arco del paso, con escudo del reino
      box(1, 0.6, 2, 0.8, H - 6, H, mat === 'bark' ? 'plank' : mat, mat === 'bark' ? 'plank' : mat, top);
      const e = P(2, 1.4, H - 3);
      p.ctx.fillStyle = rgb(col); p.ctx.fillRect(e[0] - 2, e[1] - 2, 5, 5);
      p.ctx.fillStyle = t >= 3 ? '#e8b83a' : rgb(sc(col, 1.3)); p.ctx.fillRect(e[0], e[1] - 1, 1, 3); p.ctx.fillRect(e[0] - 1, e[1], 3, 1);
      torre(3);
      // estandartes en las torres (desde los sillares), que flamean con el cuadro
      if (t >= 2) for (const a0 of [0.5, 3.5]) { const q = v ? [1.0, a0] : [a0, 1.0]; p.flag(q[0], q[1], H + 4, col, 10 + (frame % 2)); }
    }, t >= 3 ? 3 : t >= 2 ? 2 : 0, null);
    const spr = dibujo('fondo');
    spr.frente = dibujo('frente');
    spr.pad = spr.frente.pad = 0;
    return (PORC[key] = spr);
  };

  // Suelo alrededor de los edificios según la era del reino: tierra pisada (II), grava (III-IV), adoquín (V-VII)
  // y losas de mármol con ribete de oro (VIII+). Plano, con el borde tramado para que se funda con el pasto.
  const APRONC = {};
  S.apronStyle = era => (era >= 8 ? 4 : era >= 5 ? 3 : era >= 3 ? 2 : era >= 2 ? 1 : 0);
  S.apron = function (w, h, style) {
    const key = w + 'x' + h + '|' + style;
    if (APRONC[key]) return APRONC[key];
    const m = 0.6, W2 = w + 2 * m, H2 = h + 2 * m, cw = Math.ceil((W2 + H2) * 16) + 2, ch = Math.ceil((W2 + H2) * 8) + 2;
    const ox = Math.round(H2 * 16) + 1, oy = 1, pb = new PB(cw, ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const sx = x + 0.5 - ox, sy = y + 0.5 - oy, u = (sx / 16 + sy / 8) / 2, v = (sy / 8 - sx / 16) / 2;
      if (u < 0 || v < 0 || u > W2 || v > H2) continue;
      const e = Math.min(u, v, W2 - u, H2 - v), hh = U.hash(x, y, 31);
      if (e < 0.3 && hh > e / 0.3) continue; // borde tramado
      let c;
      if (style === 1) { c = sc([146, 116, 76], 0.9 + hh * 0.12); if (hh > 0.975) c = [176, 150, 112]; }
      else if (style === 2) c = sc([150, 144, 130], 0.8 + U.hash(x >> 1, y, 5) * 0.32);
      else {
        const k = style === 4 ? 2 : 4, row = Math.floor(v * k), col = Math.floor(u * k + (row & 1) * 0.5);
        const fu = u * k + (row & 1) * 0.5 - col, fv = v * k - row, mortar = fu < 0.1 || fv < 0.12;
        const base = style === 4 ? [224, 220, 208] : [160, 152, 136];
        c = mortar ? sc(base, 0.7) : sc(base, 0.9 + U.hash(col, row, 13) * 0.18 + hh * 0.04);
        if (style === 4 && e < 0.46 && e > 0.36) c = [214, 170, 64];
      }
      pb.set(x, y, c, style === 1 ? 200 : 235);
    }
    return (APRONC[key] = { c: pb.canvas(), ox, oy: oy + Math.round(16 * m) });
  };
  // Murallas. mask: 1 = sigue hacia -y, 2 = +x, 4 = +y, 8 = -x. Se dibujan con los mismos bloques que los
  // edificios: estacas de troncos, piedra, sillares con almenas o bastión de pizarra.
  const WALLC = {};
  S.wall = function (mask, tier, gate, col) {
    const key = mask + '|' + tier + '|' + (gate ? 1 : 0) + '|' + col;
    if (WALLC[key]) return WALLC[key];
    const H = [0, 12, 12, 15, 19][tier], mat = ['', 'bark', 'stone', 'paving', 'slate'][tier], top = ['', 'logend', 'paving', 'marbleS', 'paving'][tier];
    return (WALLC[key] = isoSprite(1, 1, 34, false, p => {
      const t = 0.36, a = (1 - t) / 2;
      if (gate) {
        const alongX = (mask & 10) || !(mask & 5);
        const posts = alongX ? [[0, a], [0.72, a]] : [[a, 0], [a, 0.72]];
        const pm = tier === 1 ? 'darkwood' : mat;
        p.box(posts[0][0], posts[0][1], alongX ? 0.28 : t, alongX ? t : 0.28, 0, H + 6, pm, pm, top);
        if (alongX) p.box(0.28, a + 0.06, 0.44, t - 0.12, 0, H - 2, 'darkwood', 'darkwood', 'plank');
        else p.box(a + 0.06, 0.28, t - 0.12, 0.44, 0, H - 2, 'darkwood', 'darkwood', 'plank');
        if (alongX) p.box(0.2, a, 0.6, t, H - 2, H + 2, pm, pm, top); else p.box(a, 0.2, t, 0.6, H - 2, H + 2, pm, pm, top);
        p.box(posts[1][0], posts[1][1], alongX ? 0.28 : t, alongX ? t : 0.28, 0, H + 6, pm, pm, top);
        const f = p.P(0.5, 0.5, H + 2);
        p.ctx.fillStyle = rgb(col); p.ctx.fillRect(f[0] - 1, f[1] - 2, 3, 4);
        p.ctx.fillStyle = '#e8b83a'; p.ctx.fillRect(f[0], f[1] - 1, 1, 1);
        return;
      }
      const segs = [];
      if (mask & 1) segs.push([a, 0, t, 0.5 - a]);
      if (mask & 8) segs.push([0, a, 0.5 - a, t]);
      segs.push([a, a, t, t, true]);
      if (mask & 2) segs.push([0.5 + t / 2, a, 0.5 - t / 2, t]);
      if (mask & 4) segs.push([a, 0.5 + t / 2, t, 0.5 - t / 2]);
      for (const [x, y, w, h, post] of segs) {
        if (tier === 1) {
          // empalizada: estacas de troncos de altura despareja
          const alongX = w >= h, n = Math.max(1, Math.round((alongX ? w : h) / 0.16));
          for (let i = 0; i < n; i++) {
            const sx = alongX ? x + (i * w) / n : x + 0.1, sy = alongX ? y + 0.1 : y + (i * h) / n;
            p.box(sx, sy, 0.15, 0.15, 0, H + (post ? 3 : 0) + ((i + Math.round(x * 7 + y * 3)) % 2 ? 1 : -1), 'bark', 'bark', 'logend');
          }
          continue;
        }
        p.box(x, y, w, h, 0, post ? H + 3 : H, mat, mat, top);
        if (tier >= 3) { // almenas
          const alongX = w >= h, n = Math.max(1, Math.floor((alongX ? w : h) / 0.2));
          for (let i = 0; i < n; i += 2) {
            const mx = alongX ? x + i * 0.2 : x, my = alongX ? y : y + i * 0.2;
            p.box(mx, my, alongX ? 0.12 : w, alongX ? h : 0.12, post ? H + 3 : H, (post ? H + 3 : H) + 3, mat, mat, top);
          }
        }
        if (tier === 4 && post) p.flag(0.5, 0.5, H + 6, col, 9);
      }
    }));
  };

  S.poi = function (kind, solved) {
    const key = 'poi|' + kind + '|' + (solved ? 1 : 0);
    if (BCACHE[key]) return BCACHE[key];
    const def = D.POI[kind];
    if (def.dungeon) return (BCACHE[key] = isoSprite(1, 1, ETOP[kind], false, p => PENT[kind](p))); // pk-62: solo la entrada
    const hacer = () => isoSprite(def.w, def.h, PTOP[kind], false, p => PDRAW[kind](p, solved ? 1 : 0));
    return (BCACHE[key] = conCuadros(hacer(), hacer));
  };
  // pk-62 (pedido del dueño): de cada mazmorra el mapa muestra solo la entrada, en una casilla que se pisa. Cada tipo
  // con lo suyo de los dibujos grandes de arriba (PDRAW), en chico: la roca y los cristales de la cueva, los ojos de
  // la guarida, el mausoleo de la cripta, el brillo azul del cráter, el oro del nido…
  const suelo1 = (p, c, l) => p.fill([p.P(0, 0, 0), p.P(1, 0, 0), p.P(1, 1, 0), p.P(0, 1, 0)], c, l || 1, 0);
  const boca = (p, b, u0, u1, z, c) => p.quad(b, 'L', u0, u1, 0, z, c || '#0e0a10');
  const ETOP = { cave: 18, lair: 16, crypt: 26, crater: 10, nest: 26, swamp: 16, giants: 26, temple: 20 };
  const PENT = {
    cave(p) {
      suelo1(p, 'soil', 0.75);
      const b = { x: 0.08, y: 0.1, w: 0.84, h: 0.62 };
      p.box(b.x, b.y, b.w, b.h, 0, 9, 'rock', 'rock', 'rock');
      p.box(0.25, 0.18, 0.45, 0.35, 9, 13, 'rock', 'rock', 'rock');
      boca(p, b, 0.24, 0.62, 6);
      for (const [x, y, h] of [[0.86, 0.82, 7], [0.2, 0.85, 5]]) {
        const c = p.P(x, y, 0);
        p.fill([[c[0], c[1] - h], [c[0] + 2, c[1] - 1], [c[0], c[1] + 1], [c[0] - 2, c[1] - 1]], '#8ae0f0');
        p.fill([[c[0], c[1] - h], [c[0] + 2, c[1] - 1], [c[0], c[1] + 1]], '#3a9ac0');
      }
    },
    lair(p) {
      suelo1(p, 'soil', 0.8);
      const b = { x: 0.1, y: 0.08, w: 0.82, h: 0.66 };
      p.box(b.x, b.y, b.w, b.h, 0, 9, 'rock', 'rock', '#5a6a3a');
      boca(p, b, 0.2, 0.62, 6, '#100a08');
      const e = p.wp(b, 'L', 0.41, 3); p.px(e[0] - 1, e[1], '#ffcc40'); p.px(e[0] + 2, e[1] + 1, '#ffcc40');
      const o = p.P(0.75, 0.9, 0); p.line([o[0] - 3, o[1]], [o[0] + 3, o[1] - 1], '#e8e0cc'); p.px(o[0] - 3, o[1] - 1, '#e8e0cc'); p.px(o[0] + 3, o[1], '#e8e0cc');
    },
    crypt(p) {
      suelo1(p, '#4a5a3a');
      const b = { x: 0.18, y: 0.12, w: 0.64, h: 0.56 };
      p.box(b.x, b.y, b.w, b.h, 0, 11, 'stone');
      boca(p, b, 0.18, 0.46, 7, '#0c0a10');
      p.roof(b.x, b.y, b.w, b.h, 11, 7, 'slate', 0.05, 0.08, 'x');
      const c = p.P(0.5, 0.4, 19); p.line(c, [c[0], c[1] - 5], '#9a968c'); p.line([c[0] - 2, c[1] - 3], [c[0] + 2, c[1] - 3], '#9a968c');
      const f = p.wp(b, 'L', 0.32, 3); p.px(f[0], f[1], '#7affb0');
      p.box(0.82, 0.8, 0.12, 0.06, 0, 4, 'stone', 'stone', 'stone');
    },
    crater(p) {
      suelo1(p, '#3a2e28');
      p.fill([p.P(0.22, 0.22, 0), p.P(0.78, 0.22, 0), p.P(0.78, 0.78, 0), p.P(0.22, 0.78, 0)], '#1e1a18', 1, 0);
      for (const [x, y, h] of [[0.05, 0.1, 4], [0.45, 0.04, 5], [0.08, 0.5, 5], [0.8, 0.4, 3], [0.4, 0.82, 3]]) p.box(x, y, 0.18, 0.16, 0, h, 'rock', 'rock', 'rock');
      p.box(0.4, 0.4, 0.2, 0.2, 0, 5, '#2e3850', '#1e2638', '#a8c0e8');
      const s = p.P(0.5, 0.5, 5); p.px(s[0], s[1] - 4, '#e8f4ff'); p.px(s[0] + 4, s[1] - 1, '#e8f4ff');
    },
    nest(p) {
      suelo1(p, '#4a3a30');
      const b = { x: 0.1, y: 0.1, w: 0.8, h: 0.62 };
      p.box(b.x, b.y, b.w, b.h, 0, 13, 'rock', 'rock', 'rock');
      p.box(0.28, 0.2, 0.4, 0.32, 13, 20, 'rock', 'rock', 'rock');
      boca(p, b, 0.3, 0.66, 9, '#0a0606');
      const e = p.wp(b, 'L', 0.48, 5); p.px(e[0] - 2, e[1], '#ff3a20'); p.px(e[0] + 2, e[1] - 1, '#ff3a20');
      p.box(0.62, 0.8, 0.3, 0.16, 0, 2, 'gilt', 'gilt', 'gilt');
      const g = p.P(0.77, 0.88, 2); p.px(g[0], g[1] - 1, '#fff0a0');
    },
    swamp(p) {
      suelo1(p, '#3a4a2a');
      p.fill([p.P(0.15, 0.2, 0), p.P(0.85, 0.15, 0), p.P(0.88, 0.8, 0), p.P(0.18, 0.85, 0)], '#3a6a4a', 1, 0);
      p.fill([p.P(0.3, 0.34, 0), p.P(0.7, 0.32, 0), p.P(0.72, 0.68, 0), p.P(0.32, 0.7, 0)], '#0e1a14', 1, 0);
      // piedras con musgo alrededor del pozo y un tronco muerto con la lámpara de la bruja
      for (const [x, y, h] of [[0.18, 0.3, 3], [0.62, 0.16, 4], [0.74, 0.58, 3], [0.36, 0.74, 2]]) p.box(x, y, 0.16, 0.14, 0, h, 'rock', 'rock', '#5a7a3a');
      p.box(0.06, 0.12, 0.12, 0.12, 0, 16, 'darkwood', 'darkwood', 'darkwood');
      p.line(p.P(0.12, 0.18, 12), p.P(-0.05, 0.05, 17), '#3a2a18'); p.line(p.P(0.12, 0.18, 14), p.P(0.3, 0.05, 20), '#3a2a18');
      const l = p.P(0.3, 0.05, 18); p.px(l[0], l[1], '#9aff7a'); p.px(l[0], l[1] + 1, '#5aff8a');
      for (const [x, y] of [[0.85, 0.3], [0.9, 0.42], [0.25, 0.88]]) p.line(p.P(x, y, 0), p.P(x, y, 6), '#6a8a3a');
      for (const [x, y, z] of [[0.5, 0.5, 6], [0.75, 0.7, 9]]) { const f = p.P(x, y, z); p.px(f[0], f[1], '#9affb8'); p.px(f[0], f[1] + 1, '#5aff8a'); }
    },
    giants(p) {
      suelo1(p, 'soil', 0.85);
      // dos pilares y un dintel: la puerta de piedra de los gigantes
      p.box(0.12, 0.3, 0.2, 0.4, 0, 18, 'rock', 'rock', 'rock');
      p.box(0.68, 0.3, 0.2, 0.4, 0, 18, 'rock', 'rock', 'rock');
      p.fill([p.P(0.32, 0.7, 0), p.P(0.68, 0.7, 0), p.P(0.68, 0.7, 15), p.P(0.32, 0.7, 15)], '#0c0a0a');
      p.box(0.06, 0.28, 0.88, 0.44, 18, 23, 'rock', 'rock', 'rock');
      const r = p.P(0.5, 0.7, 20); p.px(r[0], r[1], '#ff9a4a'); p.px(r[0] + 1, r[1], '#ff9a4a');
    },
    temple(p) {
      suelo1(p, '#4a6a5a');
      p.fill([p.P(0.25, 0.3, 0), p.P(0.75, 0.3, 0), p.P(0.75, 0.85, 0), p.P(0.25, 0.85, 0)], '#2a5a7a', 1, 0);
      for (let i = 0; i < 3; i++) p.box(0.28, 0.32 + i * 0.16, 0.44, 0.14, 0, 1, 'marbleS', 'marbleS', 'marbleS'); // escalones que bajan al agua
      for (const x of [0.08, 0.76]) { p.box(x, 0.2, 0.16, 0.16, 0, 15, 'marbleS', 'marbleS', 'marbleS'); p.box(x - 0.02, 0.18, 0.2, 0.2, 15, 17, 'stone', 'stone', 'stone'); }
      p.fill([p.P(0.3, 0.12, 0), p.P(0.7, 0.12, 0), p.P(0.7, 0.12, 9), p.P(0.3, 0.12, 9)], '#0c1418');
      const g = p.P(0.5, 0.5, 2); p.px(g[0], g[1], '#9ae8ff'); p.px(g[0] + 3, g[1] + 1, '#9ae8ff');
    },
  };

  // ---------- Obras en construcción y andamios ----------
  // Las obras tienen 3 etapas (0 cimientos, 1 estructura, 2 terminaciones) en un lienzo del mismo tamaño que el
  // edificio terminado. Las etapas 1 y 2 parten de la silueta del propio edificio: lo ya levantado se copia tal cual
  // (con el canto de arriba iluminado) y lo que falta se cambia por vigas o listones, columna por columna.
  const SW = { l: [150, 106, 66], m: [122, 86, 52], d: [86, 58, 36], k: [52, 34, 20], rope: [216, 196, 154] };
  // poste de 2 px: lado iluminado a la izquierda, sombra a la derecha
  function pole(p, a, b) { p.line(a, b, rgb(SW.l)); p.line([a[0] + 1, a[1]], [b[0] + 1, b[1]], rgb(SW.d)); }
  function stake(p, x, y) {
    const a = p.P(x, y, 0), b = p.P(x, y, 8);
    pole(p, a, b); p.px(b[0], b[1] - 1, rgb(MAT.logend)); p.px(b[0] + 1, b[1] - 1, rgb(sc(MAT.logend, 0.8)));
  }
  // Por columna: píxel más bajo y más alto del edificio, alto máximo y la columna de la esquina del frente.
  function silhouette(spr) {
    if (spr.sil) return spr.sil;
    const w = spr.c.width, h = spr.c.height, m = spr.mask, bot = new Int16Array(w).fill(-1), top = new Int16Array(w).fill(-1);
    let H = 0, fx = 0;
    for (let x = 0; x < w; x++) {
      for (let y = h - 1; y >= 0; y--) if (m[y * w + x]) { if (bot[x] < 0) bot[x] = y; top[x] = y; }
      if (bot[x] >= 0) { H = Math.max(H, bot[x] - top[x] + 1); if (bot[x] > bot[fx]) fx = x; }
    }
    return (spr.sil = { w, h, bot, top, H, fx });
  }
  // solid: alto (px) de lo ya levantado. rest: 'frame' (armazón: postes, vigas y riostras cada 6 px) o
  // 'lath' (techo sin terminar: cabios y listones cada 3 px).
  function siteBody(spr, solid, rest) {
    const si = silhouette(spr), W = si.w, H = si.h, m = spr.mask, pb = new PB(W, H);
    const src = spr.c.getContext('2d').getImageData(0, 0, W, H).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
    const lath = rest === 'lath', st = lath ? 3 : 6, base = si.bot[si.fx];
    for (let x = 0; x < W; x++) {
      if (si.bot[x] < 0) continue;
      const u = x - si.fx, uu = ((u % st) + st) % st, tall = si.bot[x] - si.top[x] >= solid;
      for (let y = si.top[x]; y <= si.bot[x]; y++) {
        if (!on(x, y)) continue;
        const z = si.bot[x] - y, i = (y * W + x) * 4, col = [src[i], src[i + 1], src[i + 2]];
        if (z < solid) { pb.set(x, y, tall && z === solid - 1 ? mix(col, [255, 240, 205], 0.35) : col); continue; }
        // altura "ideal" sobre la base isométrica, para que las vigas corran paralelas a los muros
        const zz = Math.floor(base - Math.abs(u) / 2 - y), zm = ((zz % st) + st) % st;
        const edge = !on(x, y - 1) || !on(x - 1, y) || !on(x + 1, y);
        let c = null;
        if (lath) c = uu === 0 || edge ? SW.d : zm === 0 ? SW.l : null;
        else {
          const bi = Math.floor(u / st), bj = Math.floor(zz / st);
          if (uu === 0) c = SW.l; else if (uu === 1) c = SW.d;
          else if (zm === 1) c = SW.l; else if (zm === 0) c = SW.m;
          else if ((bi + bj) % 3 === 0 && zm === uu) c = SW.d;
          else if (edge) c = SW.m;
        }
        if (c) pb.set(x, y, c);
      }
    }
    return pb.canvas();
  }
  // Tramo de andamio junto a un muro. axis 'x': corre en x pegado a y = c (muro del frente izquierdo);
  // axis 'y': corre en y pegado a x = c (muro del frente derecho). Postes de a pares, tablones por piso,
  // riostras en cruz por fuera, baranda y escalera opcional.
  function scafRun(p, axis, a0, a1, c, zTop, ladder) {
    const d = 0.22, n = Math.max(1, Math.round((a1 - a0) / 0.7)), us = [];
    for (let i = 0; i <= n; i++) us.push(a0 + ((a1 - a0) * i) / n);
    const Q = (u, o, z) => (axis === 'x' ? p.P(u, c + o, z) : p.P(c + o, u, z));
    const lv = [];
    for (let z = 8; z < zTop - 4; z += 8) lv.push(z);
    lv.push(zTop);
    for (const u of us) pole(p, Q(u, 0, 0), Q(u, 0, zTop + 4));
    for (const z of lv) {
      if (axis === 'x') p.box(a0 - 0.06, c, a1 - a0 + 0.12, d, z - 2, z, 'plank', 'darkwood', 'plank');
      else p.box(c, a0 - 0.06, d, a1 - a0 + 0.12, z - 2, z, 'darkwood', 'plank', 'plank');
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < lv.length; k++) {
      const za = k ? lv[k - 1] : 0, zb = lv[k] - 2;
      p.line(Q(us[i], d, za), Q(us[i + 1], d, zb), rgb(SW.k));
      if ((i + k) % 2 === 0) p.line(Q(us[i], d, zb), Q(us[i + 1], d, za), rgb(SW.k));
    }
    p.line(Q(a0, d, zTop + 4), Q(a1, d, zTop + 4), rgb(SW.l));
    for (const u of us) pole(p, Q(u, d, 0), Q(u, d, zTop + 5));
    if (ladder) {
      const ua = us[n] - 0.34, ub = ua + 0.2, o = d + 0.07, zt = zTop + 3;
      p.line(Q(ua, o, 0), Q(ua, o, zt), rgb(SW.m)); p.line(Q(ub, o, 0), Q(ub, o, zt), rgb(SW.d));
      for (let z = 2; z < zt; z += 3) p.line(Q(ua, o, z), Q(ub, o, z), rgb(SW.l));
    }
  }
  function siteFoundation(p, bx, by, bw, bh) {
    const s = 0.26, back = [], front = [];
    const edge = (arr, x0, y0, dx, dy, len, frac) => {
      const n = Math.max(1, Math.round(len / 0.34));
      for (let k = 0; k < Math.ceil(n * frac); k++) arr.push([x0 + (dx * k * len) / n, y0 + (dy * k * len) / n]);
    };
    edge(back, bx, by, 1, 0, bw, 1); edge(back, bx, by + s, 0, 1, bh - s, 1);
    edge(front, bx + s, by + bh - s, 1, 0, bw - s, 0.6); edge(front, bx + bw - s, by + s, 0, 1, bh - 2 * s, 0.45);
    const lay = arr => {
      arr.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const [x, y] of arr) p.box(x, y, s, s, 0, U.hash(Math.round(x * 10), Math.round(y * 10), 5) > 0.55 ? 3 : 2, 'stone', 'stone', 'paving');
    };
    stake(p, bx - 0.05, by - 0.05);
    lay(back);
    // materiales dentro de la obra: tablones apilados y piedras
    const k = Math.min(1, Math.min(bw, bh) / 1.6);
    if (bw >= 1.2) {
      const px = bx + 0.3, py = by + bh * 0.42;
      for (let r = 0; r < 3; r++) for (let j = 0; j < 3 - r; j++) p.box(px, py + j * 0.2 + r * 0.1, 0.95 * k, 0.18, r * 2, r * 2 + 2, 'plank', 'logend', 'plank');
    }
    if (bw >= 1.5 && bh >= 1.5) rockPile(p, bx + bw * 0.55, by + bh * 0.18, ['stone', 'paving', 'stone']);
    else p.box(bx + bw * 0.4, by + bh * 0.3, 0.24, 0.24, 0, 3, 'stone', 'stone', 'paving');
    lay(front);
    stake(p, bx + bw + 0.07, by - 0.05); stake(p, bx - 0.05, by + bh + 0.07);
    const c = [[bx - 0.05, by - 0.05], [bx + bw + 0.07, by - 0.05], [bx + bw + 0.07, by + bh + 0.07], [bx - 0.05, by + bh + 0.07]];
    for (let i = 0; i < 4; i++) p.line(p.P(c[i][0], c[i][1], 6), p.P(c[(i + 1) % 4][0], c[(i + 1) % 4][1], 6), rgb(SW.rope));
    stake(p, bx + bw + 0.07, by + bh + 0.07);
  }
  const SITEC = {};
  S.site = function (type, owner, lvl, stage) {
    const tier = S.tier(lvl || 1), key = type + '|' + owner + '|' + bkey(type, lvl) + '|' + stage;
    if (SITEC[key]) return SITEC[key];
    const def = D.BUILD[type], w = def.w, h = def.h, bspr = S.building(type, owner, lvl), si = silhouette(bspr);
    const body = stage ? siteBody(bspr, Math.round(si.H * (stage === 1 ? 0.38 : 0.7)), stage === 1 ? 'frame' : 'lath') : null;
    const i = Math.min(0.2, w * 0.15), bx = i, by = i, bw = w - 2 * i, bh = h - 2 * i;
    const zt = Math.max(8, Math.min(44, Math.round(si.H * 0.55)));
    return (SITEC[key] = isoSprite(w, h, S.btop(type, lvl), stage === 0 || def.flat, p => {
      p.fill([p.P(0.05, 0.05, 0), p.P(w - 0.05, 0.05, 0), p.P(w - 0.05, h - 0.05, 0), p.P(0.05, h - 0.05, 0)], 'soil', 0.9, 0.5);
      if (stage === 0) {
        p.fill([p.P(bx, by, 0), p.P(bx + bw, by, 0), p.P(bx + bw, by + bh, 0), p.P(bx, by + bh, 0)], 'soil', 0.68, 0.5);
        siteFoundation(p, bx, by, bw, bh);
        return;
      }
      p.ctx.drawImage(body, 0, 0);
      if (def.flat) return;
      if (stage === 1) scafRun(p, 'x', 0.15, w - 0.15, h - 0.1, zt, true);
      else {
        scafRun(p, 'y', h * 0.45, h - 0.4, w - 0.1, Math.max(8, Math.round(zt * 0.75)), false);
        if (w >= 2) { p.box(0.2, h - 0.42, 0.34, 0.26, 0, 2, 'tile', 'tile', 'tile'); p.box(0.24, h - 0.4, 0.26, 0.2, 2, 4, 'tile', 'tile', 'tile'); }
      }
    }, tier));
  };
  // Andamio de mejora (se dibuja delante del edificio terminado). hub = [x, y de la polea, y del suelo] para el balde.
  const SCAFC = {};
  S.scaffold = function (type) {
    if (SCAFC[type]) return SCAFC[type];
    const def = D.BUILD[type], w = def.w, h = def.h, si = silhouette(S.building(type, 'p', 1));
    const zt = Math.max(8, Math.min(44, Math.round(si.H * 0.5)));
    return (SCAFC[type] = isoSprite(w, h, BTOP[type] || 40, true, (p, m) => {
      const ay = h * 0.42, bx = w + 0.12, tip = w + 0.5, zb = zt + 7;
      scafRun(p, 'y', ay, h - 0.4, w - 0.1, zt, false);
      // brazo de la polea con su tornapunta
      pole(p, p.P(bx, ay, zt), p.P(bx, ay, zb + 1));
      p.line(p.P(bx, ay, zb), p.P(tip, ay, zb), rgb(SW.l)); p.line(p.P(bx, ay, zb - 1), p.P(tip, ay, zb - 1), rgb(SW.d));
      p.line(p.P(bx, ay, zb - 7), p.P(tip - 0.2, ay, zb - 2), rgb(SW.k));
      const hub = p.P(tip, ay, zb - 3);
      m.hub = [hub[0], hub[1], p.P(tip, ay, 0)[1]];
      scafRun(p, 'x', 0.15, w - 0.15, h - 0.1, zt, true);
    }));
  };
  // Balde de madera con zuncho de hierro (5x5).
  let BUCKET = null;
  S.bucket = function () {
    if (BUCKET) return BUCKET;
    const rows = ['..k..', '.k.k.', 'lmmmd', 'iiiij', '.lmd.'], C = { k: SW.k, l: SW.l, m: SW.m, d: SW.d, i: [150, 150, 158], j: [96, 96, 106] }, pb = new PB(5, 5);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (C[ch]) pb.set(x, y, C[ch]); }));
    return (BUCKET = pb.canvas());
  };

  // ---------- Árboles y recursos ----------
  const OAK = [[24, 44, 20], [34, 60, 25], [47, 79, 31], [64, 100, 38], [88, 126, 50], [120, 152, 66]];
  const PINE = [[16, 36, 26], [24, 52, 34], [35, 70, 44], [50, 92, 56], [74, 118, 70]];
  const AUT = [[60, 40, 18], [96, 60, 22], [140, 84, 28], [180, 116, 38], [214, 156, 60]];

  function makeOak(seed, palette) {
    const r = U.rng(seed), w = 28, h = 34, pb = new PB(w, h), cx = 14, base = 31;
    ellipseShadow(pb, cx + 4, base - 1, 10, 3, 80);
    for (let y = base - 11; y <= base; y++) { pb.set(cx - 1, y, [120, 88, 58]); pb.set(cx, y, [92, 64, 40]); pb.set(cx + 1, y, [64, 42, 26]); }
    pb.set(cx - 2, base, [96, 68, 44]); pb.set(cx + 2, base, [64, 42, 26]);
    const cy = 13, blobs = [{ x: cx, y: cy, r: 8.5 + r() }];
    for (let i = 0; i < 7; i++) {
      const a = r() * Math.PI * 2, dd = 4 + r() * 3.5;
      blobs.push({ x: cx + Math.cos(a) * dd, y: cy + Math.sin(a) * dd * 0.72 - 1, r: 3.4 + r() * 2.6 });
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let best = -99, bn = null;
      for (const b of blobs) {
        const dx = (x + 0.5 - b.x) / b.r, dy = (y + 0.5 - b.y) / b.r, d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2), zt = nz * b.r + (b.y - cy) * 0.35;
        if (zt > best) { best = zt; bn = [dx, dy, nz]; }
      }
      if (!bn) continue;
      if (bn[2] < 0.3 && U.hash(x, y, seed) > 0.5) continue;
      let l = (bn[0] * LIGHT[0] + bn[1] * LIGHT[1] + bn[2] * LIGHT[2]) * 0.5 + 0.5;
      l += (U.noise(x * 0.7, y * 0.7, seed) - 0.5) * 0.34 + (U.hash(x, y, seed + 1) - 0.5) * 0.12;
      l -= Math.max(0, (y - cy) / 16) * 0.2;
      pb.set(x, y, ramp(palette || OAK, l));
    }
    return withMask({ c: pb.canvas(), ax: cx, ay: base - 1 });
  }

  function makePine(seed) {
    const r = U.rng(seed), w = 22, h = 38, pb = new PB(w, h), cx = 11, base = 35;
    ellipseShadow(pb, cx + 3, base - 1, 7, 2, 80);
    for (let y = base - 7; y <= base; y++) { pb.set(cx - 1, y, [104, 74, 48]); pb.set(cx, y, [72, 50, 32]); }
    const layers = 4 + (r() < 0.5 ? 1 : 0), topY = 2 + Math.floor(r() * 3), botY = base - 4;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY), li = Math.min(layers - 1, Math.floor(t * layers)), lt = t * layers - li;
      const hw = (1.4 + t * 7.6) * (0.5 + lt * 0.5);
      for (let x = 0; x < w; x++) {
        const dx = x + 0.5 - cx, jag = (U.hash(x, y, seed) - 0.5) * 1.8;
        if (Math.abs(dx) > hw + jag) continue;
        let l = 0.6 - (dx / (hw + 0.6)) * 0.34 + (lt - 0.5) * 0.3 + (U.hash(x, y, seed + 3) - 0.5) * 0.18;
        if (lt < 0.15) l -= 0.15;
        pb.set(x, y, ramp(PINE, l));
      }
    }
    return withMask({ c: pb.canvas(), ax: cx, ay: base - 1 });
  }

  // Palmera del Archipiélago (Fase 9): tronco curvo con anillos, hojas que caen en arco y cocos.
  function makePalm(seed) {
    const r = U.rng(seed), w = 30, h = 40, pb = new PB(w, h), base = 37, lean = (r() - 0.5) * 7;
    ellipseShadow(pb, 15 + 3, base - 1, 8, 2, 70);
    const top = 9 + Math.floor(r() * 3);
    let tx = 15, ty = top;
    for (let y = base; y >= top; y--) {
      const t = (base - y) / (base - top), x = Math.round(15 + lean * t * t);
      const anillo = (y % 3) === 0;
      pb.set(x - 1, y, anillo ? [96, 66, 40] : [150, 108, 64]);
      pb.set(x, y, anillo ? [80, 54, 32] : [124, 86, 50]);
      pb.set(x + 1, y, [92, 62, 36]);
      if (y === top) { tx = x; ty = y; }
    }
    const verde = [[54, 120, 44], [76, 150, 54], [104, 176, 66], [40, 92, 36]];
    const hojas = 6 + Math.floor(r() * 2);
    for (let k = 0; k < hojas; k++) {
      const a = (k / hojas) * Math.PI * 2 + r() * 0.4, L = 9 + r() * 4, ca = Math.cos(a), sa = Math.sin(a) * 0.55;
      for (let s2 = 0; s2 <= L; s2 += 0.5) {
        const f = s2 / L, x = tx + ca * s2, y = ty + sa * s2 + f * f * 6 - 1;
        const c = verde[(f < 0.3 ? 2 : f < 0.7 ? 1 : 0) + (sa > 0.2 && f > 0.5 ? 1 : 0)] || verde[3];
        pb.set(Math.round(x), Math.round(y), c);
        if (f > 0.15 && f < 0.85) { pb.set(Math.round(x), Math.round(y) + 1, verde[3]); if (s2 % 2 < 0.5) pb.set(Math.round(x - sa), Math.round(y + ca * 0.6) + 1, verde[0]); }
      }
    }
    for (const [dx, dy] of [[-1, 1], [1, 1], [0, 2]]) { pb.set(tx + dx, ty + dy, [110, 72, 36]); pb.set(tx + dx, ty + dy - 1 + 1, [138, 96, 50]); }
    return withMask({ c: pb.canvas(), ax: 15, ay: base - 1 });
  }

  function makeStump() {
    const pb = new PB(10, 8);
    ellipseShadow(pb, 6, 5, 4, 1, 60);
    for (let x = 2; x <= 7; x++) for (let y = 2; y <= 5; y++) pb.set(x, y, x < 4 ? [110, 78, 50] : x > 5 ? [62, 42, 26] : [88, 60, 38]);
    for (let x = 2; x <= 7; x++) pb.set(x, 2, [190, 154, 100]);
    pb.set(4, 2, [150, 112, 70]); pb.set(5, 2, [150, 112, 70]);
    return { c: pb.canvas(), ax: 5, ay: 5 };
  }

  // un árbol recién plantado (despeje.js): tallo y unas hojas
  function makeBrote() {
    const pb = new PB(10, 12);
    ellipseShadow(pb, 5, 10, 3, 1, 60);
    for (let y = 5; y <= 10; y++) pb.set(4, y, [96, 66, 40]);
    const hoja = [[2, 4], [3, 3], [3, 4], [5, 2], [5, 3], [6, 3], [6, 4], [4, 1], [4, 2], [3, 6], [5, 6], [6, 6], [2, 6]];
    for (const [x, y] of hoja) pb.set(x, y, y < 3 ? [150, 210, 90] : [90, 170, 60]);
    pb.set(4, 3, [70, 140, 50]);
    return { c: pb.canvas(), ax: 5, ay: 10 };
  }

  function makeBush(seed, berries) {
    const r = U.rng(seed), w = 18, h = 14, pb = new PB(w, h), cx = 9, base = 11;
    ellipseShadow(pb, cx + 2, base, 7, 2, 70);
    const blobs = [{ x: cx, y: 7, r: 5.5 }, { x: cx - 3.5, y: 8, r: 3.6 }, { x: cx + 3.5, y: 8, r: 3.6 }, { x: cx + (r() - 0.5) * 3, y: 5, r: 3.4 }];
    const R = berries ? OAK : [[60, 58, 34], [84, 80, 44], [110, 104, 56], [136, 128, 70]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let best = -99, bn = null;
      for (const b of blobs) {
        const dx = (x + 0.5 - b.x) / b.r, dy = (y + 0.5 - b.y) / b.r, d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2), zt = nz * b.r + b.y * 0.3;
        if (zt > best) { best = zt; bn = [dx, dy, nz]; }
      }
      if (!bn) continue;
      let l = (bn[0] * LIGHT[0] + bn[1] * LIGHT[1] + bn[2] * LIGHT[2]) * 0.5 + 0.5 + (U.hash(x, y, seed) - 0.5) * 0.25;
      pb.set(x, y, ramp(R, l));
      if (berries && U.hash(x, y, seed + 5) > 0.84 && bn[2] > 0.3) {
        pb.set(x, y, [178, 30, 52]);
        if (bn[0] < 0) pb.set(x, y, [226, 70, 90]);
      }
    }
    return withMask({ c: pb.canvas(), ax: cx, ay: base });
  }

  const ROCK = {
    stone: { r: [[52, 52, 54], [80, 78, 76], [108, 104, 98], [138, 134, 126], [170, 166, 156], [202, 198, 186]] },
    gold: { r: [[56, 48, 38], [86, 74, 56], [116, 102, 76], [146, 130, 96], [176, 160, 120]], m: [[150, 106, 20], [206, 158, 38], [242, 204, 78], [255, 242, 170]] },
    ore: { r: [[46, 38, 36], [72, 58, 52], [98, 76, 64], [126, 98, 80], [152, 120, 98]], m: [[110, 44, 26], [150, 68, 38], [190, 98, 58], [220, 136, 90]] },
    marble: { r: [[110, 108, 104], [150, 148, 142], [186, 184, 176], [214, 212, 204], [236, 234, 226], [250, 248, 242]] },
    gems: { r: [[44, 40, 52], [66, 60, 76], [90, 82, 100], [116, 106, 126], [140, 130, 150]], m: [[40, 90, 160], [70, 150, 210], [150, 60, 190], [120, 230, 240]] },
  };
  function makeRocks(kind, seed, size) {
    const r = U.rng(seed), w = 32, h = 24, pb = new PB(w, h), cx = 16, cy = 15;
    const pal = ROCK[kind];
    const count = [2, 4, 6][size], spread = [5, 10, 14][size], spy = [2, 4, 5][size], rad = [2.8, 3.6, 4.4][size];
    const rocks = [];
    for (let i = 0; i < count; i++) rocks.push({ x: cx + (r() - 0.5) * spread, y: cy + (r() - 0.5) * spy, rx: rad + r() * 2 - (i > 3 ? 1 : 0) });
    rocks.sort((a, b) => a.y - b.y);
    ellipseShadow(pb, cx + 3, cy + 3, Math.round(spread / 2 + 5), 3, 80);
    rocks.forEach((k, ri) => {
      const ry = k.rx * 0.8;
      for (let y = Math.floor(k.y - ry * 1.4); y <= k.y + ry; y++) for (let x = Math.floor(k.x - k.rx); x <= k.x + k.rx; x++) {
        const dx = (x + 0.5 - k.x) / k.rx, dy = (y + 0.5 - k.y) / (dy0(y, k) ? ry * 1.4 : ry);
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2), ang = Math.atan2(dy, dx), q = Math.round(ang / (Math.PI / 3)) * (Math.PI / 3), rr = Math.sqrt(d2);
        const n = [Math.cos(q) * rr, Math.sin(q) * rr, nz];
        let l = (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) * 0.5 + 0.38 + (U.hash(x, y, seed + ri) - 0.5) * 0.12;
        let col = ramp(pal.r, l);
        if (pal.m && U.hash(x, y, seed + 9 + ri) > 0.7 && l > 0.3) col = ramp(pal.m, l);
        pb.set(x, y, col);
      }
    });
    return withMask({ c: pb.canvas(), ax: cx, ay: cy + 1 });
  }
  function dy0(y, k) { return y < k.y; }

  // ---------- Aldeanos (pixel art x2, proporciones realistas al estilo de los RTS clásicos) ----------
  // Ocupan 18x22 del mundo pero se pintan al doble de píxeles (36x44) y se muestran nítidos, sin suavizado.
  // Cuerpo de ~7 cabezas: cabeza, cuello, torso con hombros, brazo y antebrazo, muslo y pierna, con codos y
  // rodillas que se doblan al caminar. Cada pieza (elipsoide, cápsula o cono) se sombrea por píxel con una rampa
  // de 6 tonos y tramado entre tonos, como los árboles. Sin contorno negro: borde suave del lado de la sombra.
  // Mira a la derecha; flip lo espeja.
  const HAIR = [[70, 44, 26], [30, 24, 20], [196, 160, 90], [150, 70, 34]];
  const SKIN = [[232, 188, 148], [200, 150, 108], [142, 96, 64]];
  const CARRY = { wood: [124, 86, 52], food: [190, 58, 62], stone: [150, 148, 140], gold: [236, 196, 70], ore: [164, 86, 56], marble: [232, 230, 222], gems: [80, 170, 230], planks: [196, 156, 100], blocks: [200, 196, 184], ingots: [190, 194, 204], tools: [150, 150, 160], books: [150, 50, 40], steel: [170, 186, 200], machinery: [200, 140, 60] };
  S.CARRY = CARRY;
  const VW = 22, VH = 22, VR = 2, VC = new Map(), RAMPS = {}; // 4 de ancho extra a la derecha para el alcance de la herramienta
  // T4: el caché olvida los menos usados (Map en orden de uso), nunca todo de una vez. Vaciarlo entero al pasar de
  // 3000 hacía que con 300 aldeanos trabajando se rehicieran cientos de figuras por segundo (20 fps en un PC).
  const VC_MAX = 2400, VC_SUELTA = 400;
  // Rampa de 6 tonos con más contraste: sombras hacia el violeta, luces hacia el cálido.
  function vRamp(c) {
    const k = c.join(',');
    if (RAMPS[k]) return RAMPS[k];
    return (RAMPS[k] = [0.36, 0.5, 0.65, 0.8, 0.96, 1.14].map(f => {
      let o = sc(c, f);
      if (f < 0.8) o = mix(o, [44, 32, 66], (0.8 - f) * 0.5);
      if (f > 1) o = mix(o, [255, 242, 210], (f - 1) * 0.65);
      return o.map(v => Math.max(0, Math.min(255, Math.round(v))));
    }));
  }
  const BAYER = [[0, 2], [3, 1]];
  // Luz propia del personaje: de arriba y un poco de frente, para que la cara quede iluminada hacia donde mire.
  const VLIGHT = norm3(0.4, -0.62, 0.68);
  // frame: caminando 0..5; trabajando 0..3 (preparar, medio, impacto, rebote).
  // aim: punto de contacto [dx, dy] en píxeles respecto de los pies, mirando a la derecha.
  const HEAD = { axe: 1.0, pick: 1.6, hammer: 1.0, sickle: 1.1, knife: 0.5, sword: 0.3, spear: 0.3 }; // del extremo del mango al filo que golpea
  // troop: el mismo cuerpo vestido de soldado (militia, spear, archer, knight, cleric o catapult, la dotación).
  // Cambian la túnica, el casco o la capucha y el arma que lleva en la mano de adelante (al pelear, la herramienta).
  const TROOP_TUNIC = { minero: [74, 90, 116], militia: [150, 118, 80], archer: [86, 108, 56], knight: [168, 174, 188], cleric: [226, 220, 204], rider: [150, 56, 46], crossbow: [118, 100, 70], monk: [126, 88, 52], mage: [72, 58, 150] };
  // pk-80: cada tropa con su identidad (pedido del dueño): miliciano de jubón con faja del reino y rodela, lancero con
  // escudo redondo del reino, arquero con carcaj, caballero con yelmo cerrado y sobreveste, clérigo con estola de oro,
  // ballestero con pavés a la espalda, monje tonsurado con capucha caída, mago con sombrero de ala y barba gris.
  S.vNuevas = 0; // figuras hechas (render.js las cuenta para su presupuesto por cuadro)
  // pk-80: héroes. `hero` es la figura de PK.Heroes.figura(h) (piel, pelo, peinado, barba, casco… de su retrato): el
  // cuerpo es el mismo y la clase pone el traje (looks 'hpal', 'hgua', 'hcle', 'hing', 'hhec', 'hjug', 'hcor').
  const HERO_LOOK = { paladin: 'hpal', guarda: 'hgua', clerigo: 'hcle', ingeniera: 'hing', hechicero: 'hhec', juglar: 'hjug', corsaria: 'hcor' };
  const PELO_LARGO = { largo: 1, trenzas: 1, cola: 1, 'moño': 1 };
  // pk-87: `tala` = G.talaLook() ({ f, g, a, k }: niveles del Taller del Hachero) viste al leñador según sus mejoras
  // (pedido del dueño: «que se note que el aldeano tiene mejoras»): camisa a cuadros, cuerda, gorro de lana, guantes,
  // cuñas y mazo; el hacha cambia con el Filo (hierro, acero, doble filo, acero de crisol) y la sierra con el Golpe.
  S.villager = function (col, hair, skin, mode, frame, carry, flip, tool, scout, back, aim, troop, soloCache, hero, tala) {
    const key = col.join(',') + '|' + hair + skin + mode + frame + (carry || '') + (flip ? 1 : 0) + (tool || '') + (scout ? 's' : '') + (back ? 'b' : '') + (aim ? aim.join(',') : '') + (troop || '') + (hero ? '|' + hero.k : '') + (tala ? '|T' + tala.k : '');
    const ya = VC.get(key);
    if (ya) { VC.delete(key); VC.set(key, ya); return ya; }
    if (soloCache) return null; // sin presupuesto este cuadro: quien llama usa la de antes
    S.vNuevas++;
    if (VC.size >= VC_MAX) { let n = VC_SUELTA; for (const k of VC.keys()) { VC.delete(k); if (--n <= 0) break; } }
    const PW = VW * VR, PH = VH * VR, pb = new PB(PW, PH);
    const HE = hero || null;
    if (HE) troop = HERO_LOOK[HE.clase] || 'hjug';
    const TL = !troop && !HE && tala && tala.f + tala.g + tala.a > 0 ? tala : null, TLt = TL ? TL.f + TL.g + TL.a : 0;
    const female = HE ? !!HE.mujer : !troop && (hair * 3 + skin) % 2 === 1, hat = scout || troop || (TL && TL.a >= 3) ? 0 : (hair + skin * 2) % 4, robe = troop === 'cleric' || troop === 'monk' || troop === 'mage' || troop === 'hcle' || troop === 'hhec';
    const largo = HE ? !!PELO_LARGO[HE.peinado] : female, calvo = !!HE && HE.peinado === 'calvo';
    const tapado = troop === 'hgua' || troop === 'hcle' || (HE && HE.capucha); // capucha o velo: el pelo no asoma
    const walk = mode === 'walk', ph = walk ? (frame % 6) / 6 * Math.PI * 2 : 0;
    // al recoger a mano se agacha: baja la cadera y adelanta las rodillas
    const crouch = mode === 'work' && tool === 'hand' ? 4 : 0;
    const sv = walk ? Math.sin(ph) : 0, lift = walk ? Math.abs(Math.cos(ph)) : 0, yo = -lift * 0.35 + crouch;
    const working = mode === 'work' && tool;
    // materiales
    const HERO_TUNIC = { hpal: [168, 174, 188], hgua: [118, 82, 50], hcle: [236, 230, 214], hing: [222, 204, 170] };
    const tcol = HE ? HERO_TUNIC[troop] || HE.col : troop ? TROOP_TUNIC[troop] || col : scout ? [86, 108, 56] : TL ? [178, 46, 38] : col; // pk-87: el leñador mejorado, a cuadros rojos
    const SK = vRamp(HE ? HE.piel : SKIN[skin]), HR = vRamp(HE ? HE.pelo : troop === 'mage' ? [196, 196, 204] : HAIR[hair]), BRD = vRamp(HE ? sc(HE.pelo, 0.85) : troop === 'mage' ? [214, 214, 220] : sc(HAIR[hair], 0.85));
    const TU = vRamp(tcol), TU2 = vRamp(sc(tcol, 0.78)), LIN = vRamp([212, 196, 160]), LIN2 = vRamp([176, 160, 126]);
    const PA = vRamp([104, 80, 54]), WRAP = vRamp([150, 128, 92]), BO = vRamp([78, 54, 36]), BE = vRamp([92, 58, 30]);
    const WO = vRamp([150, 102, 58]), ME = vRamp([160, 166, 180]), ST = vRamp([216, 180, 98]), BAND = vRamp([150, 72, 40]);
    const HOOD = vRamp([70, 88, 46]), KER = vRamp([232, 222, 196]), SACK = vRamp([178, 142, 90]), BASK = vRamp([176, 128, 66]), BASK2 = vRamp([136, 94, 46]);
    const ROPE = vRamp([196, 170, 112]), GLV = vRamp([140, 96, 54]), TUD = vRamp(sc(tcol, 0.42)), IRON = vRamp([96, 100, 110]), STEEL = vRamp([168, 192, 222]), CRIS = vRamp([236, 240, 250]), BRASS = vRamp([212, 168, 76]);
    const MANO = TL && TLt >= 6 ? GLV : SK; // guantes de cuero
    const LOG = vRamp(CARRY.wood), LOGEND = vRamp([214, 178, 122]), RED = vRamp([206, 52, 56]), GRN = vRamp([104, 162, 62]);
    // ---- piezas: elipsoides (e), cápsulas (c) y conos (k). z ordena por capas. ----
    const P = [];
    const E = (cx, cy, rx, ry, z, m, clip) => P.push({ t: 'e', cx, cy, rx, ry, z, m, clip });
    const Cp = (x0, y0, x1, y1, r, z, m, clip) => P.push({ t: 'c', x0, y0, x1, y1, r, z, m, clip });
    const K = (cx, y0, y1, w0, w1, z, m, clip) => P.push({ t: 'k', cx, y0, y1, w0, w1, z, m, clip });
    const hx = 8.3, hy = 4.3 + yo, inFront = back ? 7 : 0;
    const shY = 6.9 + yo, waist = 10.9 + yo, hipY = 11.9 + yo;
    // carga a la espalda (de espaldas va adelante)
    if (carry === 'wood') for (let i = 0; i < 3 + (TL && TL.g >= 3 ? 1 : 0) + (TL && TL.g >= 5 ? 1 : 0); i++) {
      const x0 = 3.6 + i * 0.35, y0 = 10.4 - i * 0.95 + yo;
      Cp(x0, y0, 8.4 + i * 0.35, 6.0 - i * 0.95 + yo, 0.62, inFront + 0.2 + i * 0.01, (px, py) => (Math.hypot(px - x0, py - y0) < 0.65 ? LOGEND : LOG));
    } else if (carry && carry !== 'food') {
      E(6.0, 8.7 + yo, 1.6, 2.1, inFront + 0.5, (px, py) => (Math.abs(py - (7.4 + yo)) < 0.25 ? BE : SACK));
      E(6.2, 6.8 + yo, 1.0, 0.55, inFront + 0.6, vRamp(CARRY[carry] || [150, 120, 80]));
    }
    if (scout) K(7.0, 6.8 + yo, 15.6, 1.0, 1.9, 1, HOOD); // capa
    // piernas: muslo, rodilla que se dobla, pierna con polainas cruzadas y zapato
    const leg = (x, d, z) => {
      const f = sv * d, kx = x + f * 0.75 + Math.max(0, f) * 0.25 + crouch * 0.7, ky = 14.8 - Math.max(0, f) * 0.35 * lift + crouch * 0.2;
      const ax = x + f * 1.3, ay = 17.5 - Math.max(0, f) * 0.2;
      Cp(x, hipY, kx, ky, female ? 0.78 : 0.88, z, PA);
      Cp(kx, ky, ax, ay, 0.62, z + 0.01, (px, py) => (Math.floor((py + px * 0.6) * 2.4) % 2 ? WRAP : PA));
      E(ax + 0.4, 18.1, 1.05, 0.6, z + 0.02, BO);
    };
    leg(7.6, -1, 2); leg(9.0, 1, 2.5);
    // manos y herramienta: el golpe sale del hombro hacia el punto de contacto
    let hand = null, tip = null, hit = null;
    if (working) {
      const low = tool === 'sickle' || tool === 'knife', SX = 10.0, SY = shY + 0.3;
      const tx = Math.max(low || tool === 'hand' ? 11.2 : 12.4, Math.min(VW - 1, aim ? 8 + aim[0] : low ? 13.6 : 15)),
        ty = Math.max(low ? 12.5 : 4.2, Math.min(low ? 16.5 : 18.4, aim ? 19 + aim[1] : low ? 15 : 11.5));
      hit = [tx, ty];
      const dx = tx - SX, dy = ty - SY, dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
      if (tool === 'hand') { // recoger con la mano: estira, arranca y lo lleva a la cintura
        const r = Math.min(5.2, dd);
        hand = frame === 3 ? [10.3, 10.4 + yo] : [SX + ux * r * (frame === 0 ? 0.6 : 1), SY + uy * r * (frame === 0 ? 0.6 : 1)];
        if (frame === 2) hit = hand.slice(); // lo que toca es la mano
      } else {
        // el mango mide lo que falta del brazo estirado al contacto (dentro de un rango), igual en todos los cuadros
        const reach = Math.max(1.4, Math.min(4.2, dd - (tool === 'hammer' ? 3.2 : low ? 2.8 : 4.6))), len = Math.max(2.4, Math.min(7, dd - reach));
        const sh = [SX + ux * reach, SY + uy * reach];
        if (frame === 2) { hand = sh; tip = [sh[0] + ux * len, sh[1] + uy * len]; }
        else if (frame === 3) { hand = [sh[0] - 0.4, sh[1] - 0.7]; tip = [sh[0] + ux * len - 0.7, sh[1] + uy * len - 1.9]; }
        else if (low) { hand = frame === 0 ? [7.9, 9.4 + yo] : [10.9, 8.8 + yo]; const a = frame === 0 ? [-0.8, -0.6] : [0.96, 0.28]; tip = [hand[0] + a[0] * len, hand[1] + a[1] * len]; }
        else {
          hand = frame === 0 ? [8.8, 3.1 + yo] : [11.4, 4.0 + yo];
          const a = frame === 0 ? [-0.82, -0.57] : [0.62, -0.78];
          tip = [hand[0] + a[0] * len, Math.max(0.4, hand[1] + a[1] * len)];
        }
        if (frame >= 2) { // el filo (no la punta del mango) es lo que toca el objetivo
          const vl = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) || 1;
          let px = -(tip[1] - hand[1]) / vl, py = (tip[0] - hand[0]) / vl;
          if (px < 0) { px = -px; py = -py; }
          const k = HEAD[tool] || 1;
          hand = [hand[0] - px * k, hand[1] - py * k]; tip = [tip[0] - px * k, tip[1] - py * k];
        }
      }
    }
    // codo: se dobla lo justo para que brazo y antebrazo midan lo mismo (hacia abajo, o hacia adelante si el brazo sube)
    const elbow = (sx, sy, hX, hY) => {
      const vx = hX - sx, vy = hY - sy, d = Math.hypot(vx, vy) || 1, b = Math.sqrt(Math.max(0, 5.3 - d * d / 4));
      let px = -vy / d, py = vx / d;
      if (Math.abs(vy) > Math.abs(vx) ? px < 0 : py < 0) { px = -px; py = -py; }
      return [(sx + hX) / 2 + px * b, (sy + hY) / 2 + py * b];
    };
    // de espaldas, la herramienta y el brazo quedan del otro lado del cuerpo: el torso y la cabeza los tapan
    const zA = back ? 2.7 : 5, zT = back ? 2.6 : 6;
    const arm = (sx, d, z, hX, hY, eX, eY) => {
      Cp(sx, shY + 0.2, eX, eY, female ? 0.6 : 0.78, z, female ? TU : TU2);       // brazo (manga)
      if (!female) E(sx + (eX - sx) * 0.45, shY + 0.2 + (eY - shY - 0.2) * 0.45, 0.82, 1.0, z + 0.005, TU2); // bíceps
      Cp(eX, eY, hX, hY, female ? 0.48 : 0.6, z + 0.01, female ? (px, py) => (Math.hypot(px - hX, py - hY) < 0.6 ? LIN : TU) : SK); // antebrazo (descubierto en ellos)
      E(hX, hY + 0.15, female ? 0.46 : 0.56, 0.56, z + 0.02, MANO);                // mano
    };
    const sw = -sv;
    let grip = null;
    if (working && tip) { // la otra mano, más abajo en el mango
      const ul = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) || 1;
      grip = [hand[0] - ((tip[0] - hand[0]) / ul) * 1.0, hand[1] - ((tip[1] - hand[1]) / ul) * 1.0];
    }
    if (grip) { const e = elbow(6.9, shY + 0.2, grip[0], grip[1]); arm(6.9, -1, 1.5, grip[0], grip[1], e[0], e[1]); }
    else arm(6.7, -1, 1, 6.5 + sw * 1.0, 11.6 + yo, 6.5 + sw * 0.45, 9.3 + yo);
    // torso: camisa de lino, túnica del color del reino, escote, cinturón, ruedo y caída de la tela
    const beltY = waist - 0.3;
    const COLR = HE ? vRamp(HE.col) : troop ? vRamp(col) : null;
    const torsoM = (px, py) => {
      if (py >= beltY && py < beltY + 0.55) return troop === 'monk' ? LIN2 : troop === 'cleric' ? ST : BE;
      if (TL && TL.a >= 1 && Math.abs((py - shY) - (hx + 1.7 - px) * 1.05) < 0.42) return Math.floor((px + py) * 2.2) % 2 ? ROPE : WRAP; // cuerda de tala dirigida, en bandolera
      if (troop && !back) {
        if (troop === 'knight' && Math.abs(px - (hx + 0.35)) < 0.95 && py > shY + 0.5) return Math.abs(px - (hx + 0.35)) < 0.18 || Math.abs(py - (shY + 2.1)) < 0.18 ? ST : COLR; // sobreveste con cruz
        if (troop === 'cleric' && (Math.abs(px - (hx - 0.15)) < 0.2 || Math.abs(px - (hx + 0.95)) < 0.2)) return ST; // estola
        if (troop === 'militia' && Math.abs((py - shY) - (px - hx + 1.6) * 1.1) < 0.45) return COLR; // faja del reino
        if (troop === 'crossbow' && Math.floor(py * 2.2) % 2 === 0 && py > shY + 0.8) return TU2; // gambesón acolchado
        if (troop === 'mage' && U.hash(Math.round(px * 3), Math.round(py * 3), 7) > 0.9) return ST; // estrellas bordadas
        // héroes: lo que el retrato muestra en el pecho
        if (troop === 'hpal' && Math.abs(px - (hx + 0.35)) < 1.0 && py > shY + 0.6) return (Math.abs(px - (hx + 0.35)) < 0.2 && py < beltY - 0.3) || (Math.abs(py - (shY + 2.0)) < 0.2 && Math.abs(px - (hx + 0.35)) < 0.7) ? LIN : COLR; // sobreveste con la cruz blanca
        if (troop === 'hcle' && Math.hypot(px - (hx + 0.4), py - (shY + 2.0)) < 0.55) return ST; // el sol de oro
        if (troop === 'hhec' && (Math.abs(px - (hx + 0.35)) < 0.16 || U.hash(Math.round(px * 3), Math.round(py * 3), 7) > 0.93)) return ST; // ribete y estrellas
        if (troop === 'hing' && py > shY + 1.5 && Math.abs(px - (hx + 0.3)) < 1.25) return Math.abs(py - (shY + 1.6)) < 0.18 ? BE : vRamp([128, 84, 46]); // delantal de cuero
        if (troop === 'hjug') return Math.floor((px - hx + 4) * 1.6) % 2 ? COLR : ST; // jubón a franjas
        if (troop === 'hcor') { if (Math.abs(px - (hx + 0.45)) < (py - shY) * 0.22 + 0.15 && py < shY + 2.4) return LIN; if (Math.abs(px - (hx - 0.2)) < 0.14 && Math.floor(py * 1.6) % 2) return ST; } // camisa y botones
        if (troop === 'hgua' && Math.abs((py - shY) - (hx + 1.6 - px) * 1.1) < 0.3) return BE; // correa del carcaj
      }
      if (!back && py < shY + 1.2 && px > hx + 0.05 && px < hx + 0.75 + (py - shY) * 0.3) return py < shY + 0.9 ? SK : LIN; // escote
      if (TL) { const a = Math.floor(px * 1.35) % 2, b = Math.floor(py * 1.35) % 2; return a && b ? TUD : a || b ? TU2 : TU; } // camisa a cuadros de leñador
      if (py > shY + 2.4 && py < beltY && Math.abs(px - (hx + 0.7)) < 0.25 && !back) return TU2;        // costura
      return TU;
    };
    const chestW = female ? 2.05 : 2.45, waistW = female ? 1.6 : 1.55;
    K(hx, shY - 0.3, waist + 0.1, chestW, waistW, 3, torsoM, (px, py) => !(py - (shY - 0.3) < 0.6 && Math.abs(px - hx) > chestW - 0.55));
    const shR = female ? 0.75 : 1.0;
    E(hx - chestW + 0.5, shY + 0.4, shR, shR * 0.9, 3.05, TU2); E(hx + chestW - 0.45, shY + 0.4, shR, shR * 0.9, 3.05, TU); // hombros
    if (!female) { // pecho: dos volúmenes que sobresalen hacia la luz, con la línea del esternón
      E(hx + 0.95, shY + 1.35, 1.25, 1.05, 3.08, torsoM); E(hx - 0.35, shY + 1.4, 1.15, 1.0, 3.07, torsoM);
    }
    if (female || robe) K(hx, waist, 17.6, 1.7, 2.7, 3.2, (px, py) => (py > 17.0 ? LIN2 : py > 16.4 ? TU2 : Math.floor(px * 2.5) % 3 === 0 && py > waist + 1.5 ? TU2 : TU));
    else K(hx, waist, 13.6 + yo, 1.75, 2.3, 3.2, (px, py) => (py > 13.1 + yo ? LIN2 : Math.floor(px * 2.5) % 3 === 0 && py > waist + 0.8 ? TU2 : TU)); // faldón
    if (!back) E(hx - 1.5, beltY + 0.75, 0.55, 0.7, 3.4, BE); // bolsita
    Cp(hx + 0.1, 5.4 + yo, hx + 0.1, 6.4 + yo, female ? 0.58 : 0.72, 3.5, SK);  // cuello
    // cabeza: piel, pelo y barba según la zona
    const hairAt = (px, py) => {
      const dx = px - hx, dy = py - hy;
      if (calvo) return dy > -0.45 && dy < (back ? 1.1 : 0.7) && (back || dx < -0.55); // pelo solo a los costados
      if (back) return dy < 1.2 || (largo && dy < 1.6);
      if (dy < -0.65 - Math.max(0, dx) * 0.15) return true;
      if (dx < -0.55 && dy < (largo ? 1.6 : 0.7)) return true;
      return false;
    };
    const HB = HE ? HE.barba : '', beard = !back && (HE ? HB === 'barba' || HB === 'larga' || HB === 'candado' || HB === 'rala' : !female && (hair === 1 || troop === 'mage'));
    const barbaEn = (px, py) => (HB === 'candado' ? py - hy > 0.75 && px - hx > 0.2 : py - hy > 0.45 && px - hx > -0.7);
    E(hx, hy, 1.35, 1.6, 4, (px, py) => (hairAt(px, py) ? HR : beard && barbaEn(px, py) ? (HB === 'rala' ? SK : BRD) : SK));
    if (!back) E(hx + 1.35, hy + 0.15, 0.32, 0.35, 4.02, SK); // nariz
    if (HE && !back) {
      if (HB === 'bigote' || HB === 'candado' || HB === 'barba' || HB === 'larga') E(hx + 0.95, hy + 0.62, 0.6, 0.22, 4.03, HR); // bigote
      if (HB === 'larga') E(hx + 0.5, hy + 1.9, 0.78, 1.0, 4.03, BRD); // barba larga sobre el pecho
      if (HE.parche) { E(hx + 0.75, hy - 0.05, 0.36, 0.3, 4.05, vRamp([30, 24, 22])); Cp(hx - 1.2, hy - 0.9, hx + 0.6, hy - 0.2, 0.1, 4.04, vRamp([40, 30, 26])); }
    }
    if (HE ? largo && !tapado : female && !scout && hat !== 3) E(hx - 0.8, hy + 1.6, 0.85, 1.4, 3.8, HR); // trenza o melena
    if (HE && HE.peinado === 'moño' && !tapado) E(hx - 0.85, hy - 1.2, 0.65, 0.6, 4.1, HR);
    // sombreros
    if (hat === 1) { E(hx, hy - 1.05, 2.5, 0.55, 4.6, ST); E(hx - 0.05, hy - 1.55, 1.25, 0.85, 4.7, (px, py) => (py > hy - 1.3 ? BAND : ST)); }
    else if (hat === 2) { E(hx - 0.1, hy - 0.6, 1.5, 1.15, 4.6, TU2, (px, py) => py < hy - 0.45); if (!back) E(hx + 1.35, hy - 0.5, 0.7, 0.28, 4.65, TU2); }
    else if (hat === 3 && female) E(hx - 0.15, hy - 0.3, 1.6, 1.8, 4.6, KER, (px, py) => py < hy - 0.4 || (px < hx - 0.6 && py < hy + 1.4));
    if (scout) {
      E(hx - 0.15, hy - 0.1, 1.75, 1.95, 4.6, HOOD, (px, py) => back || !(px > hx - 0.25 && py > hy - 0.75));
      Cp(12.4, 1.2, 12.4, 18.4, 0.32, 6.5, WO); E(12.4, 0.9, 0.5, 0.5, 6.6, WO);
    }
    if (TL) {
      if (TL.a >= 3) { // gorro de lana del color del reino, con el borde doblado y pompón
        const GOR = vRamp(col), GOR2 = vRamp(sc(col, 0.7));
        E(hx - 0.1, hy - 0.7, 1.58, 1.25, 4.65, (px, py) => (Math.floor(px * 2.4) % 2 ? GOR : GOR2), (px, py) => py < hy - 0.3);
        E(hx - 0.1, hy - 0.42, 1.66, 0.3, 4.66, GOR2);
        E(hx - 0.55, hy - 2.05, 0.5, 0.48, 4.7, KER);
      }
      if (TL.g >= 1 && !back) { // cuñas y mazo de roble colgando del cinto
        Cp(hx - 1.1, beltY + 0.3, hx - 1.5, beltY + 2.2, 0.2, 3.45, WO); E(hx - 1.55, beltY + 2.4, 0.6, 0.42, 3.46, vRamp([128, 86, 48]));
        K(hx + 1.25, beltY + 0.5, beltY + 1.7, 0.45, 0.12, 3.45, BRASS);
      }
      if (TL.a >= 5 && !back) { E(hx - 1.7, beltY + 0.6, 0.55, 0.55, 3.47, (px, py) => (Math.hypot(px - hx + 1.7, py - beltY - 0.6) < 0.25 ? BE : ME)); } // polea de la cabria
    }
    if (troop === 'minero') { // pk-84: casco de cuero con lámpara de carburo y el pañuelo del color del reino
      E(hx - 0.05, hy - 0.55, 1.68, 1.32, 4.65, vRamp([128, 90, 50]), (px, py) => py < hy - 0.2);
      E(hx - 0.05, hy - 0.62, 1.9, 0.26, 4.66, vRamp([96, 66, 36]));
      if (!back) E(hx + 0.95, hy - 0.85, 0.46, 0.42, 4.75, vRamp([255, 232, 140]));
      E(hx + 0.2, shY - 0.05, 1.3, 0.55, 3.6, COLR);
      if (!back) { E(hx + 0.55, hy + 0.55, 0.22, 0.18, 4.7, vRamp([60, 52, 48])); E(hx + 0.15, hy + 0.75, 0.2, 0.16, 4.7, vRamp([60, 52, 48])); } // tizne
    } else if (troop) {
      const helm = troop === 'spear' || troop === 'rider' || troop === 'crossbow' ? ME : troop === 'militia' ? WRAP : null;
      if (helm) E(hx - 0.05, hy - 0.5, 1.6, 1.35, 4.65, helm, (px, py) => py < hy - 0.2);
      if (troop === 'spear' && !back) Cp(hx + 0.75, hy - 0.5, hx + 0.75, hy + 0.7, 0.22, 4.7, ME); // nasal
      if (troop === 'militia') E(hx - 0.9, hy - 1.1, 0.7, 0.5, 4.7, WRAP); // la punta del gorro acolchado
      if (troop === 'knight') { // yelmo cerrado con rendija y penacho del reino
        E(hx, hy - 0.1, 1.55, 1.8, 4.65, (px, py) => (!back && px > hx + 0.15 && Math.abs(py - (hy - 0.05)) < 0.2 ? vRamp([24, 22, 26]) : Math.abs(py - (hy - 1.0)) < 0.16 ? ST : ME));
        E(hx - 0.3, hy - 2.05, 0.55, 0.85, 4.7, COLR);
      }
      if (troop === 'rider') E(hx - 0.35, hy - 1.95, 0.5, 1.2, 4.7, COLR); // penacho del color del reino
      if (troop === 'crossbow') E(hx - 0.05, hy - 0.9, 2.3, 0.4, 4.7, ME); // ala del capacete
      if (troop === 'archer' || troop === 'cleric' || troop === 'mage') E(hx - 0.15, hy - 0.1, 1.75, 1.95, 4.6, troop === 'mage' ? vRamp([50, 40, 110]) : troop === 'cleric' ? KER : HOOD, (px, py) => back || !(px > hx - 0.25 && py > hy - 0.75));
      if (troop === 'mage') { // sombrero de ala con la copa en punta, doblada atrás
        E(hx - 0.1, hy - 1.15, 2.5, 0.5, 4.75, vRamp([60, 48, 128]));
        K(hx - 0.35, hy - 3.6, hy - 1.2, 0.25, 1.25, 4.8, (px, py) => (Math.abs(py - (hy - 1.55)) < 0.2 ? ST : vRamp([60, 48, 128])));
        E(hx - 0.9, hy - 3.6, 0.45, 0.4, 4.85, vRamp([60, 48, 128]));
      }
      if (troop === 'monk') { E(hx - 0.05, hy - 0.95, 1.1, 0.62, 4.08, vRamp(sc(SKIN[skin], 1.12))); E(hx - 0.1, shY + 0.1, 1.95, 0.85, 3.55, vRamp([96, 64, 38])); } // tonsura y capucha caída
      if (troop === 'archer') { // carcaj a la espalda con las plumas asomando sobre el hombro
        Cp(hx - 1.7, shY - 0.6, hx - 1.0, waist - 0.6, 0.6, back ? 6 : 1.2, vRamp([108, 70, 40]));
        for (let i = 0; i < 3; i++) E(hx - 1.85 + i * 0.35, shY - 1.1 - (i % 2) * 0.3, 0.22, 0.45, back ? 6.1 : 1.3, i === 1 ? RED : KER);
      }
      if (troop === 'crossbow') K(hx - 1.6, shY - 0.4, waist + 2.2, 1.55, 1.55, back ? 6 : 1.1, (px, py) => (Math.abs(px - (hx - 1.6)) < 0.35 ? COLR : Math.abs(py - (shY + 0.4)) < 0.2 || Math.abs(py - (waist + 1.6)) < 0.2 ? BO : WO)); // pavés
      if (troop === 'knight' && !back) E(hx - 1.15, 10.1 + yo, 1.45, 2.0, 3.6, (px, py) => (Math.abs(px - (hx - 1.15)) < 0.3 || Math.abs(py - (10.1 + yo)) < 0.3 ? ST : COLR)); // escudo
      if (troop === 'spear' && !back) E(hx - 1.75, 9.6 + yo, 1.85, 2.0, 3.6, (px, py) => { const dx = px - (hx - 1.75), dy = py - (9.6 + yo), r = Math.hypot(dx / 1.85, dy / 2.0); return r < 0.24 ? ME : r > 0.8 ? ME : (dx > 0) === (dy > 0) ? COLR : LIN; }); // escudo redondo cuartelado, con umbo y borde de hierro
      if (troop === 'militia' && !back) E(hx - 1.2, 10.4 + yo, 1.05, 1.1, 3.6, (px, py) => (Math.hypot(px - (hx - 1.2), py - (10.4 + yo)) < 0.3 ? ME : WO)); // rodela de madera
      if (HE) heroeEquipo();
    }
    function heroeEquipo() {
      const NEG = vRamp([40, 32, 28]);
      if (HE.corona) { E(hx - 0.05, hy - 1.2, 1.4, 0.42, 4.8, ST); for (const dx of [-0.9, 0, 0.9]) E(hx + dx, hy - 1.65, 0.24, 0.4, 4.82, ST); return; }
      if (HE.capucha && troop !== 'hgua' && troop !== 'hcle') E(hx - 0.15, hy - 0.1, 1.75, 1.95, 4.6, vRamp(sc(HE.col, 0.7)), (px, py) => back || !(px > hx - 0.25 && py > hy - 0.75));
      if (troop === 'hpal') {
        E(hx - 1.4, shY + 0.4, 1.15, 0.95, 3.1, ME); E(hx + 1.6, shY + 0.4, 1.1, 0.9, 3.1, ME); // hombreras
        if (HE.casco) { // yelmo abierto con cinta de oro y penacho rojo, como en el retrato
          E(hx - 0.05, hy - 0.5, 1.62, 1.4, 4.65, (px, py) => (Math.abs(py - (hy - 0.3)) < 0.16 ? ST : ME), (px, py) => py < hy - 0.15 || (px < hx - 0.6 && py < hy + 1.2));
          K(hx - 0.25, hy - 2.9, hy - 1.4, 0.3, 0.6, 4.75, RED);
        } else E(hx - 0.05, hy - 0.8, 1.4, 0.28, 4.62, ST, (px, py) => py > hy - 1.0); // diadema
      } else if (troop === 'hgua') {
        K(7.0, shY, 15.6, 1.0, 1.9, 1, vRamp(sc(HE.col, 0.8))); // capa
        E(hx - 0.15, hy - 0.1, 1.75, 1.95, 4.6, vRamp(HE.col), (px, py) => back || !(px > hx - 0.25 && py > hy - 0.75));
        Cp(hx - 1.7, shY - 0.6, hx - 1.0, waist - 0.6, 0.6, back ? 6 : 1.2, vRamp([90, 60, 36]));
        for (let i = 0; i < 3; i++) E(hx - 1.85 + i * 0.35, shY - 1.1 - (i % 2) * 0.3, 0.22, 0.45, back ? 6.1 : 1.3, i === 1 ? RED : KER);
      } else if (troop === 'hcle') {
        E(hx - 0.15, hy - 0.1, 1.8, 2.0, 4.6, (px, py) => (Math.abs(py - (hy - 0.95)) < 0.16 ? ST : KER), (px, py) => back || !(px > hx - 0.25 && py > hy - 0.75)); // velo con cinta de oro
      } else if (troop === 'hing') {
        E(hx + 0.2, shY - 0.05, 1.3, 0.55, 3.6, COLR); // pañuelo
        if (!back) for (const dx of [0.1, 0.95]) E(hx + dx, hy - 0.95, 0.38, 0.32, 4.7, (px, py) => (Math.hypot(px - hx - dx, py - hy + 0.95) < 0.2 ? vRamp([110, 190, 220]) : vRamp([168, 124, 60]))); // gafas sobre la frente
        else E(hx - 0.05, hy - 0.8, 1.45, 0.22, 4.7, vRamp([80, 54, 34])); // la correa
      } else if (troop === 'hhec') {
        const SOM = vRamp(HE.col), SOM2 = vRamp(sc(HE.col, 0.75));
        E(hx - 0.1, hy - 1.15, 2.6, 0.5, 4.75, SOM2);
        K(hx - 0.2, hy - 3.9, hy - 1.2, 0.2, 1.3, 4.8, (px, py) => (Math.abs(py - (hy - 1.55)) < 0.2 ? ST : Math.hypot(px - hx, py - hy + 2.6) < 0.25 ? vRamp([255, 236, 150]) : SOM));
        E(hx - 0.55, hy - 3.95, 0.4, 0.35, 4.85, SOM);
      } else if (troop === 'hjug') {
        E(hx + 0.1, shY - 0.15, 1.6, 0.55, 3.6, (px) => (Math.floor(px * 3) % 2 ? KER : LIN)); // gorguera
        E(hx + 0.1, hy - 0.95, 1.65, 0.8, 4.65, COLR, (px, py) => py < hy - 0.5); E(hx - 0.1, hy - 0.62, 1.7, 0.22, 4.66, ST); // gorro con cinta
        Cp(hx - 0.7, hy - 1.3, hx - 2.3, hy - 3.3, 0.24, 4.7, KER); // pluma
      } else if (troop === 'hcor') {
        if (HE.tricornio) { E(hx - 0.05, hy - 1.05, 2.3, 0.5, 4.7, (px, py) => (Math.abs(py - (hy - 0.85)) < 0.14 ? ST : NEG)); E(hx - 0.1, hy - 1.55, 1.35, 0.75, 4.75, NEG); }
        else { E(hx - 0.05, hy - 0.6, 1.58, 1.2, 4.65, RED, (px, py) => py < hy - 0.2); E(hx - 1.55, hy - 0.1, 0.4, 0.65, 4.66, RED); } // pañuelo con el nudo atrás
      }
    }
    // brazo de adelante: herramienta, canasta o balanceo
    if (working && tip) {
      const ul = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) || 1, u = [(tip[0] - hand[0]) / ul, (tip[1] - hand[1]) / ul];
      let p = [-u[1], u[0]]; if (p[0] < 0) p = [-p[0], -p[1]];
      const at = (a, b) => [tip[0] + u[0] * a + p[0] * b, tip[1] + u[1] * a + p[1] * b];
      const seg = (a, b, r, m) => Cp(a[0], a[1], b[0], b[1], r, zT + 0.03, m || ME);
      Cp(hand[0] - u[0] * 1.6, hand[1] - u[1] * 1.6, tip[0], tip[1], 0.28, zT, WO);
      const fN = TL ? TL.f : 0, gN = TL ? TL.g : 0;
      if (tool === 'axe') {
        // Filo: piedra de afilar (filo brillante), hierro forjado (cabeza más grande), acero templado, doble filo, crisol
        const AX = fN >= 5 ? CRIS : fN >= 3 ? STEEL : fN >= 2 ? IRON : ME, k = fN >= 2 ? 1.3 : 1;
        for (const sd of fN >= 4 ? [1, -1] : [1]) {
          seg(at(-0.25, 0.15 * sd), at(-0.3, 1.0 * k * sd), 0.42 * k, AX); seg(at(-0.05, 1.05 * k * sd), at(-0.7, 1.2 * k * sd), 0.45 * k, AX);
          if (fN >= 1) seg(at(0.15, (1.3 * k + 0.2) * sd), at(-0.95, (1.45 * k + 0.2) * sd), 0.2, fN >= 5 ? vRamp([255, 250, 230]) : LIN);
        }
        if (fN >= 5) Cp(hand[0] - u[0] * 0.6, hand[1] - u[1] * 0.6, hand[0] + u[0] * 0.9, hand[1] + u[1] * 0.9, 0.34, zT + 0.01, ST); // mango con virola de oro
      } else if (tool === 'saw') {
        // Golpe: tronzadora de dos mangos (II), de bastidor (III), de vapor (IV), de cinta (V)
        const BL = gN >= 4 ? STEEL : ME, lg = gN >= 4 ? 3.2 : 2.6;
        seg(at(0.2, -0.35), at(lg, -0.35), 0.5, BL);
        for (let i = 0; i < Math.round(lg * 2.3); i++) seg(at(0.45 + i * 0.38, -0.05), at(0.62 + i * 0.38, 0.12), 0.16, BL);
        if (gN === 3) { const W2 = vRamp([176, 120, 62]); seg(at(0.1, -0.3), at(0.1, -2.4), 0.32, W2); seg(at(0.1, -2.4), at(2.7, -2.4), 0.32, W2); seg(at(2.7, -2.4), at(2.7, -0.3), 0.32, W2); seg(at(0.6, -1.4), at(2.2, -1.4), 0.14, ROPE); }
        if (gN >= 5) { seg(at(0.2, -1.25), at(lg, -1.25), 0.32, BL); seg(at(lg, -1.25), at(lg + 0.4, -0.8), 0.3, BL); seg(at(lg + 0.4, -0.8), at(lg, -0.35), 0.3, BL); }
        if (gN >= 4) { // el motor junto a las manos, con su chimenea
          const mx = hand[0] + u[0] * 1.1, my = hand[1] + u[1] * 1.1;
          E(mx, my, 1.15, 0.95, zT + 0.04, gN >= 5 ? vRamp([176, 52, 44]) : IRON); E(mx + 0.2, my - 0.2, 0.45, 0.4, zT + 0.05, BRASS);
          Cp(mx - 0.4, my - 0.7, mx - 0.5, my - 2.0, 0.24, zT + 0.04, IRON);
        }
      }
      else if (tool === 'pick') { seg(at(0, -1.0), at(0, 1.0), 0.32); seg(at(0, 1.0), at(-0.55, 1.8), 0.25); seg(at(0, -1.0), at(-0.55, -1.8), 0.25); }
      else if (tool === 'hammer') seg(at(0, -0.75), at(0, 0.75), 0.55);
      else if (tool === 'knife') seg(at(0, 0), at(-0.3, 0.55), 0.3);
      else if (tool === 'sword') seg(at(0.4, 0), at(-2.8, 0), 0.32);
      else if (tool === 'spear') seg(at(-0.4, 0), at(1.2, 0), 0.38);
      else { let q = at(0, 0); for (let i = 1; i <= 5; i++) { const a = i / 5 * Math.PI, n = at(-Math.sin(a) * 0.9, 0.9 - Math.cos(a) * 0.9); seg(q, n, 0.24); q = n; } }
      const e = elbow(10.0, shY + 0.2, hand[0], hand[1]);
      arm(10.0, 1, zA, hand[0], hand[1], e[0], e[1]);
      E(hand[0], hand[1] + 0.1, 0.5, 0.5, zT + 0.5, MANO);
    } else if (working) { // a mano (bayas): el brazo de adelante va y vuelve del arbusto
      const e = elbow(10.0, shY + 0.2, hand[0], hand[1]);
      arm(10.0, 1, zA, hand[0], hand[1], e[0], e[1]);
      if (frame >= 2) E(hand[0] + 0.1, hand[1] - 0.1, 0.42, 0.42, zA + 0.05, RED); // la baya en la mano
    } else if (carry === 'food') {
      arm(9.9, 1, 5, 10.5, 10.3 + yo, 10.4, 8.9 + yo);
      E(11.2, 11.5 + yo, 1.6, 1.0, 6, (px, py) => (Math.floor(px * 2 + py * 2) % 3 ? BASK : BASK2), (px, py) => py > 10.8 + yo);
      E(10.5, 10.6 + yo, 0.5, 0.5, 5.9, RED); E(11.4, 10.4 + yo, 0.5, 0.5, 5.9, RED); E(12.0, 10.8 + yo, 0.46, 0.46, 5.9, GRN);
    } else if (troop) { // la mano de adelante sostiene el arma, quieta aunque camine
      const hX = 10.7, hY = 10.4 + yo;
      arm(9.9, 1, 5, hX, hY, 10.3, 8.9 + yo);
      const z = 6.5;
      if (troop === 'spear') { Cp(11.3, 0.9 + yo, 11.3, 18.0, 0.3, z, WO); E(11.3, 0.6 + yo, 0.5, 1.0, z + 0.1, ME); }
      else if (troop === 'knight' || troop === 'hpal') { Cp(11.2, 10.0 + yo, 12.6, 3.6 + yo, 0.32, z, ME); Cp(10.3, 9.2 + yo, 12.0, 9.8 + yo, 0.24, z + 0.05, ST); }
      else if (troop === 'archer' || troop === 'hgua') {
        let q = [11.6, 4.6 + yo];
        for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI, n = [11.6 + Math.sin(a) * 1.6, 4.6 + yo + (1 - Math.cos(a)) * 5.6]; Cp(q[0], q[1], n[0], n[1], 0.3, z, WO); q = n; }
        Cp(11.6, 4.6 + yo, 11.6, 15.8 + yo, 0.12, z - 0.1, LIN);
      } else if (troop === 'rider') { Cp(10.6, 13.0 + yo, 13.4, 1.0 + yo, 0.3, z, WO); E(13.5, 0.7 + yo, 0.45, 0.9, z + 0.1, ME); K(12.4, 1.8 + yo, 3.4 + yo, 0.9, 0.2, z - 0.1, COLR); } // la lanza, alta, con banderola
      else if (troop === 'crossbow') { Cp(10.2, 10.4 + yo, 13.6, 9.6 + yo, 0.34, z, WO); Cp(13.2, 7.6 + yo, 13.4, 11.6 + yo, 0.26, z + 0.05, ME); } // ballesta
      else if (troop === 'monk') { Cp(11.4, 2.6 + yo, 11.4, 18.2, 0.34, z, WO); } // bastón
      else if (troop === 'mage' || troop === 'hhec') { Cp(11.6, 1.8 + yo, 11.6, 18.2, 0.3, z, BO); E(11.6, 1.3 + yo, 0.8, 0.8, z + 0.1, vRamp(troop === 'hhec' ? [140, 230, 255] : [170, 130, 255])); } // vara con su piedra
      else if (troop === 'hing') { Cp(11.0, 10.8 + yo, 12.6, 6.4 + yo, 0.3, z, WO); Cp(12.0, 6.0 + yo, 13.4, 6.8 + yo, 0.5, z + 0.05, ME); } // martillo de herrera
      else if (troop === 'hjug') { E(11.2, 11.6 + yo, 1.25, 1.4, z, (px, py) => (Math.hypot(px - 11.3, py - 11.4 - yo) < 0.35 ? BO : WO)); Cp(11.8, 10.5 + yo, 13.6, 6.6 + yo, 0.26, z + 0.05, BO); E(13.7, 6.3 + yo, 0.35, 0.5, z + 0.06, BO); } // laúd
      else if (troop === 'hcor') { Cp(11.1, 10.0 + yo, 12.4, 6.6 + yo, 0.3, z, ME); Cp(12.4, 6.6 + yo, 12.4, 4.4 + yo, 0.26, z, ME); Cp(10.4, 9.6 + yo, 11.8, 10.2 + yo, 0.24, z + 0.05, ST); } // alfanje
      else if (troop === 'minero') { Cp(10.6, 11.0 + yo, 12.4, 5.4 + yo, 0.3, z, WO); Cp(11.2, 4.8 + yo, 13.8, 6.2 + yo, 0.3, z + 0.05, ME); } // pico al hombro
      else if (robe) { Cp(11.6, 1.8 + yo, 11.6, 18.2, 0.32, z, WO); E(11.6, 1.2 + yo, 0.95, 0.95, z + 0.1, (px, py) => (Math.hypot(px - 11.6, py - 1.2 - yo) < 0.45 ? vRamp([255, 236, 150]) : ST)); } // báculo con el sol
      else { Cp(11.0, 10.8 + yo, 12.8, 6.0 + yo, 0.4, z, WO); E(12.9, 5.8 + yo, 0.8, 0.85, z + 0.05, (px, py) => (U.hash(Math.round(px * 4), Math.round(py * 4), 3) > 0.8 ? ME : WO)); } // garrote con clavos
      E(hX, hY + 0.1, 0.55, 0.55, z + 0.5, SK);
    } else if (TL && !carry && !scout) { // pk-87: el leñador va con su hacha al hombro (la del Filo que tenga)
      const hX = 10.6, hY = 10.2 + yo, z = 6.5, fN = TL.f, AX = fN >= 5 ? CRIS : fN >= 3 ? STEEL : fN >= 2 ? IRON : ME, k = fN >= 2 ? 1.25 : 1;
      arm(9.9, 1, 5, hX, hY, 10.3, 8.9 + yo);
      Cp(10.4, 11.4 + yo, 12.0, 3.6 + yo, 0.3, z, WO);
      Cp(11.9, 3.9 + yo, 13.4 * (k > 1 ? 1.02 : 1), 4.5 + yo, 0.55 * k, z + 0.05, AX); Cp(13.3, 3.6 + yo, 13.6, 5.2 + yo, 0.42 * k, z + 0.06, AX);
      if (fN >= 4) Cp(11.9, 3.9 + yo, 10.6, 3.3 + yo, 0.5 * k, z + 0.05, AX);
      if (fN >= 1) Cp(13.9, 3.4 + yo, 14.0, 5.6 + yo, 0.18, z + 0.07, fN >= 5 ? vRamp([255, 250, 230]) : LIN);
      E(hX, hY + 0.1, 0.55, 0.55, z + 0.5, MANO);
    } else arm(9.9, 1, 5, 10.1 - sw * 1.0, 11.6 + yo, 10.2 - sw * 0.45, 9.3 + yo);

    // ---- render por píxel (al doble de resolución, con tramado entre tonos) ----
    const L = VLIGHT, rampAt = new Array(PW * PH);
    for (let y = 0; y < PH; y++) for (let ox = 0; ox < PW; ox++) {
      const x = flip ? PW - 1 - ox : ox, px = (x + 0.5) / VR, py = (y + 0.5) / VR;
      let best = -1e9, bn = null, bm = null;
      for (const q of P) {
        let n, depth;
        if (q.t === 'e') {
          const dx = (px - q.cx) / q.rx, dy = (py - q.cy) / q.ry, d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const nz = Math.sqrt(1 - d2); n = [dx, dy, nz]; depth = q.z * 10 + nz * Math.min(q.rx, q.ry);
        } else if (q.t === 'c') {
          const vx = q.x1 - q.x0, vy = q.y1 - q.y0, ll = vx * vx + vy * vy || 1;
          const t = Math.max(0, Math.min(1, ((px - q.x0) * vx + (py - q.y0) * vy) / ll));
          const dx = (px - (q.x0 + vx * t)) / q.r, dy = (py - (q.y0 + vy * t)) / q.r, d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const nz = Math.sqrt(1 - d2); n = [dx, dy, nz]; depth = q.z * 10 + nz * q.r;
        } else {
          if (py < q.y0 || py > q.y1) continue;
          const w = q.w0 + (q.w1 - q.w0) * ((py - q.y0) / (q.y1 - q.y0)), dx = (px - q.cx) / w;
          if (Math.abs(dx) > 1) continue;
          const nz = Math.sqrt(1 - dx * dx); n = [dx, -0.2, nz]; depth = q.z * 10 + nz * w;
        }
        if (q.clip && !q.clip(px, py)) continue;
        if (depth > best) { best = depth; bn = n; bm = typeof q.m === 'function' ? q.m(px, py) : q.m; }
      }
      if (!bn) continue;
      let l = (bn[0] * L[0] + bn[1] * L[1] + bn[2] * L[2]) * 0.55 + 0.46;
      l += (BAYER[y & 1][ox & 1] / 4 - 0.375) * 0.15 + (U.hash(ox, y, 77) - 0.5) * 0.06;
      if (bm === HR || bm === BRD) l += (U.hash(x, 3, 91) - 0.5) * 0.24;                  // mechones
      else if (bm === TU || bm === TU2 || bm === PA || bm === LIN) l += (U.hash(x, 5, 41) - 0.5) * 0.1; // pliegues
      else if (bm === LOG || bm === BASK) l += (U.hash(ox + y, 1, 7) - 0.5) * 0.2;       // vetas
      pb.set(ox, y, bm[Math.max(0, Math.min(5, Math.floor(l * 6)))]); rampAt[y * PW + ox] = bm;
    }
    // detalles a pixel fino (coordenadas del mundo -> píxel del sprite)
    const put = (ux, uy, c) => {
      const x = Math.floor(ux * VR), y = Math.floor(uy * VR), ox = flip ? PW - 1 - x : x;
      if (ox >= 0 && ox < PW && y >= 0 && y < PH && pb.alpha(ox, y) >= 200) pb.set(ox, y, c);
    };
    if (!back) {
      put(hx + 0.75, hy - 0.05, [36, 24, 26]);                                    // ojo
      put(hx + 0.75, hy - 0.55, HR[1]);                                          // ceja
      put(hx + 0.25, hy + 0.5, mix(SK[3], [210, 100, 90], 0.3));                 // pómulo
      if (!beard) put(hx + 0.8, hy + 0.95, SK[1]);                               // boca
      else put(hx + 0.8, hy + 0.95, BRD[1]);
      put(hx + 0.75, beltY, [236, 202, 104]);                                    // hebilla
    }

    // ---- borde suave: del lado de atrás y abajo, el tono más oscuro del material; del lado de la luz, un velo ----
    const d = pb.d, solid = (x, y) => x >= 0 && y >= 0 && x < PW && y < PH && d[(y * PW + x) * 4 + 3] >= 200;
    const bk = flip ? -1 : 1, edge = [];
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      if (solid(x, y)) continue;
      const dark = solid(x + bk, y) ? [x + bk, y] : solid(x, y - 1) ? [x, y - 1] : null;
      const src = dark || (solid(x - bk, y) ? [x - bk, y] : solid(x, y + 1) ? [x, y + 1] : null);
      if (!src) continue;
      const m = rampAt[src[1] * PW + src[0]], i = (src[1] * PW + src[0]) * 4, base = m ? m[0] : sc([d[i], d[i + 1], d[i + 2]], 0.45);
      edge.push([x, y, dark ? mix(base, [28, 20, 24], 0.3) : base, dark ? 255 : 120]);
    }
    for (const [x, y, c, a] of edge) pb.set(x, y, c, a);
    // sombra en el suelo (solo donde no hay nada)
    const scx = flip ? VW - 8.4 : 8.4;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const dx = ((x + 0.5) / VR - scx) / 3.4, dy = ((y + 0.5) / VR - 18.9) / 0.85, d2 = dx * dx + dy * dy;
      if (d2 <= 1 && d[(y * PW + x) * 4 + 3] === 0) pb.set(x, y, [10, 18, 6], d2 > 0.6 ? 45 : 75);
    }
    // hit: dónde toca la herramienta, en píxeles del mundo respecto del ancla (para los efectos del golpe)
    const hecho = withMask({ c: pb.canvas(), ax: flip ? VW - 8 : 8, ay: 19, k: VR, w: VW, h: VH, hit: hit && [(hit[0] - 8) * (flip ? -1 : 1), hit[1] - 19] });
    VC.set(key, hecho);
    return hecho;
  };

  // Carreta tirada por un burro: lleva la carga a la vista, con el color del recurso.
  const CC = {};
  // Carreta tirada por un burro, en pixel art como los animales: 30x22, 4 cuadros (patas, vaivén y rayos).
  // Mira a la derecha; flip la espeja. La rueda y todo lo demás se pinta pixel a pixel.
  const WHEEL9 = ['...ooo...', '.oo...oo.', '.o.....o.', 'o.......o', 'o...h...o', 'o.......o', '.o.....o.', '.oo...oo.', '...ooo...'];
  const SPOKES = [[[4, 1], [4, 2], [4, 3], [4, 5], [4, 6], [4, 7], [1, 4], [2, 4], [3, 4], [5, 4], [6, 4], [7, 4]],
    [[2, 2], [3, 3], [5, 5], [6, 6], [6, 2], [5, 3], [3, 5], [2, 6]]];
  const LEGS = [[1, -1, -1, 1], [0, 0, 0, 0], [-1, 1, 1, -1], [0, 0, 0, 0]];
  // El Galeón del Alba (Fase 9): encallado y roto en la orilla del lago, o reparado, con velas y banderas.
  const GALC = {};
  S.galeon = function (listo, piezas) {
    const key = (listo ? 'L' : 'R') + (piezas || []).join(',');
    if (GALC[key]) return GALC[key];
    const w = 84, h = 76, pb = new PB(w, h), tiene = id => listo || (piezas || []).includes(id);
    const madera = [[86, 54, 30], [112, 74, 42], [140, 96, 56], [60, 38, 22]], oro = [214, 168, 72], vela = [236, 226, 200], velaS = [196, 184, 156], rojo = [176, 52, 40];
    const incl = listo ? 0 : 0.11; // encallado: escorado
    const Y = (x, y) => y + (x - 42) * incl;
    ellipseShadow(pb, 44, 66, 34, 5, 90);
    // casco: proa a la izquierda, castillo de popa a la derecha
    for (let x = 6; x <= 76; x++) {
      const t = (x - 6) / 70, quilla = 62 - Math.sin(t * Math.PI) * 4, borda = x > 60 ? 38 : x < 16 ? 44 - (16 - x) * 0.6 : 46;
      for (let y = Math.floor(borda); y <= quilla; y++) {
        const roto = !tiene('casco') && ((x > 28 && x < 36 && y > 50 && y < 57) || (x > 50 && x < 55 && y > 47 && y < 52));
        const yy = Math.round(Y(x, y));
        if (roto) { pb.set(x, yy, [24, 16, 10]); continue; }
        const banda = (y - Math.floor(borda)) % 4 === 0, c = y > quilla - 2 ? madera[3] : banda ? madera[0] : x % 9 === 0 ? madera[0] : madera[y < 50 ? 2 : 1];
        pb.set(x, yy, c);
      }
      pb.set(x, Math.round(Y(x, (x > 60 ? 38 : x < 16 ? 44 - (16 - x) * 0.6 : 46) - 1)), oro);
    }
    // portas de los cañones y ventanas de popa
    for (let x = 22; x < 58; x += 7) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) pb.set(x + dx, Math.round(Y(x, 51 + dy)), [30, 20, 12]);
    for (let x = 64; x < 74; x += 3) { pb.set(x, Math.round(Y(x, 42)), [250, 210, 110]); pb.set(x, Math.round(Y(x, 43)), [250, 210, 110]); }
    // bauprés
    for (let k = 0; k < 10; k++) pb.set(6 - k * 0.6, Math.round(Y(6, 44 - k * 0.7)), madera[0]);
    // mástiles
    const mastil = (mx, alto, rotoM) => {
      const top = 46 - alto;
      for (let y = 46; y >= top; y--) { const xx = rotoM ? mx + (46 - y) * 0.35 : mx; pb.set(xx, Math.round(Y(mx, y)), madera[3]); pb.set(xx + 1, Math.round(Y(mx, y)), madera[1]); }
      return top;
    };
    const masts = [[26, 34], [44, 40], [62, 30]];
    masts.forEach(([mx, alto], i) => {
      const conVelas = tiene('velas'), rotoM = !tiene('timon') && i === 1;
      const top = mastil(mx, rotoM ? 16 : alto, rotoM);
      if (!conVelas) { if (!listo && i === 0) for (let k = 0; k < 6; k++) pb.set(mx - 3 + k, Math.round(Y(mx, top + 6 + k)), velaS); return; }
      for (const [ya, hh, ww] of [[top + 3, 10, 9], [top + 15, 11, 11]]) {
        for (let y = ya; y < ya + hh; y++) {
          const inflado = Math.sin(((y - ya) / hh) * Math.PI) * 2;
          for (let x = mx - ww - inflado; x <= mx + ww + inflado; x++) pb.set(x, Math.round(Y(mx, y)), (x + y) % 7 === 0 ? velaS : vela);
        }
        if (i === 1) for (let y = ya + 2; y < ya + hh - 2; y++) { pb.set(mx, Math.round(Y(mx, y)), rojo); pb.set(mx + 1, Math.round(Y(mx, y)), rojo); }
      }
      if (listo) for (let k = 0; k < 7; k++) { pb.set(mx + 1 + k, Math.round(Y(mx, top + (k % 2))), i === 1 ? oro : rojo); pb.set(mx + 1 + k, Math.round(Y(mx, top + 1 + (k % 2))), i === 1 ? oro : rojo); }
    });
    // brújula: un brillo azul en el castillo de popa
    if (tiene('brujula')) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [2, 1]]) pb.set(68 + dx, Math.round(Y(68, 35 + dy)), [120, 200, 255]);
    return (GALC[key] = withMask({ c: pb.canvas(), ax: 44, ay: 64 }));
  };

  // La carreta, el carromato y la barcaza se dibujan en js/vehiculos.js (modelos en 8 direcciones).

  // Lobo: gris, con lomo oscuro; 2 cuadros de carrera.
  function makeWolf(frame, flip) {
    const pb = new PB(18, 13), X = x => (flip ? 17 - x : x), set = (x, y, c) => pb.set(X(x), y, c);
    const g = [120, 116, 110], gd = [78, 74, 70], gl = [168, 164, 156], dk = [40, 36, 34];
    ellipseShadow(pb, 9, 11, 6, 1, 70);
    for (let x = 4; x <= 12; x++) for (let y = 4; y <= 7; y++) set(x, y, y === 4 ? gd : y === 7 ? gl : g);
    for (let x = 12; x <= 15; x++) for (let y = 2; y <= 5; y++) set(x, y, x === 15 && y > 3 ? gd : g);
    set(16, 4, gd); set(16, 5, dk); set(14, 3, dk); set(13, 1, gd); set(14, 1, gd);
    set(3, 4, g); set(2, 3, g); set(1, 3, gd); set(2, 5, gd);
    const legs = frame ? [[5, 1], [7, -1], [10, 1], [12, -1]] : [[5, -1], [7, 1], [10, -1], [12, 1]];
    for (const [lx, o] of legs) { set(lx + (o > 0 ? 1 : 0), 8, gd); set(lx + o, 9, gd); set(lx + o, 10, dk); }
    return withMask({ c: pb.canvas(), ax: 9, ay: 11 });
  }

  // Ciervo: pequeño animal pixelado, con pelaje claro en el vientre.
  function makeDeer(seed, flip, gold) {
    const r = U.rng(seed), pb = new PB(16, 14), X = x => (flip ? 15 - x : x);
    const body = gold ? [232, 186, 64] : [150, 98, 56], dark = gold ? [176, 128, 30] : [104, 66, 38], belly = gold ? [255, 236, 160] : [210, 180, 140], ant = gold ? [255, 250, 210] : [196, 170, 130];
    ellipseShadow(pb, 8, 12, 5, 1, 70);
    for (let y = 5; y <= 8; y++) for (let x = 4; x <= 11; x++) pb.set(X(x), y, y === 8 ? belly : x > 9 ? dark : body);
    for (const lx of [5, 6, 10, 11]) for (let y = 9; y <= 11; y++) pb.set(X(lx), y, y === 11 ? [50, 34, 20] : dark);
    for (let y = 2; y <= 5; y++) { pb.set(X(12), y, body); pb.set(X(13), y, y < 4 ? body : dark); }
    pb.set(X(14), 3, dark); pb.set(X(13), 2, [20, 14, 10]);
    pb.set(X(12), 1, ant); pb.set(X(12), 0, ant); pb.set(X(11), 0, ant); pb.set(X(13), 0, ant); pb.set(X(14), 0, ant);
    pb.set(X(3), 5, belly); pb.set(X(3), 6, body);
    if (r() > 0.5) pb.set(X(7), 6, [180, 130, 80]);
    return withMask({ c: pb.canvas(), ax: 8, ay: 11 });
  }

  // ---------- Íconos (mapas de píxeles) ----------
  const ICON_MAPS = {
    food: { m: ['', '', '....kkkk', '..kkyyyykk', '.kyyLyyLyyk', '.kyLyyLyyyk', 'kyyyyyyyyyyk', 'kbyyyyyyyybk', 'kbbbbbbbbbbk', '.kkkkkkkkkk.'], p: { k: '#46281a', y: '#d6a050', L: '#f2cc86', b: '#a06430' } },
    wood: { m: ['', '..kkkkkkkkk', '.kyyykbbbbbk', '.kyoykbBbbbk', '.kyyykbbbbbk', '..kkkkkkkkk', '..kkkkkkkkk', '.kyyykbbbbbk', '.kyoykbbbBbk', '.kyyykbbbbbk', '..kkkkkkkkk'], p: { k: '#3a2412', y: '#d8b07a', o: '#9a6a3a', b: '#7a5232', B: '#5a3a20' } },
    rock: { m: ['', '', '....kkkk', '...kwwggk', '..kwwgggk', '..kwggggdkk', '.kwgggddgwgk', '.kggggdggggk', '.kgggddgggdk', '..kdddddddk', '...kkkkkkk'], p: {} },
    planks: { m: ['', 'kkkkkkkkkkkk', 'kyyyyyyyyyyk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk', 'kyyyyyyyyyyk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk', 'kyyyyyyyyyyk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk'], p: { k: '#3a2412', y: '#d2a26a', b: '#a0703e' } },
    blocks: { m: ['.....kk', '...kkwwkk', '.kkwwwwwwkk', 'kwwwwwwwwwwk', 'kggwwwwwwddk', 'kggggwwddddk', 'kgggggdddddk', 'kgggggdddddk', 'kgggggdddddk', '.kkgggdddkk', '...kkgddk', '.....kk'], p: { k: '#38342e', w: '#dcd6c6', g: '#aaa496', d: '#7a766c' } },
    ingots: { m: ['', '', '', '...kkkkkkk', '..kwwwwwwwk', '.kwwwwwwwgdk', 'kggggggggddk', 'kggggggggdk', 'kkkkkkkkkk'], p: { k: '#26262c', w: '#d6d8e0', g: '#9a9ca8', d: '#62646e' } },
    tools: { m: ['', '..kkkkkkkk', '.kwwwwwwwgk', '.kggggggddk', '..kkkbbkkk', '....kbbk', '....kbbk', '....kbbk', '....kbbk', '....kbbk', '....kkkk'], p: { k: '#26262c', w: '#d6d8e0', g: '#9a9ca8', d: '#62646e', b: '#8a5a30' } },
    pop: { m: ['', '....kkkk', '...kssssk', '...kssssk', '...kssssk', '....kkkk', '..kkbbbbkk', '.kbbbbbbbbk', '.kbbbbbbbbk', '.kbbbbbbbbk', '.kkkkkkkkkk'], p: { k: '#1c1c2a', s: '#e8c4a0', b: '#3462c4' } },
    coin: { m: ['....kkkk', '..kkyyyykk', '.kyyLLLLyyk', '.kyLyyyyoyk', 'kyLyykkyyoyk', 'kyLykyykyoyk', 'kyLykyykyoyk', 'kyLyykkyyoyk', '.kyoyyyyoyk', '.kyyoooooyk', '..kkyyyykk', '....kkkk'], p: { k: '#5a3a08', y: '#e8b83a', L: '#fff0a0', o: '#b07a18' } },
    book: { m: ['..kkkkkkkk', '.krrrrrrrrk', '.krRRRRRRrk', '.krRyyyyRrk', '.krRRRRRRrk', '.krrrrrrrrk', '.krrrrrrrrk', '.krrrrrrrrk', '.krrrrrrrrk', '.kwwwwwwwwk', '..kkkkkkkk'], p: { k: '#2a1008', r: '#9a2a22', R: '#6a1a14', y: '#e8c050', w: '#efe6d0' } },
    flask: { m: ['....kkkk', '....kwwk', '....kwwk', '....kwwk', '...kwwwwk', '..kwwwwwwk', '.kwggggggwk', '.kgLgggggggk', 'kggggggLgggk', 'kgggggggggk', '.kkkkkkkkkk'], p: { k: '#1c2a2a', w: '#d8eef0', g: '#3aa86a', L: '#9af0b8' } },
    market: { m: ['....kkkk', '.....kk', '....kbbk', '...kbbbbk', '..kbbbbbbk', '.kbbbyybbbk', '.kbbyybbbbk', 'kbbbbyybbbbk', 'kbbbyybbbbbk', 'kbbbbbbbbbbk', '.kkkkkkkkkk'], p: { k: '#3a2412', b: '#a07040', y: '#f0c850' } },
    guild: { m: ['k', 'kkkkkkkkkk', 'kppppppppk', 'kppyyyyppk', 'kppyppyppk', 'kppyyyyppk', 'kppppppppk', 'kpppkkpppk', 'kppk..kppk', 'kpk....kpk', 'kk......kk', 'k'], p: { k: '#1c0e24', p: '#7a3aa6', y: '#e8c050' } },
    war: { m: ['w.........w', '.w.......w', '..w.....w', '...w...w', '....w.w', '.....w', '....w.w', '..bw...wb', '..b.....b', '.b.......b', 'b.........b'], p: { w: '#e0e4ec', b: '#8a5a30' } },
    gear: { m: ['....kk', '..k.kk.k', '.kkkggkkk', '..kgddgk', 'kkgd..dgkk', 'kkgd..dgkk', '..kgddgk', '.kkkggkkk', '..k.kk.k', '....kk'], p: { k: '#2a2a30', g: '#a0a0aa', d: '#6a6a72' } },
    chestOpen: { m: ['..kkkkkkkk', '.kbbbbbbbbk', '.kyyyyyyyyk', '.kkkkkkkkkk', 'kgwggggwgggk', 'kyyyyyyyyyyk', 'kbbbbyybbbbk', 'kbbbbkkbbbbk', 'kbbbbbbbbbbk', 'kyyyyyyyyyyk', 'kbbbbbbbbbbk', '.kkkkkkkkkk'], p: { k: '#2a1608', b: '#8a5228', y: '#e8b83a', g: '#ffd84a', w: '#fffbe0' } },
    chest: { m: ['', '..kkkkkkkk', '.kbbbbbbbbk', 'kbbbbbbbbbbk', 'kyyyyyyyyyyk', 'kbbbbyybbbbk', 'kbbbbkkbbbbk', 'kbbbbbbbbbbk', 'kyyyyyyyyyyk', 'kbbbbbbbbbbk', '.kkkkkkkkkk'], p: { k: '#2a1608', b: '#8a5228', y: '#e8b83a' } },
    gems: { m: ['', '...kkkkk', '..kwbbbbk', '.kwbbbbbdk', 'kkkkkkkkkkk', '.kbbbbbbdk', '..kbbbbdk', '...kbbdk', '....kdk', '.....k'], p: { k: '#1a2a4a', w: '#d0f4ff', b: '#4aa8e8', d: '#2a6aa8' } },
    books: { m: ['', '.kkkkkkkkk', '.krrrrrrrk', '.krRRRRRrk', '.kkkkkkkkk', 'kbbbbbbbbbk', 'kbBBBBBBBbk', 'kkkkkkkkkkk', '.kggggggggk', '.kgGGGGGGgk', '.kkkkkkkkkk'], p: { k: '#1c120a', r: '#a03028', R: '#e8c050', b: '#2a5a9a', B: '#e8e0c8', g: '#3a7a3a', G: '#e8c050' } },
    steel: { m: ['', '', '..kkkkkkkk', '.kwwwwwwwwk', 'kwLwwwwwwgk', 'kggggggggdk', 'kkkkkkkkkk', '..kkkkkkkk', '.kwwwwwwwwk', 'kggggggggdk', 'kkkkkkkkkk'], p: { k: '#1a1e26', w: '#b8c8d8', L: '#ffffff', g: '#7a8a9a', d: '#4a5664' } },
    machinery: { m: ['....kk', '..k.kk.k', '.kkkggkkk', '..kgyygk', 'kkgy..ygkk', 'kkgy..ygkk', '..kgyygk', '.kkkggkkk', '..k.kk.k', '....kk'], p: { k: '#2a1e10', g: '#c08a3a', y: '#e8c050' } },
    hammer: { m: ['', '.kkkkkk', 'kggggggk', 'kgggggdk', '.kkbbkk', '...kbk', '....kbk', '.....kbk', '......kbk', '.......kk'], p: { k: '#1c1c22', g: '#a8a8b2', d: '#6a6a72', b: '#8a5a30' } },
    ancla: { m: ['....kkk', '...ksssk', '...ks.sk', '....ksk', '..kkksskkk', '....ksk', '....ksk', 'kk..ksk..kk', 'ksk.ksk.ksk', '.kskksskksk', '..kssssssk', '...kkkkkk'], p: { k: '#1d2a3a', s: '#8aa4bc' } },
    compass: { m: ['...kkkkk', '..kwwrwwk', '.kwwwrwwwk', 'kwwwrrrwwwk', 'kwwkrrrkwwk', 'kwwwbbbwwwk', 'kwwwwbwwwwk', '.kwwwbwwwk', '..kwwwwwk', '...kkkkk'], p: { k: '#3a2410', w: '#efe6d0', r: '#c03028', b: '#2a4a8a' } },
    scroll: { m: ['', '.kkkkkkkkk', 'kyLLLLLLLyk', '.kLkkkkkLk', '.kLLLLLLLk', '.kLkkkkLLk', '.kLLLLLLLk', '.kLkkkkkLk', 'kyLLLLLLLyk', '.kkkkkkkkk'], p: { k: '#4a3010', y: '#a07040', L: '#efe0b8' } },
  };
  Object.assign(ICON_MAPS, {
    crystal: { m: ['', '.....kk', '....kLwk', '...kLwwgk', '..kLwwggk.k', '..kLwwgk.kLk', '.kLwwggkkLgk', '.kLwwgk.kLgk', '.kwwggkkLwgk', '..kgggk.kggk', '...kkk...kk'], p: { k: '#1a2a3a', L: '#e8fbff', w: '#8ae0f0', g: '#3a9ac0' } },
    hide: { m: ['', '.kk......kk', '.kbk....kbk', '..kbbbbbbk', '.kbbBbbBbbk', '.kbBbbbbBbk', '..kbbbbbbk', '..kbBbbBbk', '.kbbbbbbbbk', '.kbk....kbk', '.kk......kk'], p: { k: '#2a1a10', b: '#b0804e', B: '#7a5432' } },
    lore: { m: ['', '.kkkkkkkkk', 'kyyyyyyyyyk', '.kyrryrryk', '.kyyyyyyyk', '.kyrryyryk', '.kyyyyyyyk', '.kyrrryryk', 'kyyyyyyyyyk', '.kkkkkkkkk'], p: { k: '#4a3418', y: '#efe2b8', r: '#7a3aa0' } },
    starIron: { m: ['.......s', '......sSs', '.......s', '...kkkkk', '..kmmMmmk', '.kmMmmmmMk', '.kmmmbmmmk', 'kmmMmmmbmmk', 'kmmmmMmmmk', '.kbmmmmmbk', '..kkkkkkk'], p: { k: '#141a28', m: '#5a6a8a', M: '#a8c0e8', b: '#2e3850', s: '#fff4b0', S: '#ffffff' } },
    herbs: { m: ['', '.....g', '....gGg', '..g.gGg.g', '.gGggGggGg', '..gGgGgGg', '...ggGgg', '....kGk', '....kbk', '...kbbbk', '...kkkkk'], p: { k: '#1a2a10', g: '#3aa84a', G: '#8ae07a', b: '#8a5a30' } },
    titanBone: { m: ['', '.kk.....kk', 'kwwk...kwwk', 'kwwwkkkkwwk', '.kwwwwwwwk', '..kwwwwwk', '.kwwwwwwwk', 'kwwwkkkkwwk', 'kwwk...kwwk', '.kk.....kk'], p: { k: '#4a4030', w: '#efe6cc' } },
    pearls: { m: ['', '...kkk', '..kwLwk', '..kwwwk', '...kkk.kkk', '.kkk.kwLwk', 'kwLwkkwwwk', 'kwwwk.kkk', '.kkk.kkk', '....kwLwk', '....kkkk'], p: { k: '#1a3a4a', w: '#a8e8f0', L: '#ffffff' } },
    scale: { m: ['', '....kkkk', '...krrrrk', '..krRRrrrk', '.krRrrrrork', '.krrrrrrrok', '.krrrrrrook', '..krrrrook', '...krrook', '....kook', '.....kk'], p: { k: '#3a0a08', r: '#c83a28', R: '#ff8a5a', o: '#8a1a14' } },
    // Barra lateral del celular: antes tres botones tenían la misma persona y dos la misma brújula (playtest)
    idle: { m: ['......kkkk', '.....kwwk', '....kkkk.kk', '...kssssk.', '...kssssk', '...kssssk', '....kkkk', '..kkyyyykk', '.kyyyyyyyyk', '.kyyyyyyyyk', '.kkkkkkkkkk'], p: { k: '#1c1c2a', s: '#e8c4a0', y: '#c89a3a', w: '#efe6d0' } },
    map: { m: ['', 'kkkk.kkkk.kk', 'kggkkyykkbbk', 'kgggkyyykbbk', 'kggrkyyykbbk', 'kgrgkyrykbbk', 'kgggkyyrkbrk', 'kgggkyyykbbk', 'kggkkyykkbbk', 'kkkk.kkkk.kk'], p: { k: '#3a2410', g: '#7ab05a', y: '#e8d8a0', b: '#6aa0d8', r: '#c03028' } },
    crown: { m: ['', '', 'k...k...k', 'kyk.kyk.kyk', 'kyykkyykkyyk', 'kyyyyyyyyyyk', 'kyyryyyyryyk', 'kyyyyyyyyyyk', 'kooooooooook', '.kkkkkkkkkk'], p: { k: '#4a3008', y: '#f0c850', o: '#c08a28', r: '#c03028' } },
    cart: { m: ['', '', 'k........', 'kk.......', '.kbbbbbbbbk', '.kbBbbBbbbk', '.kbbbbbbbbk', '.kkkkkkkkkk', '..kgk..kgk', '..kkk..kkk'], p: { k: '#2a1a10', b: '#a07040', B: '#e8c050', g: '#a0a0aa' } },
    wall: { m: ['', 'kk.kk.kk.kk', 'kgkkgkkgkkgk', 'kggggggggggk', 'kgdggggdgggk', 'kggggdgggggk', 'kgggggggdggk', 'kgdgggggggk', 'kggggdggggk', 'kkkkkkkkkkk'], p: { k: '#2e2e30', g: '#a8a498', d: '#6a665e' } },
    // Héroes (H1): un yelmo con penacho
    hero: { m: ['.....rr', '....rrr', '...kkkkk', '..kgggggk', '.kgLgggggk', '.kgLgggggk', '.kggkkkggk', '.kgk.y.kgk', '.kgk...kgk', '.kggkykggk', '..kkkkkkk'], p: { k: '#1c1c24', g: '#b4bac8', L: '#f0f4ff', r: '#c83028', y: '#f0c850' } },
  });
  const ROCK_PAL = {
    stone: { k: '#2e2e30', w: '#d0ccc2', g: '#9a968c', d: '#66625c' },
    gold: { k: '#4a3408', w: '#fff0a0', g: '#e8b83a', d: '#a87a18' },
    ore: { k: '#2a1810', w: '#e09a70', g: '#a8583a', d: '#6a3424' },
    marble: { k: '#5a5850', w: '#ffffff', g: '#e2e0d8', d: '#b0aea4' },
  };
  const ICONS = {};
  S.ICON_MAPS = ICON_MAPS;
  S.icon = function (name) {
    if (D.temaActivo === 'mar' && ICON_MAPS[name + '_mar']) name += '_mar'; // en el mar, el pescado, la teca y el coral
    if (ICONS[name]) return ICONS[name];
    let def = ICON_MAPS[name];
    if (ROCK_PAL[name]) def = { m: ICON_MAPS.rock.m, p: ROCK_PAL[name] };
    if (!def) return '';
    const c = mk(12, 12), ctx = c.getContext('2d');
    def.m.forEach((row, y) => { for (let x = 0; x < row.length && x < 12; x++) { const col = def.p[row[x]]; if (col) { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); } } });
    return (ICONS[name] = c.toDataURL());
  };

  // Soldados: el aldeano vestido de tropa (ver S.villager). Retratos para la interfaz del Cuartel, ampliados x2.
  const TROOP_LOOK = { militia: [0, 0], spear: [1, 1], archer: [2, 0], knight: [1, 2], cleric: [3, 1], catapult: [1, 0], rider: [2, 2], crossbow: [0, 1], monk: [1, 0], mage: [3, 2] };
  S.troop = function (type, col, mode, frame, flip, back, tool, id) {
    const lk = TROOP_LOOK[type] || [0, 0], v = id === undefined ? 0 : id % 3;
    const p = S.villager(col, (lk[0] + v) % 4, (lk[1] + v) % 3, mode, frame, null, flip, tool || null, false, back, null, type);
    return type === 'rider' ? montado(p, col, mode, frame, flip) : p;
  };
  // El jinete: el soldado sentado sobre un caballo (el caballo tapa sus piernas). Pixel art a la misma resolución
  // doble que el aldeano; el caballo mira a la derecha y se espeja con flip.
  const MC = {};
  function montado(p, col, mode, frame, flip) {
    const key = col.join(',') + mode + frame + (flip ? 1 : 0) + p.c.width;
    if (MC[key]) return MC[key];
    const W = 30, H = 28, K = 2, c = mk(W * K, H * K), x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    const ox = 6, oy = 2; // dónde va el jinete (en píxeles del aldeano)
    x.drawImage(p.c, (flip ? W - p.w - ox : ox) * K, oy * K + (mode === 'walk' && frame % 3 === 1 ? -K : 0));
    const hc = x, r = (a, b, w, h, cl) => { hc.fillStyle = cl; hc.fillRect((flip ? W - a - w : a) * K, b * K, w * K, h * K); };
    if (PK.Fauna) { // pk-50: caballo con volumen, al galope (fauna.js), a la resolución del jinete
      const cab = PK.Fauna.caballo(mode === 'walk' ? (frame % 6) / 6 : null, col);
      x.save(); if (flip) { x.translate(W * K, 0); x.scale(-1, 1); } x.drawImage(cab.c, 0, 0); x.restore();
      return (MC[key] = { c, ax: flip ? W - 15 : 15, ay: 27, k: K, w: W, h: H });
    }
    const C = '#7a5232', C2 = '#5a3a22', C3 = '#94683e', M = '#2e2018', MA = 'rgb(' + col.join(',') + ')';
    const g = mode === 'walk' ? frame % 6 : 0, l = [0, 1, 2, 1, 0, -1][g];
    // patas (se mueven al caminar), cuerpo, manta del color del reino, cuello y cabeza
    r(7 + l, 20, 2, 7, C2); r(10 - l, 20, 2, 7, C); r(19 + l, 20, 2, 7, C2); r(22 - l, 20, 2, 7, C);
    r(7 + l, 27, 2, 1, M); r(10 - l, 27, 2, 1, M); r(19 + l, 27, 2, 1, M); r(22 - l, 27, 2, 1, M);
    r(6, 14, 19, 7, C); r(6, 14, 19, 2, C3); r(7, 20, 17, 1, C2);
    r(11, 13, 8, 6, MA); r(11, 18, 8, 1, '#00000040');
    r(23, 8, 4, 8, C); r(23, 8, 1, 7, M); r(25, 6, 5, 4, C); r(27, 9, 3, 2, C3); r(28, 7, 1, 1, M); r(24, 5, 1, 2, C2);
    r(3, 15, 3, 2, M); r(2, 16, 2, 5, M); // cola
    return (MC[key] = { c, ax: flip ? W - 15 : 15, ay: 27, k: K, w: W, h: H });
  }
  // pk-80: el héroe con la cara de su retrato (fig = PK.Heroes.figura(h)); la escala la pone quien dibuja.
  S.heroe = (fig, mode, frame, flip, back, tool) => S.villager(fig.col, 0, 0, mode, frame, null, flip, tool || null, false, back, null, 'h', false, fig);
  S.troopIcon = function (type) {
    const key = 'troop_' + type;
    if (ICONS[key]) return ICONS[key];
    if (S.maquina && S.esMaquina(type)) { // pk-80: la máquina misma, recortada a lo que tiene dibujo (no un soldado suelto)
      const m = S.maquina(type, PK.D.PLAYER_COLOR, false, 0, false, false), mc = m.c, mx0 = mc.getContext('2d').getImageData(0, 0, mc.width, mc.height).data;
      let x0 = mc.width, y0 = mc.height, x1 = 0, y1 = 0;
      for (let y = 0; y < mc.height; y++) for (let x = 0; x < mc.width; x++) if (mx0[(y * mc.width + x) * 4 + 3] > 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const lado = Math.max(x1 - x0, y1 - y0) + 3, c2 = mk(lado, lado), ctx2 = c2.getContext('2d');
      ctx2.drawImage(mc, x0, y0, x1 - x0 + 1, y1 - y0 + 1, Math.floor((lado - (x1 - x0)) / 2), lado - (y1 - y0) - 2, x1 - x0 + 1, y1 - y0 + 1);
      return (ICONS[key] = c2.toDataURL());
    }
    const spr = S.troop(type, PK.D.PLAYER_COLOR, 'idle', 0, false, false), c = mk(spr.c.width, spr.c.height), ctx = c.getContext('2d');
    ctx.drawImage(spr.c, 0, 0);
    return (ICONS[key] = c.toDataURL());
  };

  S.buildingIcon = function (type, owner, lvl, ov, esp) {
    esp = !!esp && S.espejable(type);
    const asp = S.aspectoDe(type, owner || 'p', ov), key = 'b_' + type + (owner || 'p') + bkey(type, lvl) + (asp ? '|' + asp.id : '') + (esp ? '|e' : '');
    if (ICONS[key]) return ICONS[key];
    const spr = S.building(type, owner || 'p', lvl, ov, esp);
    const size = 48, c = mk(size, size), ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const s = Math.min(size / spr.c.width, size / spr.c.height);
    const w = spr.c.width * s, h = spr.c.height * s;
    ctx.drawImage(spr.c, (size - w) / 2, (size - h) / 2, w, h);
    return (ICONS[key] = c.toDataURL());
  };

  // ---------- Terreno ----------
  const GR1 = [92, 128, 50], GR2 = [72, 112, 40], GR3 = [108, 136, 58];
  const FF1 = [58, 82, 34], FF2 = [70, 90, 40];
  const DI1 = [128, 102, 66], DI2 = [112, 90, 58];
  const SA1 = [198, 178, 124], SA2 = [180, 160, 108];
  const WS = [62, 116, 146], WD = [30, 66, 104];

  // El terreno se pinta por trozos de 16x16 casillas, solo los que están a la vista (y se guardan unos
  // cuantos en memoria). Un mapa de 256x256 entero sería una imagen de 8192x4096: demasiado para un celular.
  // Estación del suelo (Fase 3, V3): 0 primavera, 1 verano, 2 otoño, 3 invierno. render.js la fija y vacía su caché
  // de trozos al cambiar (R.nuevaEstacion), así que cada estación se pinta una sola vez por trozo.
  S.temporada = 1;
  const TEMP = [
    { tinte: [96, 156, 52], k: 0.12, flores: 0.992 },  // primavera: más verde y con flores
    { tinte: [150, 146, 64], k: 0.12, flores: 0.9994 }, // verano: un poco seco
    { tinte: [168, 112, 44], k: 0.38, flores: 2 },      // otoño: ocre y hojas
    { tinte: [226, 232, 240], k: 0.62, flores: 2 },     // invierno: nieve en manchones
  ];
  function estacion(col, mx, h) {
    const t = TEMP[S.temporada] || TEMP[1];
    let k = t.k;
    if (S.temporada === 3) k *= U.clamp(0.55 + (mx - 0.4) * 1.6, 0.25, 1); // nieve despareja
    if (S.temporada === 2 && h > 0.97) return [196, 96, 40];              // hoja caída
    return mix(col, t.tinte, k);
  }
  S.renderGroundChunk = function (W, chx, chy) {
    const CH = W.CH, x0 = chx * CH, y0 = chy * CH, Wd = W.W, Ht = W.H, seed = W.seed;
    const gx0 = (x0 - y0 - CH) * 16 + Ht * 16, gy0 = (x0 + y0) * 8, cw = CH * 32, ch = CH * 16 + 2;
    const c = mk(cw, ch), ctx = c.getContext('2d');
    const im = ctx.createImageData(cw, ch), d = im.data;
    // campos de ruido en una grilla global (4 muestras por casilla), solo alrededor de este trozo
    const RES = 4, M = 2, fx0 = x0 - M, fy0 = y0 - M, fw = (CH + 2 * M) * RES + 2, fh = fw;
    const shadeF = new Float32Array(fw * fh), mixF = new Float32Array(fw * fh), wxF = new Float32Array(fw * fh), wyF = new Float32Array(fw * fh);
    for (let fy = 0; fy < fh; fy++) for (let fx = 0; fx < fw; fx++) {
      const tx = fx0 + fx / RES, ty = fy0 + fy / RES, i = fy * fw + fx;
      const e0 = U.fbm((tx - 0.6) / 14, ty / 14, seed + 1, 4), e1 = U.fbm((tx + 0.6) / 14, ty / 14, seed + 1, 4);
      shadeF[i] = U.clamp(1 + (e0 - e1) * 4.2, 0.84, 1.16);
      mixF[i] = U.fbm(tx * 0.22, ty * 0.22, seed + 5, 3);
      wxF[i] = (U.noise(tx * 0.9, ty * 0.9, seed + 11) - 0.5) * 0.9;
      wyF[i] = (U.noise(tx * 0.9, ty * 0.9, seed + 13) - 0.5) * 0.9;
    }
    const samp = (F, tx, ty) => {
      const fx = U.clamp((tx - fx0) * RES, 0, fw - 2), fy = U.clamp((ty - fy0) * RES, 0, fh - 2);
      const xa = fx | 0, ya = fy | 0, ax = fx - xa, ay = fy - ya, i = ya * fw + xa;
      return (F[i] * (1 - ax) + F[i + 1] * ax) * (1 - ay) + (F[i + fw] * (1 - ax) + F[i + fw + 1] * ax) * ay;
    };
    const wdist = W.waterDist;
    const sampW = (tx, ty) => {
      const fx = U.clamp(tx - 0.5, 0, Wd - 1.001), fy = U.clamp(ty - 0.5, 0, Ht - 1.001);
      const xa = fx | 0, ya = fy | 0, ax = fx - xa, ay = fy - ya, i = ya * Wd + xa;
      return (wdist[i] * (1 - ax) + wdist[i + 1] * ax) * (1 - ay) + (wdist[i + Wd] * (1 - ax) + wdist[i + Wd + 1] * ax) * ay;
    };
    const ox = Ht * 16;
    for (let ly = 0; ly < ch; ly++) {
      const py = gy0 + ly, b = py / 8;
      for (let lx = 0; lx < cw; lx++) {
        const px = gx0 + lx, a = (px - ox) / 16, tx = (a + b) / 2, ty = (b - a) / 2;
        if (tx < x0 || ty < y0 || tx >= x0 + CH || ty >= y0 + CH || tx >= Wd || ty >= Ht) continue;
        const wx = U.clamp(tx + samp(wxF, tx, ty), 0, Wd - 0.01), wy = U.clamp(ty + samp(wyF, tx, ty), 0, Ht - 0.01);
        const T = W.terrain[(wy | 0) * Wd + (wx | 0)];
        const sh = samp(shadeF, tx, ty), mx = samp(mixF, tx, ty), h = U.hash(px, py, 3);
        let col;
        if (T === 4) {
          const dep = sampW(tx, ty);
          col = mix(WS, WD, U.clamp((dep - 0.3) / 3.5, 0, 1));
          const rip = Math.sin(px * 0.21 + py * 0.9 + U.noise(px * 0.05, py * 0.1, 7) * 6);
          if (rip > 0.94) col = sc(col, 1.18);
          if (dep < 0.55 && h > 0.6) col = mix(col, [170, 200, 210], 0.35);
          col = sc(col, 0.97 + h * 0.05);
        } else {
          if (T === 0) {
            col = mix(GR2, GR1, U.clamp((mx - 0.35) * 2.4, 0, 1));
            if (mx > 0.62) col = mix(col, GR3, (mx - 0.62) * 2);
            if (h > 0.985) col = sc(col, 1.2); else if (h < 0.012) col = sc(col, 0.78);
            col = estacion(col, mx, h);
            if (h > (TEMP[S.temporada] || TEMP[1]).flores) col = U.hash(px, py, 9) > 0.5 ? [232, 222, 120] : S.temporada === 0 ? [228, 128, 170] : [226, 226, 236];
          } else if (T === 1) {
            col = mix(FF1, FF2, mx);
            if (h > 0.93) col = [84, 66, 40]; else if (h < 0.05) col = sc(col, 0.8);
            if (S.temporada >= 2) col = estacion(col, mx, h);
          } else if (T === 2) {
            col = mix(DI2, DI1, mx);
            if (h > 0.97) col = sc(col, 1.18); else if (h < 0.03) col = sc(col, 0.75);
          } else {
            col = mix(SA2, SA1, mx);
            if (h > 0.96) col = sc(col, 0.9);
          }
          col = sc(col, sh * (0.96 + h * 0.08));
        }
        const i = (ly * cw + lx) * 4;
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    return { c, x: gx0, y: gy0 };
  };

  // Coordenadas dentro de una casilla isométrica de 32x16: u avanza hacia +x, v hacia +y (0..1).
  function tileUV(px, py) { const a = (px + 0.5 - 16) / 16, b = (py + 0.5) / 8; return [(a + b) / 2, (b - a) / 2]; }

  // Camino de tierra apisonada. mask: 1 = sigue hacia -y, 2 = +x, 4 = +y, 8 = -x.
  const ROADC = {};
  S.road = function (mask) {
    if (ROADC[mask]) return ROADC[mask];
    const pb = new PB(32, 16), m = 0.24;
    for (let py = 0; py < 16; py++) for (let px = 0; px < 32; px++) {
      const [u, v] = tileUV(px, py);
      if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      const inN = v < m, inS = v > 1 - m, inE = u > 1 - m, inW = u < m;
      if ((inN && !(mask & 1)) || (inS && !(mask & 4)) || (inE && !(mask & 2)) || (inW && !(mask & 8))) continue;
      if ((inN || inS) && (inE || inW)) continue; // esquinas: el camino dobla redondeado
      const edge = Math.min(mask & 1 ? 1 : v - m, mask & 4 ? 1 : 1 - m - v, mask & 2 ? 1 : 1 - m - u, mask & 8 ? 1 : u - m);
      const h = U.hash(px, py, 77 + mask);
      let col = mix([146, 118, 80], [168, 140, 98], U.hash(px >> 1, py, 5));
      if (edge < 0.06) col = sc(col, 0.78);
      if (h > 0.93) col = [120, 98, 68]; else if (h < 0.04) col = [196, 180, 150];
      pb.set(px, py, col, edge < 0.03 ? 170 : 235);
    }
    return (ROADC[mask] = { c: pb.canvas(), ox: 16, oy: 0 });
  };

  // Las cintas transportadoras (S.belt, S.beltCruce, S.beltNodo, S.beltRampa, S.beltPuente, S.beltBoca, S.cintaItem)
  // se dibujan en sprites-cintas.js (pk-100).

  S.TERRAIN_MM = [[86, 124, 48], [52, 78, 32], [124, 100, 64], [194, 174, 120], [36, 76, 116]];
  S.NODE_MM = { tree: [30, 58, 26], berry: [150, 60, 90], deer: [170, 120, 70], stone: [170, 168, 160], gold: [240, 200, 70], ore: [180, 90, 60], marble: [240, 240, 232], gems: [90, 170, 230] };

  S.init = function () {
    S.trees = { oak: [], pine: [], aut: [], palm: [] };
    for (let i = 0; i < 4; i++) S.trees.palm.push(makePalm(400 + i));
    for (let i = 0; i < 6; i++) { S.trees.oak.push(makeOak(100 + i)); S.trees.pine.push(makePine(200 + i)); }
    for (let i = 0; i < 2; i++) S.trees.aut.push(makeOak(300 + i, AUT));
    S.stump = makeStump();
    S.brote = makeBrote();
    S.bush = [makeBush(11, true), makeBush(12, true), makeBush(13, true)];
    S.bushBare = makeBush(14, false);
    S.rocks = {};
    for (const k of ['stone', 'gold', 'ore', 'marble', 'gems']) S.rocks[k] = [0, 1, 2].map(sz => [makeRocks(k, 40 + sz, sz), makeRocks(k, 50 + sz, sz)]);
    const Fa = PK.Fauna; // pk-50: animales con volumen y patas que se mueven (fauna.js); los viejos quedan de respaldo
    if (Fa) {
      // poses por ciervo: [lado][astas][pose] con pose 0 de pie, 1 pastando, 2 mirando (render.js las alterna)
      S.deerPose = [false, true].map(fl => [true, false].map(as => ['pie', 'pasta', 'mira'].map(po => withMask(Fa.ciervo(po, fl, false, as, !as)))));
      S.deerGoldPose = [false, true].map(fl => ['pie', 'pasta', 'mira'].map(po => withMask(Fa.ciervo(po, fl, true, true))));
      S.deer = [S.deerPose[0][0][0], S.deerPose[1][1][1], S.deerPose[0][1][2], S.deerPose[1][0][1]];
      S.deerGold = [S.deerGoldPose[0][2], S.deerGoldPose[1][1]];
      S.wolf = [false, true].map(fl => [0, 1, 2, 3, 4, 5].map(i => Fa.lobo(i / 6, fl)));
    } else {
      S.deer = [makeDeer(61, false), makeDeer(62, true), makeDeer(63, false), makeDeer(64, true)];
      S.deerGold = [makeDeer(65, false, true), makeDeer(66, true, true)];
      S.wolf = [[makeWolf(0, false), makeWolf(1, false)], [makeWolf(0, true), makeWolf(1, true)]];
    }
    if (S.initMar) S.initMar();
  };
})();
