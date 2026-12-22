/* PRO TILES — los escenarios de los cinco niveles nuevos (versión 4).
   Cada uno trae su paleta (`tema`, las mismas claves que TEMAS en juego.js),
   el dibujo del fondo (`pinta`) y el de sus fichas (`ficha`). Solo es
   pintura: nada de esto decide la partida ni entra en la prueba.

   pinta(x, W, H, s): s.t segundos de canción (corre más rápido cuando la
   pantalla acelera), s.pulso 1→0 en cada negra, s.fase 0→1 dentro de la
   negra, s.energia 0→1 (intro → estribillo), s.nivel 0–7 (estrellas).
   Con «reducir movimiento» juego.js deja t y pulso quietos.
   Lo que no cambia se pinta una vez en un lienzo aparte (`capa`). */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const mezcla = (a, b, k) => a + (b - a) * k;
  const tope = (v, a, b) => Math.max(a, Math.min(b, v));
  // Azar fijo por índice: las estrellas y ventanas no cambian de lugar.
  const azar = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const tinte = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mezcla(v, y[i], k))).join(',')})`; };
  function caja(x, a, b, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  // Una capa por escenario y nombre; se rehace si cambia el tamaño.
  const capas = new Map();
  function capa(id, W, H, dibuja, escala) {
    const e = escala || Math.min(2, root.devicePixelRatio || 1), k = id + '|' + Math.round(W) + 'x' + Math.round(H);
    let c = capas.get(k);
    if (!c) {
      if (capas.size > 40) capas.clear();
      c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * e)); c.height = Math.max(1, Math.round(H * e));
      const y = c.getContext('2d'); y.scale(e, e); dibuja(y, W, H); capas.set(k, c);
    }
    return c;
  }
  function cielo(x, W, H, tonos) {
    const g = x.createLinearGradient(0, 0, 0, H);
    tonos.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function halo(x, cx, cy, r, color, a) {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = a; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.globalAlpha = 1;
  }
  function estrellas(x, W, H, n, sem, color) {
    x.fillStyle = color;
    for (let i = 0; i < n; i++) { x.globalAlpha = .25 + azar(i + sem) * .7; const r = .5 + azar(i * 3 + sem) * 1.1; x.fillRect(azar(i * 7 + sem) * W, azar(i * 11 + sem) * H, r, r); }
    x.globalAlpha = 1;
  }
  // La ficha de casi todos: cuerpo con degradado, brillo arriba y borde claro.
  function cuerpo(x, a, b, w, h, r, arriba, abajo, borde) {
    const g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, arriba); g.addColorStop(1, abajo);
    caja(x, a, b, w, h, r); x.fillStyle = g; x.fill();
    if (borde) { x.strokeStyle = borde; x.lineWidth = 1.5; x.stroke(); }
    if (h > 14) { x.fillStyle = 'rgba(255,255,255,.35)'; caja(x, a + 5, b + 4, w - 10, 3, 1.5); x.fill(); }
  }

  /* ---------- Marea: una noche de luna sobre el mar ---------- */
  const marea = {
    tema: { bg: '#04121F', paper: '#071D2E', card: '#0D2A3F', ink: '#E9FBFF', ink2: '#BFE3EA', mut: '#7FB0BD', line: '#17405A', bar: 'rgba(190,240,255,.16)', lane: 'rgba(190,240,255,.13)', ghost: 'rgba(120,255,226,.10)',
      coral: '#FF9E6B', coral2: '#FFD0A8', red: '#FF4D6D', ficha: '#6FF2DC', sobre: '#04222B', velo: 'rgba(4,18,31,.78)', tecla: '#8FC6D0', acTxt: '#2B1206' },
    chispa: ['#8CFFE9', '#6FD6FF', '#FFE9B8', '#8CFFE9'],
    pinta(x, W, H, s) {
      const alba = tope(s.nivel / 5, 0, 1), mar = H * .5;
      cielo(x, W, H, [[0, tinte('#050B22', '#2B1D55', alba)], [.3, tinte('#0B2A4A', '#A24A74', alba)], [.5, tinte('#155A72', '#F39A6D', alba)], [1, '#031019']]);
      x.drawImage(capa('marea-e', W, mar, (y, w, h) => estrellas(y, w, h * .8, 70, 5, '#DFF6FF')), 0, 0, W, mar);
      const lx = W * .5, ly = H * .235, lr = W * .15 * (1 + s.pulso * .035 * s.energia);
      halo(x, lx, ly, lr * 3.4, '#FFE6BE', .24 + s.pulso * .2 * s.energia);
      const g = x.createRadialGradient(lx - lr * .3, ly - lr * .3, lr * .1, lx, ly, lr);
      g.addColorStop(0, '#FFFDF2'); g.addColorStop(1, '#FFD9A0'); x.fillStyle = g; x.beginPath(); x.arc(lx, ly, lr, 0, TAU); x.fill();
      x.fillStyle = 'rgba(214,160,104,.22)';
      for (const [a, b, r] of [[-.35, .1, .2], [.25, -.3, .14], [.3, .38, .24], [-.1, -.55, .1]]) { x.beginPath(); x.arc(lx + a * lr, ly + b * lr, r * lr, 0, TAU); x.fill(); }
      // Olas en cinco capas; las de adelante, más hondas y más rápidas.
      for (let i = 0; i < 5; i++) {
        const y0 = mar + i * H * .085, al = (4 + i * 4.5) * (.7 + s.energia * .7), v = s.t * (.35 + i * .22) * (i % 2 ? -1 : 1), paso = Math.max(6, W / 40);
        x.beginPath(); x.moveTo(0, H);
        const cresta = [];
        for (let q = 0; q <= W + paso; q += paso) {
          const y = y0 + Math.sin(q / W * TAU * (1.4 + i * .25) + v * 2 + i) * al + Math.sin(q / W * TAU * 3.1 - v * 1.6) * al * .35;
          cresta.push([q, y]); x.lineTo(q, y);
        }
        x.lineTo(W, H); x.closePath();
        x.fillStyle = tinte(['#14657D', '#0F4F68', '#0A3C54', '#072C41', '#051F31'][i], ['#A5556F', '#74406A', '#48305C', '#24243F', '#101A2E'][i], alba * .75); x.fill();
        x.strokeStyle = `rgba(150,255,235,${(.2 + s.pulso * .5 * s.energia) * (1 - i * .13)})`; x.lineWidth = 1.6; x.beginPath();
        cresta.forEach(([q, y], k) => k ? x.lineTo(q, y) : x.moveTo(q, y)); x.stroke();
      }
      // El reflejo de la luna y el plancton que brilla.
      for (let i = 0; i < 13; i++) {
        const y = mar + 8 + i * H * .034, w = W * (.05 + i * .012) * (1 + .4 * Math.sin(s.t * 2.2 + i * 1.7));
        x.fillStyle = `rgba(255,232,190,${.34 - i * .022})`; x.fillRect(lx - w + Math.sin(s.t * 1.3 + i) * 5, y, w * 2, 2);
      }
      for (let i = 0; i < 34; i++) {
        const u = (azar(i + 40) + s.t * (.018 + azar(i) * .03)) % 1, y = H - u * H * .52, a = Math.sin(u * Math.PI) * (.35 + s.energia * .5);
        x.fillStyle = `rgba(140,255,233,${a})`; const r = .9 + azar(i * 5) * 1.7 + s.pulso * s.energia;
        x.beginPath(); x.arc(azar(i * 9 + 2) * W + Math.sin(s.t + i) * 9, y, r, 0, TAU); x.fill();
      }
    },
    ficha(x, a, b, w, h, r) { cuerpo(x, a, b, w, h, r + 3, '#B4FFF0', '#35CDBB', 'rgba(235,255,252,.75)'); },
  };

  /* ---------- Altiplano: volcanes al atardecer y un salar que los refleja ---------- */
  const cumbre = (x, W, base, alto, n, sem) => {
    x.beginPath(); x.moveTo(0, base);
    const p = [];
    for (let i = 0; i <= n; i++) p.push([i / n * W, base - alto * (i % 2 ? .62 + azar(i + sem) * .38 : .1 + azar(i + sem) * .25)]);
    p.forEach(([a, b]) => x.lineTo(a, b)); x.lineTo(W, base); x.closePath(); return p;
  };
  const LANA = [['#FF5D8F', '#C2255C'], ['#FFB347', '#E8590C'], ['#FFE066', '#F0A202'], ['#4FE0CF', '#0C9C8D']];
  const altiplano = {
    tema: { bg: '#1D1030', paper: '#2A1642', card: '#3A2156', ink: '#FFF4E4', ink2: '#F1D9C6', mut: '#C4A0B8', line: '#553171', bar: 'rgba(255,240,220,.18)', lane: 'rgba(255,240,220,.15)', ghost: 'rgba(255,236,210,.10)',
      coral: '#FFFFFF', coral2: '#FFE8C7', red: '#FF3B4E', ficha: '#FFD166', sobre: '#2A1020', velo: 'rgba(29,16,48,.78)', tecla: '#E3C3C9', acTxt: '#4A1740' },
    chispa: LANA.map(c => c[0]),
    pinta(x, W, H, s) {
      const noche = tope(s.nivel / 5, 0, 1), suelo = H * .56;
      cielo(x, W, H, [[0, tinte('#3B1E63', '#080A24', noche)], [.26, tinte('#A8336F', '#2A1A5E', noche)], [.46, tinte('#FF8A4C', '#8E3A8B', noche)], [.56, tinte('#FFD27A', '#E8788A', noche)], [1, '#170B28']]);
      if (noche > 0) { x.globalAlpha = noche; x.drawImage(capa('alti-e', W, suelo, (y, w, h) => estrellas(y, w, h * .8, 130, 71, '#FFF3E0')), 0, 0, W, suelo); x.globalAlpha = 1; }
      const sx = W * .5, sy = H * .36, sr = W * .17;
      x.save(); x.translate(sx, sy); x.rotate(s.t * .06);        // el Inti: rayos rectos y ondulados que laten
      for (let i = 0; i < 16; i++) {
        x.rotate(TAU / 16); const l = sr * (1.32 + (i % 2 ? .12 : .34) * (.6 + s.energia * .5) + s.pulso * .16 * s.energia);
        x.fillStyle = i % 2 ? 'rgba(255,214,120,.45)' : 'rgba(255,240,190,.6)';
        x.beginPath(); x.moveTo(sr * 1.12, -sr * .07); x.lineTo(l, 0); x.lineTo(sr * 1.12, sr * .07); x.fill();
      }
      x.restore();
      halo(x, sx, sy, sr * 3, '#FFD58A', .4 + s.pulso * .2 * s.energia);
      const g = x.createLinearGradient(0, sy - sr, 0, sy + sr); g.addColorStop(0, '#FFF6D5'); g.addColorStop(1, '#FFB547');
      x.fillStyle = g; x.beginPath(); x.arc(sx, sy, sr, 0, TAU); x.fill();
      const montes = capa('alti-m', W, suelo, (y, w, h) => {
        let p = cumbre(y, w, h, h * .4, 6, 3); y.fillStyle = '#6B2F6E'; y.fill();
        y.fillStyle = 'rgba(255,240,235,.85)';
        p.forEach(([a, b], i) => { if (i % 2) { const k = h * .055; y.beginPath(); y.moveTo(a, b); y.lineTo(a - k * 1.15, b + k * 1.1); y.lineTo(a - k * .4, b + k * .75); y.lineTo(a + k * .1, b + k * 1.25); y.lineTo(a + k * .55, b + k * .8); y.lineTo(a + k * 1.15, b + k * 1.1); y.fill(); } });
        cumbre(y, w, h, h * .24, 9, 17); y.fillStyle = '#43205A'; y.fill();
        cumbre(y, w, h, h * .1, 13, 29); y.fillStyle = '#2C1546'; y.fill();
      });
      x.drawImage(montes, 0, 0, W, suelo);
      x.save(); x.translate(0, suelo * 2); x.scale(1, -1); x.globalAlpha = .34; x.drawImage(montes, 0, 0, W, suelo); x.restore();
      x.globalAlpha = 1;
      const r = x.createLinearGradient(0, suelo, 0, H); r.addColorStop(0, tinte('#FFC98A', '#C9648C', noche)); r.addColorStop(.12, 'rgba(190,80,130,.35)'); r.addColorStop(1, 'rgba(20,9,36,.9)');
      x.globalAlpha = .75; x.fillStyle = r; x.fillRect(0, suelo, W, H - suelo); x.globalAlpha = 1;
      // El salar: hexágonos de sal en fuga que brillan con el bombo.
      x.strokeStyle = `rgba(255,236,214,${.14 + s.pulso * .22 * s.energia})`; x.lineWidth = 1;
      for (let f = 1; f < 9; f++) { const y = suelo + (H - suelo) * Math.pow(f / 8, 1.9); x.beginPath(); for (let q = 0; q <= 12; q++) { const a = W / 2 + (q - 6) * W * .05 * (1 + f * .9), z = y + (q % 2 ? 1 : -1) * f * 1.1; q ? x.lineTo(a, z) : x.moveTo(a, z); } x.stroke(); }
      // Cóndores.
      for (let i = 0; i < 3; i++) {
        const u = ((s.t * (.022 + i * .007) + i * .37) % 1.3) - .15, cx = i % 2 ? W * (1 - u) : W * u, cy = H * (.13 + i * .075) + Math.sin(s.t * .9 + i * 2) * 8, k = W * (.05 - i * .009), al = Math.sin(s.t * 2.1 + i * 2) * .35;
        x.strokeStyle = 'rgba(24,8,34,.85)'; x.lineWidth = 2.6 - i * .4; x.lineCap = 'round';
        x.beginPath(); x.moveTo(cx - k, cy - k * al); x.quadraticCurveTo(cx - k * .45, cy - k * .42, cx, cy); x.quadraticCurveTo(cx + k * .45, cy - k * .42, cx + k, cy - k * al); x.stroke(); x.lineCap = 'butt';
      }
      // Un velo para que las fichas se lean sobre el cielo encendido.
      x.fillStyle = 'rgba(28,10,44,.3)'; x.fillRect(0, 0, W, H);
    },
    // Un aguayo: cada carril con su lana y las franjas del tejido.
    ficha(x, a, b, w, h, r, l) {
      cuerpo(x, a, b, w, h, r, LANA[l][0], LANA[l][1], 'rgba(255,250,240,.7)');
      if (h < 40) return;
      const y = b + h * .5 - 9; x.save(); caja(x, a, b, w, h, r); x.clip();
      x.fillStyle = 'rgba(42,16,32,.34)'; x.fillRect(a, y - 24, w, 5); x.fillRect(a, y + 37, w, 5);
      x.fillStyle = 'rgba(255,255,255,.5)';
      const p = w / 6; for (let i = -1; i < 7; i++) for (const z of [y - 14, y + 27]) { x.beginPath(); x.moveTo(a + i * p, z + 5); x.lineTo(a + (i + .5) * p, z); x.lineTo(a + (i + 1) * p, z + 5); x.lineTo(a + (i + .5) * p, z + 10); x.fill(); }
      x.restore();
    },
  };

  /* ---------- Derrape: la autopista de noche ---------- */
  const derrape = {
    tema: { bg: '#0A0410', paper: '#12071C', card: '#1F0D2E', ink: '#FFF0F6', ink2: '#EBC6DA', mut: '#B07FA0', line: '#3C1A4F', bar: 'rgba(255,190,225,.17)', lane: 'rgba(255,190,225,.15)', ghost: 'rgba(255,60,120,.12)',
      coral: '#FFE04A', coral2: '#FFF3A8', red: '#FF2E43', ficha: '#FF2E6E', sobre: '#FFFFFF', velo: 'rgba(10,4,16,.8)', tecla: '#D79ABD', acTxt: '#2A1200' },
    chispa: ['#FFE04A', '#FF6A3D', '#FF2E6E', '#FFE04A'],
    pinta(x, W, H, s) {
      const hor = H * .4, balanceo = Math.sin(s.t * .55) * (.015 + s.energia * .035), fuga = W * (.5 + Math.sin(s.t * .55) * .16);
      cielo(x, W, H, [[0, '#07030F'], [.22, '#240A3D'], [.4, tinte('#8C1457', '#D9331F', tope(s.nivel / 5, 0, 1))], [.41, '#0C0512'], [1, '#07030C']]);
      x.save(); x.translate(W / 2, hor); x.rotate(balanceo); x.translate(-W / 2, -hor);
      halo(x, fuga, hor - H * .1, W * .55, '#FF3B7A', .32 + s.pulso * .28 * s.energia);
      const lr = W * .2; x.fillStyle = '#FF5C5C'; x.beginPath(); x.arc(fuga, hor - H * .1, lr, 0, TAU); x.fill();
      x.fillStyle = '#54103F'; for (let i = 0; i < 6; i++) x.fillRect(fuga - lr, hor - H * .1 + lr * (.05 + i * .17), lr * 2, 2 + i * 1.4);
      const ciudad = capa('drift-c', W * 1.6, H * .2, (y, w, h) => {
        for (let c = 0; c < 2; c++) for (let i = 0; i < 22; i++) {
          const bw = w / 20 * (.7 + azar(i + c * 50) * .6), bh = h * ((c ? .22 : .4) + azar(i * 3 + c * 50) * (c ? .35 : .58)), bx = i / 21 * w - bw / 2;
          y.fillStyle = c ? '#150820' : '#22103A'; y.fillRect(bx, h - bh, bw, bh);
          for (let a = 0; a < bw / 7 - 1; a++) for (let b = 1; b < bh / 9; b++) if (azar(i * 97 + a * 13 + b * 7 + c) > .62) { y.fillStyle = ['#FFD36B', '#FF6FA5', '#6FE3FF'][Math.floor(azar(a + b * 5 + i) * 3)]; y.globalAlpha = c ? .75 : .4; y.fillRect(bx + 3 + a * 7, h - bh + b * 9 - 4, 3, 4); y.globalAlpha = 1; }
        }
      });
      x.drawImage(ciudad, -W * .3 + (fuga - W / 2) * .5, hor - H * .2 + 1, W * 1.6, H * .2);
      // La calzada: bandas en fuga que avanzan con la canción.
      x.fillStyle = '#0D0614'; x.fillRect(-W * .2, hor, W * 1.4, H);
      const fondo = H * 1.08 - hor, X = (u, z) => mezcla(fuga, W * .5 + u * W, z), v = s.t * 2.1;
      for (let i = 0; i < 16; i++) {
        const q = ((i + v) % 16) / 16, z = q * q * q, z2 = Math.pow(Math.min(1, q + .026), 3), y = hor + fondo * z, y2 = hor + fondo * z2, a = Math.min(1, q * 1.8);
        for (const [u, w, c] of [[-.98, .1, i % 2 ? '#FF2E43' : '#FFFFFF'], [.98, .1, i % 2 ? '#FF2E43' : '#FFFFFF'], [-.33, .022, '#FFE9A8'], [.33, .022, '#FFE9A8']]) {
          if (Math.abs(u) < .5 && i % 2) continue;
          x.globalAlpha = a * (Math.abs(u) < .5 ? .55 : .8); x.fillStyle = c; x.beginPath(); x.moveTo(X(u - w, z), y); x.lineTo(X(u + w, z), y); x.lineTo(X(u + w, z2), y2); x.lineTo(X(u - w, z2), y2); x.fill();
        }
      }
      x.globalAlpha = 1;
      // Luces: las rojas se alejan, las blancas vienen.
      for (let i = 0; i < 16; i++) {
        const va = i % 2, q = (azar(i) + (va ? 1 : -1) * s.t * (.32 + azar(i + 9) * .3) * (.6 + s.energia * .7)) % 1, k = q < 0 ? q + 1 : q, z = k * k * k, z2 = Math.pow(Math.min(1, k + .05 + s.energia * .05), 3), u = (va ? .6 : -.6) + (azar(i * 4) - .5) * .4;
        x.strokeStyle = va ? `rgba(255,240,205,${k * .8})` : `rgba(255,45,70,${k * .9})`; x.lineWidth = 1 + z * 9; x.lineCap = 'round';
        x.beginPath(); x.moveTo(X(u, z), hor + fondo * z); x.lineTo(X(u, z2), hor + fondo * z2); x.stroke();
      }
      x.lineCap = 'butt'; x.restore();
      // Humo de los neumáticos en el estribillo.
      if (s.energia > .55) for (let i = 0; i < 9; i++) { const u = (azar(i + 60) + s.t * .22) % 1; halo(x, W * (.1 + azar(i + 3) * .8) + Math.sin(s.t + i) * 14, H - u * H * .3, W * (.12 + u * .22), '#E8B8D8', (1 - u) * .15 * (s.energia - .4)); }
      x.fillStyle = 'rgba(8,3,14,.2)'; x.fillRect(0, 0, W, H);
    },
    ficha(x, a, b, w, h, r) {
      const k = Math.min(12, h * .3);                            // esquinas cortadas, como una placa
      x.beginPath(); x.moveTo(a + k, b); x.lineTo(a + w, b); x.lineTo(a + w, b + h - k); x.lineTo(a + w - k, b + h); x.lineTo(a, b + h); x.lineTo(a, b + k); x.closePath();
      const g = x.createLinearGradient(a, b, a + w, b + h); g.addColorStop(0, '#FF6A3D'); g.addColorStop(.5, '#FF2E6E'); g.addColorStop(1, '#B5179E');
      x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,240,246,.85)'; x.lineWidth = 1.6; x.stroke();
      if (h > 30) { x.fillStyle = 'rgba(255,255,255,.16)'; for (const u of [.18, .36]) { x.beginPath(); x.moveTo(a + w * u, b + 2); x.lineTo(a + w * (u + .1), b + 2); x.lineTo(a + w * (u - .02), b + h - 2); x.lineTo(a + w * (u - .12), b + h - 2); x.fill(); } }
    },
  };

  /* ---------- Píxel: un arcade de 8 bits (lienzo chico, ampliado sin suavizar) ---------- */
  const BICHOS = [
    ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'],
    ['00011000', '00111100', '01111110', '11011011', '11111111', '00100100', '01011010', '10100101'],
    ['000011110000', '011111111110', '111111111111', '111001100111', '111111111111', '000110011000', '001101101100', '110000000011'],
  ];
  const BLOQUE = [['#FFD93D', '#FFF3A3', '#C79A00'], ['#FF5C7A', '#FFB3C0', '#B8203F'], ['#4DE07A', '#B4FFC9', '#149447'], ['#4DB8FF', '#BCE5FF', '#1770B8']];
  let chico = null;
  const pixel = {
    tema: { bg: '#0B0B2A', paper: '#11113A', card: '#1C1C52', ink: '#F4F4FF', ink2: '#CFCFF5', mut: '#9696CF', line: '#2E2E78', bar: 'rgba(200,205,255,.2)', lane: 'rgba(200,205,255,.16)', ghost: 'rgba(160,170,255,.12)',
      coral: '#FFFFFF', coral2: '#D8DBFF', red: '#FF2E4D', ficha: '#FFD93D', sobre: '#14143C', velo: 'rgba(11,11,42,.8)', tecla: '#B4B4E6', acTxt: '#1C1C52' },
    chispa: BLOQUE.map(c => c[0]), cuadrada: true,
    pinta(x, W, H, s) {
      const e = Math.max(2, Math.round(W / 110)), w = Math.ceil(W / e), h = Math.ceil(H / e);
      if (!chico) chico = document.createElement('canvas');
      if (chico.width !== w || chico.height !== h) { chico.width = w; chico.height = h; }
      const c = chico.getContext('2d'), R = (a, b, q, p, col) => { c.fillStyle = col; c.fillRect(Math.round(a), Math.round(b), q, p); };
      const mundo = Math.min(3, Math.floor(s.nivel / 2)), M = [['#0E0E3C', '#1B1B66', '#33289A', '#5B3FD0'], ['#07202E', '#0B3D52', '#0F6A75', '#18A48F'], ['#2A0A2E', '#561452', '#96246B', '#E0507A'], ['#1A0D05', '#4A1E0C', '#943A12', '#F08A24']][mundo];
      // Cielo en franjas, estrellas en tres velocidades.
      M.forEach((col, i) => R(0, h * [0, .3, .5, .64][i], w, h, col));
      for (let i = 0; i < 4; i++) for (let k = 0; k < w; k += 2) if (i < 3) R(k + (i % 2), h * [.3, .5, .64][i] - 1, 1, 1, M[i + 1]);
      for (let i = 0; i < 46; i++) { const v = 1 + i % 3; R(azar(i) * w, (azar(i * 3) * h * .7 + s.t * v * 5) % (h * .7), v > 2 ? 2 : 1, v > 2 ? 2 : 1, ['#7F7FD8', '#B9B9FF', '#FFFFFF'][v - 1]); }
      // Una fila de bichos que bailan en cada pulso.
      const baile = s.fase < .5 ? 0 : 1;
      for (let f = 0; f < 3; f++) for (let i = 0; i < 4; i++) {
        const b = BICHOS[f], cx = w * (i + .5) / 4 + Math.round(Math.sin(s.t * .8 + f) * w * .05) - b[0].length / 2, cy = h * (.1 + f * .12) + ((i + baile) % 2 ? 1 : 0) * (1 + s.energia);
        c.globalAlpha = .4 + s.energia * .45; c.fillStyle = BLOQUE[(i + f) % 4][0];
        b.forEach((fila, y) => { for (let q = 0; q < fila.length; q++) if (fila[q] === '1') { const alt = baile && y > 5 ? 1 : 0; c.fillRect(Math.round(cx) + (alt ? fila.length - 1 - q : q), Math.round(cy) + y, 1, 1); } });
      }
      c.globalAlpha = 1;
      // Ecualizador de ladrillos: la ciudad salta con la música.
      const cols = Math.ceil(w / 7);
      for (let i = 0; i < cols; i++) {
        const al = 3 + Math.round((2 + azar(i * 3) * 5 + (azar(i + Math.floor(s.t * 4)) * 5 + s.pulso * 5) * s.energia));
        for (let k = 0; k < al; k++) { const y = h - 9 - (k + 1) * 5; R(i * 7, y, 6, 4, k > al - 2 ? '#FFFFFF' : k > al * .6 ? M[3] : M[2]); }
      }
      // El suelo de monedas y ladrillo, que avanza.
      const d = Math.floor(s.t * 14) % 10; R(0, h - 9, w, 9, '#7A3B12');
      for (let i = -1; i < w / 10 + 1; i++) { R(i * 10 - d, h - 9, 9, 3, '#E58A3C'); R(i * 10 - d + 5, h - 5, 9, 3, '#B9601F'); }
      x.imageSmoothingEnabled = false; x.drawImage(chico, 0, 0, w * e, h * e); x.imageSmoothingEnabled = true;
      x.fillStyle = 'rgba(10,10,40,.32)'; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1.4);
    },
    ficha(x, a, b, w, h, r, l) {
      const c = BLOQUE[l], k = Math.min(6, h / 5);
      x.fillStyle = c[2]; x.fillRect(a, b, w, h); x.fillStyle = c[1]; x.fillRect(a, b, w, k); x.fillRect(a, b, k, h - k);
      x.fillStyle = c[0]; x.fillRect(a + k, b + k, w - k * 2, h - k * 2);
      if (h > 40) { x.fillStyle = c[1]; x.fillRect(a + k * 2, b + k * 2, k * 2, k); x.fillRect(a + k * 2, b + k * 2, k, k * 2); }
      x.strokeStyle = 'rgba(8,8,34,.8)'; x.lineWidth = 2; x.strokeRect(a, b, w, h);
    },
  };

  /* ---------- Vértigo: caída libre por un túnel de luz ---------- */
  const vertigo = {
    tema: { bg: '#0A0620', paper: '#120B33', card: '#1E1450', ink: '#F5F1FF', ink2: '#D3CBF5', mut: '#9C90CF', line: '#33257A', bar: 'rgba(215,205,255,.17)', lane: 'rgba(215,205,255,.14)', ghost: 'rgba(190,170,255,.11)',
      coral: '#38F5FF', coral2: '#C3FCFF', red: '#FF3366', ficha: '#EDE6FF', sobre: '#1E1450', velo: 'rgba(10,6,32,.8)', tecla: '#B9AEEB', acTxt: '#06243A' },
    chispa: ['#38F5FF', '#C9A8FF', '#FF9BE3', '#FFFFFF'],
    pinta(x, W, H, s) {
      const tono = 212 + s.nivel * 14 + Math.sin(s.t * .12) * 16, cx = W * (.5 + Math.sin(s.t * .31) * .1), cy = H * (.4 + Math.sin(s.t * .23) * .05), L = Math.hypot(W, H) * .72;
      x.fillStyle = `hsl(${tono},62%,8%)`; x.fillRect(0, 0, W, H);
      halo(x, cx, cy, L * .62, `hsl(${tono + 30},95%,70%)`, .5 + s.pulso * .3 * s.energia);
      // Anillos que vienen: polígonos que giran, más juntos hacia el fondo.
      const N = 15, v = s.t * (.75 + s.energia * .35);
      for (let i = 0; i < N; i++) {
        const q = ((i + v) % N) / N, r = L * Math.pow(q, 2.3) + 3, giro = s.t * .13 + q * 1.5, lados = 8;
        x.strokeStyle = `hsla(${tono + q * 90},95%,${76 - q * 22}%,${Math.min(1, q * 2.4) * (1 - q * .55) * (.5 + s.energia * .4)})`; x.lineWidth = .8 + q * q * 11 + s.pulso * s.energia * 2;
        x.beginPath(); for (let k = 0; k <= lados; k++) { const a = giro + k / lados * TAU; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.stroke();
      }
      // Rayas de velocidad y nubes que pasan.
      for (let i = 0; i < 46; i++) {
        const a = azar(i) * TAU + s.t * .05, q = (azar(i * 5) + s.t * (.34 + azar(i * 3) * .5)) % 1, r = L * q * q, r2 = L * Math.pow(Math.min(1.1, q + .035 + s.energia * .05), 2);
        x.strokeStyle = `hsla(${tono + 60 + azar(i) * 80},100%,86%,${q * .75})`; x.lineWidth = .7 + q * 2;
        x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); x.stroke();
      }
      for (let i = 0; i < 7; i++) { const q = (azar(i + 80) + s.t * .12) % 1, a = azar(i + 7) * TAU, r = L * q * q; halo(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, W * (.08 + q * .5), `hsl(${tono + 50},90%,82%)`, q * (1 - q) * .42); }
      x.fillStyle = 'rgba(10,5,32,.28)'; x.fillRect(0, 0, W, H);
    },
    ficha(x, a, b, w, h, r) { cuerpo(x, a, b, w, h, r + 5, '#FFFFFF', '#BDA6FF', 'rgba(56,245,255,.95)'); },
  };

  const E = { marea, altiplano, derrape, pixel, vertigo };
  root.ProTilesEscenas = E;
})(window);
