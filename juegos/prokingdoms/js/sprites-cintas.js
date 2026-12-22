// Dibujo de las cintas transportadoras (pk-100, pedido del dueño: «se sienten un poco vagas»). Antes eran una franja
// plana pintada en el suelo con cuadraditos de color encima. Ahora cada pieza tiene volumen (faldón, rieles y banda),
// flechas que avanzan hacia donde corre, curvas redondas y paquetes que se reconocen.
//
// Todo se pinta al doble de píxeles (k: 2, como los aldeanos y los animales) a partir de un campo de alturas: para cada
// punto (u, v) de la casilla, qué tan alto está y de qué color es arriba; los costados salen solos. `oy` es cuánto sobra
// arriba del rombo de la casilla, en píxeles del mundo; w y h, el tamaño del sprite en el mundo.
// Lados y direcciones: 0 E (+x), 1 S (+y), 2 O (−x), 3 N (−y).
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, S = PK.Sprites, { mix, sc } = S.pintar;
  const K = 2, FASES = 8, NC = 3; // cuadros de la animación y flechas por casilla
  const ALTO = 3, RIEL = 4.5, HALF = 0.3, BANDA = 0.225; // alturas (píxeles del mundo) y anchos (casillas)
  const LADO = { E: 0, S: 1, W: 2, N: 3 }, DV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const op = d => (d + 2) % 4;
  S.CINTA_FASES = FASES; S.CINTA_ALTO = ALTO; S.CINTA_NC = NC;
  const alto = () => (PK.D.CINTA && PK.D.CINTA.alto) || 10;

  // I cuero y madera, II hierro, III acero, IV reforzada (oro y franjas), V engranajes (violeta, con flechas de luz)
  const COL = {
    1: { riel: [176, 126, 74], faldon: [118, 78, 44], banda: [92, 62, 40], junta: [70, 46, 30], flecha: [206, 164, 108] },
    2: { riel: [168, 172, 182], faldon: [98, 100, 110], banda: [66, 64, 68], junta: [48, 47, 52], flecha: [168, 170, 178] },
    3: { riel: [198, 212, 226], faldon: [78, 104, 138], banda: [52, 56, 66], junta: [38, 41, 50], flecha: [148, 206, 236] },
    4: { riel: [246, 202, 92], faldon: [138, 92, 36], banda: [58, 50, 44], junta: [42, 36, 32], flecha: [255, 208, 88] },
    5: { riel: [204, 160, 246], faldon: [96, 66, 142], banda: [48, 38, 64], junta: [34, 26, 48], flecha: [122, 246, 226] },
  };
  S.BELT_COL = COL;

  // ---------- El campo de alturas ----------
  // f(u, v) → null (nada) o { h, c, z0?, lado? }: altura, color de arriba, desde qué altura hay costado (0: hasta el
  // suelo) y color del costado (z, der) → color. der: la cara que mira a la derecha, la de la sombra.
  function relieve(A, f, o) {
    o = o || {};
    const W = 32 * K, H = 16 * K + A * K, pb = new S.PB(W, H), E = 0.5 / (16 * K);
    if (o.sombra) for (let gy = 0; gy < 16 * K; gy++) for (let gx = 0; gx < W; gx++) {
      const [u, v] = uv(gx, gy);
      if (u >= 0 && v >= 0 && u <= 1 && v <= 1 && o.sombra(u, v)) pb.set(gx, gy + A * K, [8, 14, 4], 78);
    }
    for (let gy = 0; gy < 16 * K; gy++) for (let gx = 0; gx < W; gx++) {
      const [u, v] = uv(gx, gy);
      if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      const p = f(u, v);
      if (!p) continue;
      const y1 = gy + A * K, yt = Math.round(y1 - p.h * K), z0 = p.z0 || 0;
      // el costado: solo si delante (hacia el que mira) el terreno baja
      const baja = q => !q || q.h < p.h - (o.salto || 0.6), dU = u + E * 2 > 1 ? !o.sigue : baja(f(u + E * 2, v)), dV = v + E * 2 > 1 ? !o.sigue : baja(f(u, v + E * 2));
      if ((dU || dV) && p.lado) for (let y = yt + 1; y <= y1 - z0 * K; y++) pb.set(gx, y, p.lado((y1 - y) / K, !dV, u, v));
      else for (let y = yt + 1; y <= Math.min(y1, yt + 2); y++) pb.set(gx, y, p.c); // pendientes: sin huecos entre filas
      pb.set(gx, yt, p.c);
    }
    const c = pb.canvas();
    return { c, k: K, w: 32, h: 16 + A, ox: 16, oy: A, pb };
  }
  function uv(gx, gy) { const a = (gx + 0.5 - 16 * K) / (16 * K), b = (gy + 0.5) / (8 * K); return [(a + b) / 2, (b - a) / 2]; }
  const listo = spr => { delete spr.pb; return S.withMask(spr); };

  // ---------- La banda ----------
  // Por dónde va: de un lado a otro (recta o curva redonda alrededor de la esquina). → [distancia al eje, avance 0..1]
  function recorrido(ent, sal) {
    if (ent === op(sal)) { const d = DV[sal]; return (u, v) => { const a = u - 0.5, b = v - 0.5; return [Math.abs(d[0] ? b : a), a * d[0] + b * d[1] + 0.5]; }; }
    const A = DV[ent], B = DV[sal], px = 0.5 + (A[0] + B[0]) / 2, py = 0.5 + (A[1] + B[1]) / 2; // la esquina entre los dos lados
    return (u, v) => {
      const x = u - px, y = v - py, r = Math.hypot(x, y); // desde la esquina, el lado de entrada queda en la dirección −B
      return [Math.abs(r - 0.5), Math.atan2(-(x * A[0] + y * A[1]), -(x * B[0] + y * B[1])) / (Math.PI / 2)];
    };
  }
  // Dónde está, en la casilla, lo que avanzó q (0..1): lo mismo que dibuja `recorrido` (lo usa js/cintas.js)
  S.cintaPunto = function (ent, sal, q, out) {
    const A = DV[ent], B = DV[sal];
    if (ent === op(sal)) { out[0] = 0.5 + B[0] * (q - 0.5); out[1] = 0.5 + B[1] * (q - 0.5); return out; }
    const t = q * Math.PI / 2, s = Math.sin(t) / 2, c = Math.cos(t) / 2;
    out[0] = 0.5 + (A[0] + B[0]) / 2 - B[0] * c - A[0] * s; out[1] = 0.5 + (A[1] + B[1]) / 2 - B[1] * c - A[1] * s;
    return out;
  };
  const fr = x => x - Math.floor(x);
  // Color de arriba de la banda y los rieles. a: distancia al eje; al: avance; fase 0..FASES−1.
  function arriba(n, a, al, fase, nc) {
    const C = COL[n];
    nc = nc || NC;
    if (a > BANDA) { // riel
      if (a > HALF - 0.022) return sc(C.riel, 0.78);
      if (n === 1) return fr(al * 3 + 0.08) < 0.16 ? [226, 200, 150] : C.riel;                    // amarras de cuerda
      if (n === 4) return fr(al * 4) < 0.5 ? C.riel : [74, 54, 30];                               // franjas
      if (n === 5) return fr(al * 6 - (fase / FASES) * 2) < 0.5 ? C.riel : sc(C.riel, 0.62);      // cremallera que avanza
      return fr(al * 4 + 0.06) < 0.12 ? mix(C.riel, [255, 255, 255], 0.7) : C.riel;              // remaches
    }
    if (a > BANDA - 0.03) return sc(C.junta, 0.7); // la sombra que el riel echa sobre la banda
    const t = fr(al * nc + (a / BANDA) * 0.42 - fase / FASES);
    if (t < 0.26) return n === 5 ? C.flecha : mix(C.flecha, C.banda, a / BANDA * 0.35);
    if (t < 0.34) return C.junta;
    return t > 0.94 ? C.junta : C.banda;
  }
  // Costado: el faldón, con su canto claro arriba, patas y una línea de sombra abajo
  function faldon(n, h, rec) {
    const C = COL[n];
    return (z, der, u, v) => {
      const s = rec ? rec(u, v)[1] : der ? v : u, l = der ? 0.72 : 1;
      if (z > h - 0.6) return sc(C.riel, 0.9 * l);
      if (z < 0.6) return sc(C.faldon, 0.45 * l);
      if (fr(s * 2 + 0.06) < 0.12) return sc(C.faldon, 0.62 * l);
      if (n === 4 && fr(s * 4 + z * 0.14) < 0.5) return sc([74, 54, 30], l);
      return sc(C.faldon, (z > h * 0.5 ? 1.06 : 0.9) * l);
    };
  }
  const alturaDe = a => (a > BANDA ? RIEL : ALTO);

  const CACHE = {};
  const guarda = (k, f) => CACHE[k] || (CACHE[k] = f());
  const lado = x => (typeof x === 'number' ? x : LADO[x]);

  // Cinta: de un lado a otro ('N','E','S','W' o 0..3)
  S.belt = function (inD, outD, phase, n) {
    n = n || 3; inD = lado(inD); outD = lado(outD);
    return guarda('c' + inD + outD + phase + n, () => {
      const rec = recorrido(inD, outD), l = faldon(n, RIEL, inD === op(outD) ? null : rec);
      return listo(relieve(6, (u, v) => {
        const [a, al] = rec(u, v);
        return a > HALF ? null : { h: alturaDe(a), c: arriba(n, a, al, phase), lado: l };
      }, { sombra: (u, v) => rec(u - 0.1, v)[0] <= HALF }));
    });
  };

  // Cruce (pk-58): la cinta del eje pasa por arriba en un puente curvo; la de través, por un túnel. Son dos dibujos:
  // S.beltCruce es la de abajo y `cima` el puente, que va encima de lo que viaja por el túnel. d: hacia dónde corre la
  // de arriba; d2: la de abajo.
  S.cruceAlto = q => ALTO + 7 * Math.sin(Math.PI * U.clamp(q, 0, 1));
  S.beltCruce = function (d, phase, n, d2) {
    n = n || 3;
    if (d2 === undefined || d2 < 0) d2 = (d + 1) % 4;
    return guarda('k' + d + d2 + phase + n, () => {
      const abajo = recorrido(op(d2), d2), enc = recorrido(op(d), d), l = faldon(n, RIEL), C = COL[n];
      const spr = relieve(14, (u, v) => {
        const [a, al] = abajo(u, v);
        if (a > HALF) return null;
        const hondo = U.clamp((0.42 - Math.abs(al - 0.5)) / 0.14, 0, 1); // se oscurece al entrar al túnel
        return { h: alturaDe(a), c: sc(arriba(n, a, al, phase), 1 - hondo * 0.8), lado: l };
      }, { sombra: (u, v) => enc(u - 0.14, v)[0] <= HALF });
      const cima = relieve(14, (u, v) => {
        const [a, al] = enc(u, v);
        if (a > HALF + 0.02) return null;
        const h = S.cruceAlto(al) + (a > BANDA ? RIEL - ALTO : 0);
        return { h, c: arriba(n, Math.min(a, HALF), al, phase), lado: (z, der, u2, v2) => {
          const t = der ? v2 : u2, x = Math.abs(t - 0.5), luz = der ? 0.72 : 1;
          if (z > h - 0.7) return sc(C.riel, 0.9 * luz);
          const arco = 7.2 * Math.sqrt(Math.max(0, 1 - (x / 0.27) * (x / 0.27)));
          if (z < arco) return [18, 14, 16];
          if (z < arco + 1) return sc([206, 200, 186], luz);
          return sc(fr(t * 6 + (Math.floor(z / 2.2) % 2) * 0.5) < 0.12 || fr(z / 2.2) < 0.2 ? [112, 106, 98] : [158, 152, 140], luz); // piedra
        } };
      }, { salto: 1.6, sigue: true });
      listo(cima); spr.cima = cima;
      return listo(spr);
    });
  };

  // Unidor, divisor y clasificador (pk-59): una máquina en el medio, con un arco de cada lado conectado (mask: bit
  // 1<<dir) y su dibujo en la tapa: flechas que se juntan, que se abren o tres luces de colores. ents: por qué lados
  // entra (sin él se deduce de la salida). El cuerpo es `cima`: va encima de lo que está adentro.
  const BL = [255, 250, 232];
  const NODO = { u: [74, 148, 88], v: [66, 116, 186], s: [206, 128, 48] };
  const MED = 0.31, HCAJA = 11;
  S.nodoMedio = MED;
  S.beltNodo = function (tipo, mask, d, phase, n, ents) {
    n = n || 3;
    if (ents === undefined || ents === null) ents = tipo === 'u' ? mask & ~(1 << d) : mask & (1 << op(d));
    return guarda('n' + tipo + mask + '.' + ents + d + phase + n, () => {
      const l = faldon(n, RIEL), rec = [0, 1, 2, 3].map(i => (ents & (1 << i) ? recorrido(i, op(i)) : recorrido(op(i), i)));
      const spr = relieve(14, (u, v) => {
        for (let i = 0; i < 4; i++) {
          if (!(mask & (1 << i)) || (u - 0.5) * DV[i][0] + (v - 0.5) * DV[i][1] < 0) continue;
          const [a, al] = rec[i](u, v);
          if (a <= HALF) return { h: alturaDe(a), c: arriba(n, a, al, phase), lado: l };
        }
        return null;
      }, { sombra: (u, v) => Math.abs(u - 0.62) < MED && Math.abs(v - 0.5) < MED });
      const M = NODO[tipo] || [130, 130, 130], C = COL[n], luz = Math.floor((phase / FASES) * 4) % 4;
      const tapa = (u, v) => {
        const x = u - 0.5, y = v - 0.5, r = Math.max(Math.abs(x), Math.abs(y));
        if (r > MED - 0.035) return sc(C.riel, 1.02);
        for (let i = 0; i < 4; i++) { // una flecha por salida (en el clasificador, cada una de su color) y un trazo por entrada
          if (!(mask & (1 << i))) continue;
          const al = x * DV[i][0] + y * DV[i][1], a = Math.abs(DV[i][0] ? y : x), sale = !(ents & (1 << i));
          const k = tipo === 's' && sale ? [[250, 220, 80], [240, 84, 70], [104, 214, 255]][(i - d + 5) % 4] || BL : BL;
          if (sale ? al > 0.115 && a < (0.275 - al) * 0.95 : tipo === 'u' && al > 0.07 && al < 0.25 && a < 0.04) return sc(k, tipo === 's' && luz === (i - d + 5) % 4 ? 1.1 : tipo === 's' ? 0.82 : 1);
        }
        return sc(M, 1.12 - r * 0.35);
      };
      const cima = relieve(14, (u, v) => {
        if (Math.abs(u - 0.5) > MED || Math.abs(v - 0.5) > MED) return null;
        return { h: HCAJA, c: tapa(u, v), lado: (z, der, u2, v2) => {
          const t = (der ? v2 : u2) - 0.5, f = der ? 0.7 : 0.95, i = der ? 0 : 1, x = Math.abs(t);
          if (z > HCAJA - 0.8) return sc(C.riel, 0.95 * f);
          if (mask & (1 << i)) { // el arco, con las tiras de goma que cuelgan
            const ar = 8.2 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 0.235, 4)));
            if (z < ar - 0.9) return z > 5.2 && fr((t + 0.5) * 11) > 0.22 ? sc([92, 84, 88], f) : [20, 16, 20];
            if (z < ar) return sc(C.riel, 0.85 * f);
          } else if (x < 0.13 && z > 3 && z < 7.5) return fr(z / 1.5) < 0.4 ? sc(M, 0.42 * f) : sc(M, 0.7 * f); // rejilla
          if (x > MED - 0.05) return sc(M, 0.78 * f);
          if (z < 0.7) return sc(M, 0.4 * f);
          return sc(M, f);
        } };
      });
      // la luz de «andando» en la esquina de adelante
      const e = (x, y) => { const g = cima.c.getContext('2d'); g.fillStyle = phase < FASES / 2 ? '#9dff9a' : '#2f7a3a'; g.fillRect(x, y, 2, 2); };
      e(32 - 1, Math.round((MED + 0.5) * 16 * K + 14 * K - (HCAJA - 1.6) * K));
      listo(cima); spr.cima = cima;
      return listo(spr);
    });
  };

  // Paso elevado (pk-58): la rampa (de tablones, con su reticulado al costado) y el tablero con sus pilotes. dir: hacia
  // dónde corre.
  function rampaBase(d, h0, h1, phase, n, A, deck) {
    const rec = recorrido(op(d), d), C = COL[n], MAD = [128, 90, 54];
    return relieve(A, (u, v) => {
      const [a, al] = rec(u, v);
      if (a > HALF) return null;
      const hb = h0 + (h1 - h0) * al, h = hb + (a > BANDA ? RIEL - ALTO : 0);
      return { h, z0: deck ? Math.max(0, hb - 3) : 0, c: arriba(n, a, al, phase), lado: (z, der, u2, v2) => {
        const f = der ? 0.7 : 0.95, t = der ? v2 : u2;
        if (z > h - 0.8) return sc(C.riel, 0.9 * f);
        if (z > h - 3.4) return sc(C.faldon, f);
        if (deck) return sc(C.faldon, 0.6 * f);
        const q = fr(t * 4), diag = Math.abs(fr(t * 2 + z / 14) - 0.5) < 0.09;
        return z < 0.7 ? sc(MAD, 0.35 * f) : q < 0.14 ? sc(MAD, 1.1 * f) : diag ? sc(MAD, 0.92 * f) : sc(MAD, (fr(z / 2.5) < 0.24 ? 0.46 : 0.62) * f);
      } };
    }, deck ? {} : { sombra: (u, v) => rec(u - 0.12, v)[0] <= HALF });
  }
  S.beltRampa = function (dir, subida, phase, n) {
    n = n || 3; const d = lado(dir), H = alto();
    return guarda('r' + d + (subida ? 1 : 0) + phase + n, () => listo(rampaBase(d, subida ? ALTO : ALTO + H, subida ? ALTO + H : ALTO, phase, n, H + 6, false)));
  };
  S.beltPuente = function (d, phase, n) {
    n = n || 3; const H = alto(), A = H + 6;
    return guarda('p' + d + phase + n, () => {
      const spr = rampaBase(d, ALTO + H, ALTO + H, phase, n, A, true), c = S.mk(spr.c.width, spr.c.height), g = c.getContext('2d');
      // pilotes: dos por casilla, con su zapata y una cruz; van detrás del tablero
      const P = (a, s) => { const u = 0.5 + DV[d][0] * a - DV[d][1] * s, v = 0.5 + DV[d][1] * a + DV[d][0] * s; return [Math.round(32 + (u - v) * 32), Math.round((u + v) * 16 + A * K)]; };
      g.fillStyle = 'rgba(8,14,4,0.3)'; g.beginPath(); for (const [i, q] of [[-0.5, -0.2], [0.5, -0.2], [0.5, 0.36], [-0.5, 0.36]].map((q, i) => [i, P(q[0], q[1])])) i ? g.lineTo(q[0] + 4, q[1]) : g.moveTo(q[0] + 4, q[1]); g.fill();
      for (const s of [-0.22, 0.22]) {
        const [x, y] = P(0, s), yt = y - (ALTO + H - 1) * K;
        g.fillStyle = '#4a3522'; g.fillRect(x - 2, yt, 5, y - yt); g.fillStyle = '#7d5a38'; g.fillRect(x - 2, yt, 2, y - yt);
        g.fillStyle = '#8d877c'; g.fillRect(x - 4, y - 3, 9, 4); g.fillStyle = '#b3ada0'; g.fillRect(x - 4, y - 3, 9, 1);
      }
      g.drawImage(spr.c, 0, 0); spr.c = c;
      return listo(spr);
    });
  };

  // Las bocas donde una cinta toca un edificio (pk-67). Entrega: una tolva abierta arriba. Saca: una compuerta con arco y
  // una lengua que baja a la cinta. d: hacia dónde está el edificio desde la casilla. Del color del nivel de la pieza.
  S.beltBoca = function (d, entrada, n) {
    n = n || 3;
    return guarda('b' + d + (entrada ? 1 : 0) + n, () => {
      const A = 22, C = COL[n], spr = { c: S.mk(64, 32 + A * K), k: K, w: 32, h: 16 + A, ox: 16, oy: A }, ctx = spr.c.getContext('2d');
      const [dx, dy] = DV[d], LAT = [-dy, dx], cuerpo = n === 1 ? [126, 88, 52] : sc(C.riel, 0.62), canto = C.riel, NEGRO = [20, 14, 12];
      const Q = (u, v, h) => [32 + (u - v) * 32, (u + v) * 16 + (A - h) * K], P = (a, s, h) => Q(0.5 + dx * a + LAT[0] * s, 0.5 + dy * a + LAT[1] * s, h);
      const poly = (pts, col, f) => { ctx.fillStyle = S.rgb(sc(col, f || 1).map(x => Math.min(255, x))); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); };
      const caja = (a0, a1, s, h0, h1, col) => {
        const us = [dx * a0 - LAT[0] * s, dx * a0 + LAT[0] * s, dx * a1 - LAT[0] * s, dx * a1 + LAT[0] * s], vs = [dy * a0 - LAT[1] * s, dy * a0 + LAT[1] * s, dy * a1 - LAT[1] * s, dy * a1 + LAT[1] * s];
        const u0 = 0.5 + Math.min(...us), u1 = 0.5 + Math.max(...us), v0 = 0.5 + Math.min(...vs), v1 = 0.5 + Math.max(...vs);
        poly([Q(u1, v0, h0), Q(u1, v1, h0), Q(u1, v1, h1), Q(u1, v0, h1)], col, 0.66);
        poly([Q(u0, v1, h0), Q(u1, v1, h0), Q(u1, v1, h1), Q(u0, v1, h1)], col, 0.88);
        poly([Q(u0, v0, h1), Q(u1, v0, h1), Q(u1, v1, h1), Q(u0, v1, h1)], col, 1.1);
      };
      const cara = (a, s0, s1, h0, h1, col, f) => poly([P(a, s0, h0), P(a, s1, h0), P(a, s1, h1), P(a, s0, h1)], col, f);
      const deFrente = d >= 2, sh = d === 2 ? 0.66 : 0.88; // la cara que mira a la cinta se ve solo si el edificio queda atrás
      const luz = (a, h, col) => { const l = P(a, 0, h); ctx.fillStyle = col; ctx.fillRect(Math.round(l[0]) - 2, Math.round(l[1]) - 1, 4, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(l[0]) - 1, Math.round(l[1]) - 1, 1, 1); };
      if (entrada) {
        caja(0.24, 0.5, 0.31, 0, 12, cuerpo);
        if (deFrente) { cara(0.24, -0.21, 0.21, 2.6, 10, NEGRO); for (let i = 0; i < 5; i++) cara(0.24, -0.2 + i * 0.082, -0.135 + i * 0.082, 6.5, 10, [98, 88, 90], sh); cara(0.24, -0.31, 0.31, 0, 1, cuerpo, 0.4); }
        caja(0.19, 0.5, 0.38, 12, 15.5, canto);
        poly([P(0.25, -0.29, 15.5), P(0.46, -0.29, 15.5), P(0.46, 0.29, 15.5), P(0.25, 0.29, 15.5)], NEGRO);
        poly([P(0.25, -0.29, 15.5), P(0.46, -0.29, 15.5), P(0.46, -0.2, 14), P(0.25, -0.2, 14)], cuerpo, 0.55);
        if (deFrente) luz(0.19, 13.7, '#6dff7e'); else luz(0.36, 16.5, '#6dff7e'); // verde: entra
      } else {
        caja(0.3, 0.5, 0.31, 0, 15, cuerpo);
        if (deFrente) {
          cara(0.3, -0.22, 0.22, 2.6, 9.5, NEGRO); cara(0.3, -0.16, 0.16, 9.5, 11.5, NEGRO); cara(0.3, -0.25, 0.25, 12.4, 13.4, canto, sh);
          poly([P(0.3, -0.19, 7), P(0.3, 0.19, 7), P(0.08, 0.19, 3.4), P(0.08, -0.19, 3.4)], canto, 0.95);
          for (const t of [0.3, 0.6, 0.9]) poly([P(0.3 - 0.22 * t, -0.17, 7 - 3.6 * t), P(0.3 - 0.22 * t, 0.17, 7 - 3.6 * t), P(0.28 - 0.22 * t, 0.17, 6.7 - 3.6 * t), P(0.28 - 0.22 * t, -0.17, 6.7 - 3.6 * t)], canto, 0.55);
        }
        caja(0.27, 0.5, 0.36, 15, 17.5, canto);
        luz(deFrente ? 0.27 : 0.38, deFrente ? 16.4 : 18.4, '#ffc040'); // ámbar: sale
      }
      const im = ctx.getImageData(0, 0, spr.c.width, spr.c.height); // borde nítido, como el resto
      for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 110 ? 255 : 0;
      ctx.putImageData(im, 0, 0);
      return listo(spr);
    });
  };

  // ---------- Los paquetes ----------
  // Cada recurso con su forma: troncos amarrados, cesto de manzanas, piedras, lingotes, libros, engranaje… 11 × 11
  // píxeles del mundo, al doble. Lo que no tiene dibujo propio (los recursos del mar) va en un cajón con su color.
  const IW = 26, IH = 26, ITEM = {};
  function tinta() { // mini pintor isométrico: x hacia la derecha-abajo, y hacia la izquierda-abajo, z arriba (en píxeles)
    const c = S.mk(IW, IH), g = c.getContext('2d'), cx = IW / 2, cy = IH - 7;
    const P = (x, y, z) => [cx + (x - y), cy + (x + y) / 2 - z];
    const poly = (pts, col) => { g.fillStyle = S.rgb(col.map(v => Math.min(255, v))); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
    const box = (x, y, w, h, z0, z1, col, tapa) => {
      poly([P(x, y + h, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x, y + h, z1)], sc(col, 0.86));
      poly([P(x + w, y, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x + w, y, z1)], sc(col, 0.62));
      poly([P(x, y, z1), P(x + w, y, z1), P(x + w, y + h, z1), P(x, y + h, z1)], sc(tapa || col, 1.1));
    };
    const bola = (x, y, z, r, col) => { const q = P(x, y, z); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) { g.fillStyle = S.rgb(sc(col, 1.12 - ((i + j) / (2 * r || 1)) * 0.34).map(v => Math.min(255, v))); g.fillRect(Math.round(q[0] + i), Math.round(q[1] + j), 1, 1); } };
    const px = (x, y, z, col, w, h) => { const q = P(x, y, z); g.fillStyle = col; g.fillRect(Math.round(q[0]), Math.round(q[1]), w || 1, h || 1); };
    return { c, g, P, poly, box, bola, px };
  }
  const DIB = {
    wood(t) {
      const tronco = (y, z) => { t.box(-6, y - 2, 12, 4, z, z + 4, [122, 82, 48], [146, 100, 60]); const q = t.P(6, y, z + 2); t.g.fillStyle = '#dcb47c'; t.g.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 3, 4); t.g.fillStyle = '#9a6c3e'; t.g.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 2); };
      tronco(-2.6, 0); tronco(2.4, 0); tronco(0, 4);
      for (const x of [-3, 2]) t.poly([t.P(x, -2, 8.4), t.P(x + 1.4, -2, 8.4), t.P(x + 1.4, 4.6, 3.5), t.P(x, 4.6, 3.5)], [232, 210, 160]);
    },
    food(t) {
      t.box(-5, -5, 10, 10, 0, 5, [168, 118, 64], [96, 62, 34]);
      t.poly([t.P(-5, 5, 2), t.P(5, 5, 2), t.P(5, 5, 3), t.P(-5, 5, 3)], [110, 72, 38]);
      for (const [x, y, z, k] of [[-3, -3, 5, 0], [2.5, -3, 5, 1], [-3, 2.5, 5, 1], [2.5, 2.5, 5, 0], [0, 0, 8, 0]]) { t.bola(x, y, z, 2, k ? [236, 176, 60] : [212, 54, 48]); t.px(x, y, z + 2.6, '#5a8a34'); }
    },
    stone(t) { for (const [x, y, z, r, f] of [[-3.5, -1, 2, 3, 0.9], [3.5, -1, 2, 3, 0.8], [0, 4, 2, 3, 1], [0, 0, 5.5, 3, 1.06]]) t.bola(x, y, z, r, sc([164, 160, 150], f)); },
    gold(t) { for (const [x, y, z, r] of [[-3.6, -1, 1.6, 3], [3.6, -1, 1.6, 2], [0, 4, 1.6, 3], [0.6, 0, 4.6, 3]]) t.bola(x, y, z, r, [240, 190, 58]); for (const [x, y, z] of [[-4, 0, 3], [1, 0, 7], [0, 4, 4]]) t.px(x, y, z, '#fffbd8', 1, 1); },
    ore(t) { for (const [x, y, z, r, c] of [[-3.5, -1, 2, 3, [118, 108, 104]], [3.5, -1, 2, 3, [176, 92, 58]], [0, 4, 2, 3, [190, 100, 62]], [0, 0, 5.5, 3, [132, 118, 112]]]) t.bola(x, y, z, r, c); for (const [x, y, z] of [[-4, 0, 2], [0, 0, 6], [1, 4, 1]]) t.px(x, y, z, '#f0a070', 2, 1); },
    marble(t) { t.box(-5, -5, 10, 10, 0, 8, [230, 228, 220]); for (const [a, b] of [[[-5, 5, 6], [0, 5, 2]], [[1, 5, 8], [4, 5, 4]], [[5, 3, 7], [5, -2, 2]], [[-3, -4, 8], [3, 1, 8]]]) { const p = t.P(...a), q = t.P(...b); t.g.strokeStyle = '#a9a7a6'; t.g.lineWidth = 1; t.g.beginPath(); t.g.moveTo(p[0], p[1]); t.g.lineTo(q[0], q[1]); t.g.stroke(); } },
    gems(t) {
      const cr = (x, y, a, h) => { const q = t.P(x, y, 0); t.poly([[q[0], q[1] - h], [q[0] + a, q[1] - h * 0.55], [q[0], q[1] + 1], [q[0] - a, q[1] - h * 0.55]], [84, 184, 240]); t.poly([[q[0], q[1] - h], [q[0] + a, q[1] - h * 0.55], [q[0], q[1] + 1]], [40, 118, 200]); t.poly([[q[0], q[1] - h], [q[0], q[1] - h * 0.45], [q[0] - a, q[1] - h * 0.55]], [206, 244, 255]); };
      cr(-4, -2, 3, 9); cr(4, -2, 3, 10); cr(0, 2, 4, 14);
    },
    planks(t) { for (let i = 0; i < 3; i++) { t.box(-6, -4 + (i % 2) * 0.6, 12, 8, i * 3, i * 3 + 2.4, i % 2 ? [198, 154, 98] : [220, 178, 118]); } for (const y of [-1.4, 1.4]) t.poly([t.P(-6, y, 8.5), t.P(6, y, 8.5), t.P(6, y + 0.8, 8.5), t.P(-6, y + 0.8, 8.5)], [158, 116, 68]); },
    blocks(t) { t.box(-6, -5, 6, 10, 0, 5, [186, 182, 170]); t.box(0.6, -5, 5.6, 10, 0, 5, [204, 200, 188]); t.box(-3, -4, 6.6, 8, 5, 10, [214, 210, 198]); },
    ingots(t) { const l = (x, y, z) => { t.box(x, y, 4, 10, z, z + 3, [182, 188, 202], [226, 232, 244]); }; l(-6, -5, 0); l(-1.4, -5, 0); l(3, -5, 0); l(-3.6, -4.5, 3.4); l(1, -4.5, 3.4); },
    tools(t) {
      t.box(-5, -5, 10, 10, 0, 4, [150, 104, 58], [84, 54, 30]);
      const a = t.P(-3, 2, 4), b = t.P(1, -2, 12); t.g.strokeStyle = '#8a5a30'; t.g.lineWidth = 2; t.g.beginPath(); t.g.moveTo(a[0], a[1]); t.g.lineTo(b[0], b[1]); t.g.stroke();
      t.g.fillStyle = '#c8ccd8'; t.g.fillRect(Math.round(b[0]) - 4, Math.round(b[1]) - 2, 8, 4); t.g.fillStyle = '#8a90a0'; t.g.fillRect(Math.round(b[0]) - 4, Math.round(b[1]) + 1, 8, 1);
      const c = t.P(3, 1, 4), d = t.P(3, -1, 10); t.g.strokeStyle = '#b8bcc8'; t.g.beginPath(); t.g.moveTo(c[0], c[1]); t.g.lineTo(d[0], d[1]); t.g.stroke();
    },
    books(t) { [[178, 52, 46], [52, 92, 168], [56, 136, 82]].forEach((c, i) => { const s = i === 1 ? 0.8 : 0; t.box(-5 + s, -4, 10, 8, i * 3.4, i * 3.4 + 3, [238, 228, 200], c); t.poly([t.P(-5 + s, 4, i * 3.4), t.P(-3.6 + s, 4, i * 3.4), t.P(-3.6 + s, 4, i * 3.4 + 3), t.P(-5 + s, 4, i * 3.4 + 3)], c); t.poly([t.P(-5 + s, 4, i * 3.4 + 2.3), t.P(5 + s, 4, i * 3.4 + 2.3), t.P(5 + s, 4, i * 3.4 + 3), t.P(-5 + s, 4, i * 3.4 + 3)], c); }); const q = t.P(0, 0, 9.8); t.g.fillStyle = '#f4d870'; t.g.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 3, 2); },
    steel(t) { for (const [y, z] of [[-5, 0], [0.6, 0], [-2.2, 4]]) { t.box(-7, y, 14, 4.4, z, z + 1.2, [120, 152, 182]); t.box(-7, y + 1.4, 14, 1.6, z + 1.2, z + 2.6, [92, 120, 150]); t.box(-7, y, 14, 4.4, z + 2.6, z + 3.8, [150, 186, 216]); } },
    machinery(t) {
      t.box(-5, -5, 10, 10, 0, 3, [120, 84, 48], [150, 106, 62]);
      const q = t.P(0, 0, 9), g = t.g;
      for (let a = 0; a < 8; a++) { const r = (a / 8) * Math.PI * 2 + 0.2; g.fillStyle = '#a8662a'; g.fillRect(Math.round(q[0] + Math.cos(r) * 6.4 - 1), Math.round(q[1] + Math.sin(r) * 6.4 - 1), 3, 3); }
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const r = Math.hypot(i, j); if (r > 5.6) continue; g.fillStyle = r < 1.8 ? '#3a2414' : r > 4.6 ? '#c07c34' : i + j < -2 ? '#f6c070' : '#de9a48'; g.fillRect(Math.round(q[0]) + i, Math.round(q[1]) + j, 1, 1); }
    },
  };
  S.cintaItem = function (r) {
    if (ITEM[r]) return ITEM[r];
    const t = tinta(), col = S.CARRY[r] || [200, 200, 200];
    if (DIB[r]) DIB[r](t);
    else { t.box(-5, -5, 10, 10, 0, 8, [156, 112, 66], [120, 82, 46]); t.box(-3.6, -3.6, 7.2, 7.2, 8, 9.6, col); t.poly([t.P(-5, 5, 3), t.P(5, 5, 3), t.P(5, 5, 5), t.P(-5, 5, 5)], [104, 70, 38]); t.poly([t.P(5, -5, 3), t.P(5, 5, 3), t.P(5, 5, 5), t.P(5, -5, 5)], [78, 52, 28]); }
    // borde nítido, contorno oscuro de un píxel y su sombra sobre la banda
    const im = t.g.getImageData(0, 0, IW, IH), d = im.data, A = (x, y) => x >= 0 && y >= 0 && x < IW && y < IH && lleno[y * IW + x], lleno = new Uint8Array(IW * IH);
    for (let i = 0; i < lleno.length; i++) lleno[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
      const i = (y * IW + x) * 4;
      if (A(x, y)) { d[i + 3] = 255; continue; }
      const o = A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1);
      d[i] = 30; d[i + 1] = 20; d[i + 2] = 16; d[i + 3] = o ? 235 : 0;
    }
    t.g.putImageData(im, 0, 0);
    t.g.globalCompositeOperation = 'destination-over'; t.g.fillStyle = 'rgba(6,6,10,0.4)'; t.g.beginPath(); t.g.ellipse(IW / 2 + 2, IH - 7, 10, 5, 0, 0, Math.PI * 2); t.g.fill();
    return (ITEM[r] = { c: t.c, k: K, w: IW / K, h: IH / K, ax: IW / (2 * K), ay: (IH - 7) / K });
  };
})();
