// Arte de «Mareas Profundas» (pk-102): los íconos nuevos, los edificios propios de cada isla, los lugares del mar (pecios,
// templo, guaridas, remolino, ballenas, la Tortuga Errante) y la Carabela y los mercantes. Los edificios usan el pintor
// isométrico de sprites-mar.js; los lugares y los barcos, el rasterizador de vehiculos.js (Sp.VEH), así se ven del
// mismo mundo que el Galeón. Todo se dibuja una vez y se guarda.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, Sp = PK.Sprites, { PB } = Sp;
  const { Lienzo, volcar, caja, elip, cilZ, barcoGrande, aguaBarco } = Sp.VEH;
  const { suelo, chozaPilotes, SAND2 } = Sp.MAR_H;

  // ---------- Íconos ----------
  Object.assign(Sp.ICON_MAPS, {
    ron: { m: ['', '....kk', '....cc', '....kk', '...kgwk', '..kgggwk', '..kwwwwk', '..kwrrwk', '..kwwwwk', '..kggggk', '..kggggk', '...kkkk'], p: { k: '#2a1408', c: '#c89a5a', g: '#b0601c', w: '#f0dcae', r: '#b03020' } },
    perla: { m: ['', '', '...kkkkkk', '..kppppppk', '.kpqpqpqppk', '.kkkkkkkkkk', '...kwwwk', '..kwWWwwk', '.kkwWwwgkk', 'kpqkwwgkqpk', '.kppkkkppk', '..kkkkkkk'], p: { k: '#5a3a4a', p: '#e0a0b0', q: '#b87088', w: '#f0eef8', W: '#ffffff', g: '#b8b4d0' } },
    obsidiana: { m: ['', '.....kk', '....kvkk', '...kvVvk', '..kvVddk', '..kVvddkk', '.kvVdddvk', '.kVvddvVk', 'kvVdddvdk', 'kVddddddk', '.kkkkkkk'], p: { k: '#08060e', v: '#5a4a80', V: '#a898d8', d: '#221a34' } },
    carta: { m: ['', 'kkk.....kkk', 'kaakkkkkaak', 'kabbbbbbbak', '.kbrbbbbbk', '.kbbrbggbk', '.kbbbrggbk', '.kbbbbbrbk', 'kabxbbbbbak', 'kaakkkkkaak', 'kkk.....kkk'], p: { k: '#4a3018', a: '#c8a060', b: '#efdcae', r: '#b03020', g: '#5a9a5a', x: '#2a5a8a' } },
    reliquia: { m: ['', '....kkk', '...kyyyk', '...kykyk', '....kyk', '.kk.kyk.kk', '.kykkykkyk', '..kyyyyyk', '...kkykk', '...kyyyk', '...kkkkk'], p: { k: '#4a3008', y: '#f0c850' } },
  });

  // ---------- Edificios propios de cada isla ----------
  const BD = Sp.BDRAW_MAR;
  Object.assign(Sp.BTOP_MAR, { roneria: 46, criadero: 32, fragua: 44, rescate: 48, especiero: 18, cofradia: 58, cartografo: 62 });
  BD.roneria = function (p, col, m) { // Ronería: alambique de cobre, barriles y humo dulce
    suelo(p, 2, 2);
    const b = { x: 0.2, y: 0.2, w: 1.2, h: 1.1 };
    p.box(b.x, b.y, b.w, b.h, 0, 12, 'plank');
    p.roof(b.x, b.y, b.w, b.h, 12, 11, 'thatch', 0.3, 0.2, 'x');
    p.door(b, 'L', 0.6, 0.4, 8);
    p.box(1.5, 0.5, 0.35, 0.35, 0, 9, '#c8783a', '#9a5424', '#e8a868'); // el alambique
    p.box(1.58, 0.58, 0.2, 0.2, 9, 15, '#d88a48', '#a86030', '#f0b878');
    p.line(p.P(1.68, 0.68, 14), p.P(1.68, 1.25, 7), '#c8783a');
    for (const [x, y, z] of [[0.3, 1.5, 0], [0.7, 1.5, 0], [1.1, 1.5, 0], [0.5, 1.5, 5], [0.9, 1.5, 5]]) p.box(x, y, 0.34, 0.3, z, z + 5, '#8a5a30', '#5e3a1c', '#b07a44');
    p.flag(1.8, 1.8, 0, col, 13);
    m.smoke.push(p.P(1.68, 0.68, 17));
  };
  BD.criadero = function (p, col) { // Criadero de perlas: pasarelas sobre estanques con jaulas de ostras
    suelo(p, 2, 2, SAND2);
    for (const [x, y] of [[0.15, 0.95], [1.05, 0.95]]) p.fill([p.P(x, y, 0), p.P(x + 0.8, y, 0), p.P(x + 0.8, y + 0.9, 0), p.P(x, y + 0.9, 0)], '#5aa8c8', 1, 0);
    chozaPilotes(p, { x: 0.25, y: 0.1, w: 0.95, h: 0.7 }, 4, 8, 9);
    p.box(0.95, 0.85, 0.12, 1.05, 2, 4, 'plank', 'darkwood', 'plank');
    for (const [x, y] of [[0.3, 1.1], [0.6, 1.4], [1.2, 1.1], [1.5, 1.4]]) { p.box(x, y, 0.24, 0.24, 0, 4, '#7a6a50', '#54472f', '#c8b898'); p.box(x + 0.07, y + 0.07, 0.1, 0.1, 4, 6, '#ffffff', '#c8c4dc', '#ffffff'); }
    p.box(1.4, 0.2, 0.4, 0.4, 0, 5, '#e0a0b0', '#b87088', '#f4d0d8'); // conchas
    p.flag(1.85, 0.8, 0, col, 14);
  };
  BD.fragua = function (p, col, m) { // Fragua volcánica: horno de roca negra con lava
    suelo(p, 2, 2, '#6a5a50');
    const b = { x: 0.3, y: 0.3, w: 1.3, h: 1.2 };
    p.box(b.x, b.y, b.w, b.h, 0, 12, '#4a4450', '#322c3a', '#5e5866');
    p.box(0.5, 0.5, 0.9, 0.8, 12, 22, '#3e3846', '#2a2432', '#544c5e');
    p.box(0.7, 0.7, 0.5, 0.4, 22, 30, '#36303e', '#241e2c', '#ff9a30');
    p.quad(b, 'L', 0.35, 0.95, 1, 8, '#ff8a20'); p.quad(b, 'L', 0.45, 0.85, 1, 5, '#ffe070');
    p.quad(b, 'R', 0.4, 0.8, 2, 7, '#e8601c');
    for (const [x, y, z] of [[0.3, 1.6, 5], [0.7, 1.65, 7], [1.65, 1.1, 6], [1.65, 0.5, 4]]) p.box(x, y, 0.24, 0.22, 0, z, '#2a2040', '#181228', '#8a78c0'); // vidrio negro
    p.flag(1.8, 1.8, 0, col, 14);
    m.smoke.push(p.P(0.95, 0.9, 32)); m.smoke.push(p.P(0.85, 0.95, 32));
  };
  BD.rescate = function (p, col) { // Campana de rescate: una grúa sobre el muelle y la campana de bronce
    suelo(p, 2, 2, SAND2);
    p.box(0.1, 0.9, 1.8, 0.95, 0, 3, 'plank', 'darkwood', 'plank');
    chozaPilotes(p, { x: 0.15, y: 0.1, w: 0.8, h: 0.65 }, 3, 8, 9);
    p.post(0.5, 1.3, 34); p.line(p.P(0.57, 1.37, 33), p.P(1.45, 1.37, 28), '#5a3a20'); p.line(p.P(0.57, 1.37, 32), p.P(1.45, 1.37, 27), '#7a5230'); p.line(p.P(0.57, 1.37, 20), p.P(1.1, 1.37, 29), '#5a3a20');
    p.line(p.P(1.45, 1.37, 28), p.P(1.45, 1.37, 17), '#3a2a18');
    p.box(1.25, 1.17, 0.4, 0.4, 7, 14, '#c89038', '#946420', '#e8bc60'); p.box(1.33, 1.25, 0.24, 0.24, 14, 17, '#d8a048', '#a87428', '#f0cc78'); // la campana
    p.quad({ x: 1.25, y: 1.17, w: 0.4, h: 0.4 }, 'L', 0.13, 0.27, 9, 12, '#7ac8e8');
    p.box(1.35, 0.3, 0.45, 0.35, 0, 5, '#7a4a24', '#54301a', '#f0c850'); // cofre abierto
    p.flag(0.57, 1.37, 34, col, 9);
  };
  BD.especiero = function (p, col) { // Jardín de especias: canteros de colores con un cobertizo
    suelo(p, 3, 3, '#a8784a');
    const F = ['#e08a30', '#c03a20', '#8ab040', '#d8b030'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if (!(j === 0 && i < 2)) { const x = 0.15 + i * 0.47, y = 0.2 + j * 0.7; p.box(x, y, 0.3, 0.4, 0, 3, '#4a8a34', '#34661f', '#62a844'); p.box(x + 0.08, y + 0.1, 0.14, 0.18, 3, 5, F[(i + j) % 4], '#7a3a14', F[(i + j) % 4]); }
    for (const [x, y] of [[0.1, 0.1], [0.85, 0.1], [0.1, 0.65], [0.85, 0.65]]) p.post(x, y, 9);
    p.roof(0.05, 0.05, 1.0, 0.75, 9, 6, 'thatch', 0.3, 0.1, 'x');
    p.flag(2.85, 0.1, 0, col, 13);
  };
  BD.cofradia = function (p, col) { // Cofradía de corsarios: taberna de tablas con cofa, calavera y barriles
    suelo(p, 2, 2, SAND2);
    const b = { x: 0.2, y: 0.25, w: 1.35, h: 1.2 };
    p.box(b.x, b.y, b.w, b.h, 0, 8, 'stone'); p.box(b.x - 0.06, b.y - 0.06, b.w + 0.12, b.h + 0.12, 8, 19, 'darkwood', 'darkwood', 'plank');
    p.roof(b.x - 0.06, b.y - 0.06, b.w + 0.12, b.h + 0.12, 19, 12, 'slate', 0.25, 0.15, 'x');
    p.door(b, 'L', 0.68, 0.42, 7); p.win(b, 'L', 0.3, 11, 0.3, 4); p.win(b, 'L', 1.05, 11, 0.3, 4); p.win(b, 'R', 0.6, 11, 0.3, 4);
    p.post(1.7, 0.35, 44); p.box(1.6, 0.25, 0.32, 0.32, 30, 34, 'plank', 'darkwood', 'plank'); // cofa
    p.flag(1.77, 0.42, 46, [28, 26, 32], 12);
    p.flag(0.2, 1.8, 0, col, 14);
    for (const [x, y] of [[0.7, 1.6], [1.1, 1.6], [1.5, 1.55]]) p.box(x, y, 0.3, 0.28, 0, 5, '#8a5a30', '#5e3a1c', '#b07a44');
  };
  BD.cartografo = function (p, col) { // Casa del Cartógrafo: torre con cúpula y catalejo sobre piedras antiguas
    suelo(p, 2, 2, '#b8b098');
    p.box(0.1, 0.1, 1.8, 1.8, 0, 3, 'marbleS', 'marbleS', 'paving');
    const b = { x: 0.3, y: 0.3, w: 1.1, h: 1.1 };
    p.box(b.x, b.y, b.w, b.h, 3, 26, 'plaster');
    p.box(b.x - 0.08, b.y - 0.08, b.w + 0.16, b.h + 0.16, 26, 28, 'stone', 'stone', 'paving');
    p.box(0.45, 0.45, 0.8, 0.8, 28, 34, 'plaster');
    p.roof(0.42, 0.42, 0.86, 0.86, 34, 10, 'verdigris', 0.02, 0.05, 'x');
    p.line(p.P(0.95, 1.25, 31), p.P(1.35, 1.75, 38), '#c89a40'); p.line(p.P(0.95, 1.25, 30), p.P(1.35, 1.75, 37), '#8a6424'); // catalejo
    p.door(b, 'L', 0.55, 0.36, 8, 3); p.win(b, 'L', 0.55, 16, 0.34, 5); p.win(b, 'R', 0.55, 16, 0.34, 5); p.win(b, 'R', 0.55, 6, 0.34, 5);
    for (const [x, y, z] of [[1.6, 0.3, 14], [1.6, 0.9, 7], [0.3, 1.65, 9]]) p.box(x, y, 0.2, 0.2, 3, 3 + z, 'marbleS', 'marbleS', 'paving'); // columnas viejas
    p.flag(1.75, 1.75, 3, col, 13);
  };

  // ---------- Lugares del mar ----------
  const ROCA = [128, 122, 116], ROCA_D = [92, 88, 88], MARMOL = [214, 218, 208], ALGA = [92, 140, 96], MAD = [122, 82, 48], MAD_D = [84, 56, 34], NEGRO = [30, 26, 32];
  const ruido = (a, b, z, s) => U.hash(Math.round(a * 1.3), Math.round(b * 1.3), Math.round(z * 1.3) + s);
  // roca con manchas; `boca` pinta una cueva hacia la cámara
  const roca = (L, a, b, ra, rb, rz, c, s, boca) => elip(L, a, b, 0, ra, rb, rz, c, (x, y, z) => {
    if (z < 0.6) return ALGA;
    if (boca && boca(x, y, z)) return [22, 16, 20];
    const n = ruido(x, y, z, s); return n > 0.72 ? c.map(v => v * 1.12) : n < 0.2 ? c.map(v => v * 0.82) : null;
  });
  // solo lo que asoma del agua: baja el modelo s unidades y corta lo de abajo
  function hundir(L, s, fn) { const p = L.p; L.p = (a, b, z, na, nb, nz, c, dos) => { if (z - s >= 0) p(a, b, z - s, na, nb, nz, c, dos); }; fn(); L.p = p; }
  const espuma = (ox, oy, rx, ry, f) => pb => { // anillo de espuma alrededor, que respira con el cuadro
    for (let t = 0; t < 6.283; t += 0.035) { const k = 1 + 0.05 * Math.sin(t * 5 + f * 1.6); if ((Math.round(t * 28) + f) % 3) pb.set(Math.round(ox + Math.cos(t) * rx * k), Math.round(oy + Math.sin(t) * ry * k), [226, 244, 250], 150); }
  };
  const agua = (ox, oy, rx, ry, c, al) => pb => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d <= 1) pb.set(ox + x, oy + y, c, Math.round(al * (1 - d * 0.7))); } };
  const banderaNegra = (L, a, b, z, f) => { cilZ(L, a, b, z, z + 16, 0.45, MAD_D); for (let k = 0; k < 14; k++) for (let j = 0; j < 9; j++) { const cal = k > 4 && k < 10 && j > 2 && j < 7; L.p(a - 0.5 - k * 0.5, b + Math.sin(k * 0.6 + f) * 0.6, z + 11 + j * 0.55, 0, 1, 0, cal ? [232, 224, 208] : NEGRO, true); } };
  const columna = (L, a, b, alto, rota) => { cilZ(L, a, b, 0, alto, 1.5, MARMOL); caja(L, a - 2, a + 2, b - 2, b + 2, 0, 1.4, MARMOL); if (!rota) caja(L, a - 2, a + 2, b - 2, b + 2, alto, alto + 1.4, MARMOL); };
  const F4 = Math.PI / 4;
  const MODELO = {
    pecio(f, o) { // un barco quebrado que asoma de proa
      const L = Lienzo(120, 100, 60, 66, o.flip ? Math.PI / 2 + 0.28 : -0.28, o.k);
      hundir(L, o.s, () => barcoGrande(L, { largo: o.largo, manga: o.largo * 0.16, mastiles: o.mastiles, col: o.col, escora: 0.34, agujeros: true, rotos: o.rotos, sinVelas: true, jirones: true }));
      return volcar(L, 60, 66, pb => { agua(60, 68, 40, 17, [16, 52, 78], 130)(pb); espuma(60, 67, 38, 14, f)(pb); });
    },
    templo(f, o) {
      const L = Lienzo(110, 84, 55, 52, 0, 1.2), h = o.baja ? 0 : 7;
      hundir(L, h, () => {
        caja(L, -14, 14, -10, 10, 0, 3, MARMOL, [196, 204, 188]);
        for (const [a, b, z, r] of [[-11, -7, 20], [-11, 7, 20], [0, -7, 20], [0, 7, 12, 1], [11, -7, 20], [11, 7, 9, 1]]) columna(L, a, b, 3 + z, r);
        caja(L, -13.5, 13, -9.5, -4.5, 24.4, 27.5, MARMOL); caja(L, -13.5, -8.5, -9.5, 9.5, 24.4, 27.5, MARMOL);
        elip(L, -2, 0, 3, 3.4, 3.4, 5, [70, 190, 200]); // el altar
        for (let i = 0; i < 26; i++) elip(L, -12 + ((i * 7) % 25), -8 + ((i * 5) % 17), 3.1, 0.9, 0.9, 0.5, ALGA);
      });
      return volcar(L, 55, 52, pb => { agua(55, 56, 44, 21, [30, 110, 130], 150)(pb); espuma(55, 55, 40, 19, f)(pb); });
    },
    cueva(f) {
      const L = Lienzo(100, 86, 50, 58, F4, 1.15);
      roca(L, -4, 0, 12, 15, 21, ROCA, 3, (a, b, z) => a > 2 && Math.abs(b) < 4.6 && z < 10 - b * b * 0.18);
      roca(L, 1, -13, 8, 7, 11, ROCA_D, 5); roca(L, 2, 12, 7, 7, 8, ROCA_D, 7);
      caja(L, 8, 16, -3, 3, 0.5, 1.8, MAD, [160, 112, 66]);
      for (const b of [-5.5, 5.5]) { cilZ(L, 9, b, 0, 8, 0.4, MAD_D); elip(L, 9, b, 9, 0.9, 0.9, 1.5, f % 2 ? [255, 200, 80] : [255, 160, 50]); }
      elip(L, -6, 5, 18, 3.5, 3.5, 2.5, [80, 140, 70]);
      banderaNegra(L, -6, -3, 18, f);
      return volcar(L, 50, 58, espuma(50, 60, 40, 17, f));
    },
    arrecife(f) {
      const L = Lienzo(104, 92, 52, 62, F4, 1.15), C = [214, 112, 122];
      roca(L, 0, 0, 15, 17, 6, ROCA_D, 2); for (const [a, b, s] of [[9, -12, 1], [12, 8, 2], [-2, 16, 3], [4, -17, 4]]) roca(L, a, b, 4, 4.5, 7, s % 2 ? C : [240, 160, 96], s);
      caja(L, -8, 6, -9, 9, 5, 14, MAD, [150, 106, 64]);
      for (let b = -9; b <= 7; b += 4) caja(L, 4.5, 6.2, b, b + 2, 14, 17, MAD_D);
      caja(L, -8, -1, -4, 4, 14, 26, MAD_D, [130, 90, 54]); caja(L, -9, 0, -5, 5, 26, 27.5, MAD);
      for (const b of [-5, 0, 5]) { caja(L, 6, 8.6, b - 0.8, b + 0.8, 9, 10.6, NEGRO); }
      banderaNegra(L, -4, 0, 27, f);
      return volcar(L, 52, 62, espuma(52, 63, 42, 18, f));
    },
    abismo(f) {
      const L = Lienzo(108, 80, 54, 50, 0, 1.15), N2 = [52, 44, 66];
      for (let i = 0; i < 11; i++) { const t = (i / 11) * 6.283 + 0.2, a = Math.cos(t) * 17, b = Math.sin(t) * 17, h = 9 + ((i * 7) % 10); for (let z = 0; z < h; z += L.paso) { const r = 3.2 * (1 - z / h); for (let q = 0; q < 6.283; q += 0.3) L.p(a * (1 - z * 0.012) + Math.cos(q) * r, b * (1 - z * 0.012) + Math.sin(q) * r, z, Math.cos(q), Math.sin(q), 0.3, z > h - 2 ? [140, 110, 190] : N2); } }
      return volcar(L, 54, 50, pb => { agua(54, 50, 38, 19, [10, 8, 30], 235)(pb); agua(54, 50, 12 + (f % 4), 6 + (f % 2), [120, 70, 200], 150)(pb); espuma(54, 51, 43, 21, f)(pb); });
    },
    calavera(f) { // la roca con forma de calavera
      const L = Lienzo(110, 104, 55, 76, F4, 1.2), H = [206, 198, 178];
      roca(L, 0, 0, 15, 18, 5, ROCA_D, 2);
      elip(L, -2, 0, 24, 12, 13, 14, H, (a, b, z) => {
        const ojo = Math.min(Math.hypot(b - 5, z - 23), Math.hypot(b + 5, z - 23));
        if (a > 3 && ojo < 3.4) return ojo < 1.3 && f % 2 ? [255, 120, 40] : [26, 18, 22];
        if (a > 4 && Math.abs(b) < 1.7 && z > 14.5 && z < 18.5 - Math.abs(b)) return [26, 18, 22];
        const n = ruido(a, b, z, 9); return n > 0.8 ? [226, 220, 200] : n < 0.16 ? [172, 162, 142] : null;
      });
      caja(L, -4, 8, -7, 7, 3, 12, H); for (let b = -6; b <= 5; b += 2.6) caja(L, 8, 8.4, b, b + 1.5, 5, 11, [236, 230, 214]); caja(L, 7.8, 8.6, -7, 7, 7.7, 8.4, [40, 28, 30]);
      elip(L, -4, 9, 35, 3, 3, 2, [80, 140, 70]); elip(L, -7, -2, 37, 4, 4, 2, [80, 140, 70]);
      banderaNegra(L, -3, 0, 37, f);
      return volcar(L, 55, 76, espuma(55, 78, 44, 19, f));
    },
    ruinas(f) { // un arco antiguo sobre un islote
      const L = Lienzo(100, 88, 50, 62, F4, 1.15);
      roca(L, 0, 0, 13, 17, 5, [176, 160, 120], 4);
      for (const b of [-8, 8]) { caja(L, -2, 2, b - 2.2, b + 2.2, 3, 24, MARMOL); caja(L, -3, 3, b - 3, b + 3, 3, 5, MARMOL); }
      caja(L, -2.4, 2.4, -11, 11, 24, 28, MARMOL); elip(L, 0, 0, 28, 2, 4, 5, [90, 190, 190]);
      columna(L, 8, -13, 9, true); columna(L, -8, 13, 14, true);
      for (let i = 0; i < 14; i++) elip(L, 2.2, -10 + i * 1.5, 24 - (i % 4), 0.7, 0.8, 1.2, ALGA);
      return volcar(L, 50, 62, espuma(50, 64, 38, 17, f));
    },
    remolino(f) {
      const w = 92, h = 50, pb = new PB(w, h), cx = 46, cy = 25, gira = (f / 6) * (Math.PI * 2 / 3);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x - cx) / 44, dy = (y - cy) / 23, d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const t = Math.atan2(dy, dx) + gira, b = Math.sin(t * 3 + Math.pow(d, 0.55) * 17), hondo = Math.pow(1 - d, 1.4);
        let c = [30 - hondo * 24, 96 - hondo * 82, 132 - hondo * 100];
        if (b > 0.72) c = Sp.mix(c, [230, 246, 252], 0.75 * Math.min(1, d * 1.8)); else if (b > 0.35) c = Sp.mix(c, [90, 170, 200], 0.5 * Math.min(1, d * 1.6));
        pb.set(x, y, c.map(Math.round), d > 0.82 ? Math.round(255 * (1 - (d - 0.82) / 0.18)) : 255);
      }
      return { c: pb.canvas(), ax: cx, ay: cy };
    },
    ballenas(f) {
      const L = Lienzo(96, 70, 44, 50, -0.3, 1.1), B1 = [62, 82, 104], sube = [0, 1.5, 3, 2, 0.5, 0][f % 6];
      hundir(L, 3.5 - sube, () => { elip(L, 0, 0, 1, 16, 6.5, 6, B1, (a, b, z, x, y, nz) => (nz < 0.1 ? [196, 206, 214] : ruido(a, b, z, 3) > 0.9 ? [104, 126, 148] : null)); elip(L, -2, 0, 6.4, 2.6, 0.7, 2, B1); });
      for (let k = 0; k < 9; k++) L.p(-17 - k * 0.6, 0, sube + k * 1.1, 0, 0, 1, B1, true);
      for (const s of [-1, 1]) for (let k = 0; k < 16; k++) for (let j = 0; j < 7; j++) L.p(-22 - k * 0.22 + j * 0.4, s * k * 0.5, 9 + sube + k * 0.22, 0, 0, 1, B1, true); // la cola
      const spr = volcar(L, 44, 50, pb => { agua(44, 52, 36, 13, [16, 52, 78], 110)(pb); espuma(44, 52, 32, 11, f)(pb); if (f % 6 > 0 && f % 6 < 5) for (let k = 0; k < 26; k++) { const t = k / 26; pb.set(Math.round(56 + Math.sin(k * 2.4) * t * 6), Math.round(38 - t * 24 * ((f % 6) / 3.2)), [226, 244, 250], 210); } });
      return spr;
    },
    tortuga(f) {
      const L = Lienzo(124, 100, 62, 66, 0.35, 1.15), V = [96, 128, 76], cab = f % 4 < 2 ? 0 : 0.8;
      elip(L, 0, 0, 2, 19, 16, 12, [122, 96, 58], (a, b, z) => { if (z > 9.5) return ruido(a, b, z, 1) > 0.75 ? [120, 168, 80] : [96, 148, 66]; const c = Math.sin(a * 0.75) * Math.sin(b * 0.75); return Math.abs(c) < 0.16 ? [82, 62, 38] : null; });
      elip(L, 22, 0, 4 + cab, 5.4, 4, 4, V, (a, b, z) => (a > 23.5 && Math.abs(Math.abs(b) - 2.6) < 0.8 && Math.abs(z - 5.4 - cab) < 0.9 ? [20, 20, 20] : null));
      for (const [a, b] of [[12, 15], [12, -15], [-13, 13], [-13, -13]]) elip(L, a, b + (f % 4 < 2 ? 0.8 : 0) * Math.sign(b), 0.8, 6, 3.4, 1.6, V);
      for (const [a, b, h] of [[-5, -5, 5], [4, 4, 5], [-6, 5, 4]]) { caja(L, a - 2.6, a + 2.6, b - 2.4, b + 2.4, 11, 13 + h, [226, 208, 170]); for (let k = 0; k < 7; k++) caja(L, a - 3 + k * 0.42, a + 3 - k * 0.42, b - 2.8, b + 2.8, 13 + h + k * 0.6, 13 + h + k * 0.6 + 0.5, [196, 84, 52]); caja(L, a + 2.5, a + 2.8, b - 0.7, b + 0.7, 11.5, 14, [70, 44, 28]); }
      cilZ(L, 6, -6, 11, 22, 0.6, MAD); for (let k = 0; k < 6; k++) { const t = (k / 6) * 6.283; for (let j = 0; j < 9; j++) L.p(6 + Math.cos(t) * j * 0.6, -6 + Math.sin(t) * j * 0.6, 22.5 - j * j * 0.05, 0, 0, 1, [86, 150, 62], true); }
      return volcar(L, 62, 66, pb => { agua(62, 69, 50, 22, [20, 70, 90], 120)(pb); espuma(62, 68, 46, 20, f)(pb); });
    },
  };
  const PECIOS = {
    pecio1: { largo: 40, k: 1, s: 3, mastiles: [[-8, 18, 1, true], [4, 30, 1]], rotos: [0], col: [60, 110, 150] },
    pecio2: { largo: 44, k: 1.05, s: 4, mastiles: [[-9, 24, 1], [7, 30, 1]], rotos: [1], col: [80, 150, 110], flip: true },
    pecio3: { largo: 58, k: 1.1, s: 6, mastiles: [[-19, 28, 1, true], [-1, 42, 2], [15, 34, 2]], rotos: [0, 2], col: [190, 70, 120] },
  };
  const CUADROS = { remolino: 6, ballenas: 6 }, cache = new Map();
  // Un lugar del mar por id (D.LUGARES_MAR, más 'calavera' y 'ruinas'). f: cuadro de animación. baja: bajamar (el templo asoma)
  Sp.lugarMar = function (id, f, baja) {
    const n = CUADROS[id] || 4, k = id + ((f || 0) % n) + (id === 'templo' && baja ? 'b' : '');
    if (cache.has(k)) return cache.get(k);
    const fn = PECIOS[id] ? MODELO.pecio : MODELO[id];
    const spr = Sp.withMask(fn((f || 0) % n, PECIOS[id] || { baja }));
    cache.set(k, spr);
    return spr;
  };
  const iconos = new Map();
  Sp.lugarIcono = function (id) { // miniatura cuadrada para la carta y las listas
    if (iconos.has(id)) return iconos.get(id);
    const { c } = Sp.lugarMar(id, 0, true), m = document.createElement('canvas'), x = m.getContext('2d'), s = Math.min(64 / c.width, 64 / c.height);
    m.width = m.height = 64; x.imageSmoothingEnabled = false;
    x.drawImage(c, Math.round((64 - c.width * s) / 2), Math.round((64 - c.height * s) / 2), Math.round(c.width * s), Math.round(c.height * s));
    iconos.set(id, m.toDataURL());
    return iconos.get(id);
  };

  // ---------- La Carabela y los mercantes ----------
  const BAR = {
    carabela: { k: 0.8, o: { largo: 32, manga: 4.8, mastiles: [[-9, 17, 1, true], [2, 27, 1]], sol: true, faro: true } },
    mercante: { k: 0.86, o: { largo: 38, manga: 6.6, mastiles: [[-9, 20, 1, true], [4, 28, 1]], franja: true, carga: true } },
  };
  Sp.barcoMar = function (tipo, col, flip) {
    const k = tipo + col.join(',') + (flip ? 1 : 0);
    if (cache.has(k)) return cache.get(k);
    const B = BAR[tipo], L = Lienzo(84, 78, 42, 56, flip ? Math.PI / 2 + 0.28 : -0.28, B.k), o = Object.assign({ col }, B.o);
    barcoGrande(L, o);
    const spr = Sp.withMask(volcar(L, 42, 56, aguaBarco(L, o, 42, 56, 0)));
    cache.set(k, spr);
    return spr;
  };
})();
