// El mapa se mueve (pk-100): viento en los árboles y arbustos, el árbol que cae al terminar de talarlo, el saltito de una
// obra que se termina o sube de nivel, olitas en el agua, sombras de nubes y bandadas de pájaros.
// Solo dibujo: nada de esto cambia números del juego ni se guarda. Todo se apaga con «menos movimiento»
// (PK.menosMov); las nubes y los pájaros, también con el clima apagado (flags.sinClima). Lo llama render.js.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U;
  const A = (PK.Ambiente = {});
  const TAU = Math.PI * 2, seg = () => performance.now() / 1000;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---------- Viento ----------
  // Cada dibujo tiene 8 cuadros por fuerza: sus filas se corren, más cuanto más arriba (el tronco y la sombra quedan
  // quietos). La ráfaga cruza el mapa como una ola: el cuadro y la fuerza salen de la posición del árbol.
  const FUERZA = [0.7, 1.5], VIENTO = new WeakMap();
  function cuadroViento(spr, k, f) {
    let v = VIENTO.get(spr);
    if (!v) VIENTO.set(spr, (v = [[], []]));
    if (v[k][f]) return v[k][f];
    const { width: w, height: h } = spr.c, c = lienzo(w, h), x = c.getContext('2d'), fase = (f / 8) * TAU;
    for (let y = 0; y < h; y++) {
      const alto = Math.max(0, (spr.ay - 5 - y) / Math.max(1, spr.ay - 5)); // 0 al pie, 1 en la punta
      const dx = Math.round((Math.sin(fase - alto * 1.6) + 0.35 * Math.sin(fase * 2 + y * 0.7)) * FUERZA[k] * Math.pow(alto, 1.2));
      x.drawImage(spr.c, 0, y, w, 1, dx, y, w, 1);
    }
    return (v[k][f] = c);
  }
  // Cuántos cuadros por segundo y qué fuerza le toca a un nodo; null: quieto
  A.viento = function (n, spr, z) {
    if (PK.menosMov || z < 0.9 || spr.k) return null;
    const t = seg(), raf = Math.sin(t * 0.55 - (n.x + n.y * 0.6) * 0.11) + 0.5 * Math.sin(t * 0.23 + n.y * 0.07);
    if (raf < -0.55) return null; // calma entre ráfagas
    return cuadroViento(spr, raf > 0.65 ? 1 : 0, Math.floor(t * (raf > 0.65 ? 7 : 4.5) - (n.x + n.y) * 0.55 + n.id * 0.13 + 8000) & 7);
  };

  // ---------- El árbol que cae ----------
  const caidas = [];
  const VIVOS = new WeakMap(); // nodo → su último dibujo en pie
  // Se llama con cada árbol a la vista: guarda el dibujo mientras está en pie y, cuando se agota, lo deja caer
  A.arbol = function (n, spr, px, py) {
    if (!n.dead) { VIVOS.set(n, spr); return; }
    const antes = VIVOS.get(n);
    if (!antes) return;
    VIVOS.delete(n);
    if (PK.menosMov || PK.Game.offline || caidas.length > 12) return;
    caidas.push({ spr: antes, x: px, y: py, d: n.x + n.y + 1, t0: seg(), lado: n.id % 2 ? 1 : -1, hoja: 0 });
  };
  const CAE = 0.75, FIN = 1.5;
  A.items = function (list) {
    const t = seg();
    for (let i = caidas.length - 1; i >= 0; i--) {
      const c = caidas[i], q = t - c.t0;
      if (q > FIN) { caidas.splice(i, 1); continue; }
      list.push({ d: c.d + 0.01, k: 'cae', o: c, spr: c.spr, x: Math.round(c.x - c.spr.ax), y: Math.round(c.y - c.spr.ay), pinta: ctx => cayendo(ctx, c, q) });
    }
  };
  function cayendo(ctx, c, q) {
    const P = PK.Render.particles, k = Math.min(1, q / CAE), rebote = q > CAE ? Math.sin(Math.min(1, (q - CAE) / 0.25) * Math.PI) * 0.09 : 0;
    const ang = (Math.PI / 2 - 0.12) * (k * k * k * 0.85 + k * 0.15) - rebote;
    if (q > CAE && !c.hoja) { // el golpe contra el suelo: polvo y hojas a lo largo del tronco
      c.hoja = 1;
      for (let i = 0; i < 16; i++) {
        const d = 8 + Math.random() * 20, x = c.x + c.lado * d, y = c.y - 1 - Math.random() * 5;
        if (i % 2) P.push({ x, y, vx: (Math.random() - 0.5) * 26, vy: -6 - Math.random() * 12, life: 0, max: 0.7 + Math.random() * 0.5, s: 1, puff: [196, 182, 150] });
        else P.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: -18 - Math.random() * 18, life: 0, max: 0.9, s: 1, grav: 55, rgb: [[96, 148, 52], [70, 116, 40], [140, 176, 74]][i % 3] });
      }
    }
    ctx.save();
    ctx.globalAlpha *= q > 1.05 ? Math.max(0, 1 - (q - 1.05) / (FIN - 1.05)) : 1;
    ctx.translate(Math.round(c.x), Math.round(c.y));
    ctx.rotate(ang * c.lado);
    const alto = Math.max(1, c.spr.ay - 2); // sin la sombra del pie, que giraba con el tronco
    ctx.drawImage(c.spr.c, 0, 0, c.spr.c.width, alto, -c.spr.ax, -c.spr.ay, c.spr.c.width, alto);
    ctx.restore();
  }

  // ---------- Obra terminada o mejorada: un saltito con polvo ----------
  const OBRA = new WeakMap(); // edificio → { v: nivel (0 en obra), t: cuándo cambió }
  const SALTO = 0.5;
  // Devuelve [ancho, alto] (1 = normal) o null. `polvo` es la nube de siempre de las obras.
  A.salto = function (b, polvo) {
    const v = b.done ? b.lvl : 0, o = OBRA.get(b);
    if (!o) { OBRA.set(b, { v, t: -9 }); return null; }
    if (o.v !== v) {
      if (v > o.v && b.owner === 'p' && !PK.menosMov && !PK.Game.offline) { o.t = seg(); polvo(b); }
      o.v = v;
    }
    const q = (seg() - o.t) / SALTO;
    if (q >= 1) return null;
    const e = Math.sin(q * Math.PI * 2.5) * (1 - q) * (1 - q) * 0.16; // se estira, se aplasta y se acomoda
    return [1 - e * 0.6, 1 + e];
  };

  // ---------- Agua: olitas que nacen, se alargan y se van ----------
  A.olas = function (ctx, casillas, iso, z) {
    const t = seg(), quieto = PK.menosMov, paso = z < 0.9 ? 6 : 3;
    for (let i = 0; i < casillas.length; i += paso) {
      const [x, y] = casillas[i], h = U.hash(x, y, 1), ph = (t * 0.42 + h * 10) % 2.4;
      if (ph > 1) continue;
      const k = Math.sin(ph * Math.PI), w = quieto ? 3 : 2 + Math.round(k * 5), [px, py] = iso(x + 0.5, y + 0.5);
      const X = Math.round(px - 5 + h * 8 + (quieto ? 0 : ph * 3) - w / 2), Y = Math.round(py - 2 + U.hash(x, y, 2) * 4);
      ctx.fillStyle = k > 0.6 ? 'rgba(226,244,255,0.6)' : 'rgba(210,234,250,0.32)';
      ctx.fillRect(X, Y, w, 1);
      if (z >= 1.4 && w > 3) { ctx.fillStyle = 'rgba(18,52,92,0.28)'; ctx.fillRect(X + 1, Y + 1, w, 1); }
    }
  };

  // ---------- Sombras de nubes ----------
  let nube = null;
  function dibujoNube() {
    if (nube) return nube;
    nube = lienzo(128, 64);
    const x = nube.getContext('2d'), r = U.rng(77);
    for (let i = 0; i < 11; i++) { // manchones suaves que se juntan; achatados, como todo en el suelo
      const cx = 30 + r() * 68, cy = 20 + r() * 24, rr = 12 + r() * 14;
      x.save(); x.translate(cx, cy); x.scale(1, 0.55);
      const g = x.createRadialGradient(0, 0, rr * 0.35, 0, 0, rr);
      g.addColorStop(0, 'rgba(14,22,44,0.34)'); g.addColorStop(1, 'rgba(14,22,44,0)');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); x.restore();
    }
    return nube;
  }
  const NUBES = [];
  for (let i = 0; i < 14; i++) NUBES.push({ x: U.hash(i, 1, 31), y: U.hash(i, 2, 31), e: 3.4 + U.hash(i, 3, 31) * 2.6, v: 5 + U.hash(i, 4, 31) * 4 });
  A.sombras = function (ctx, vx0, vy0, vw, vh, W, noche) {
    const g = PK.Game;
    if (PK.menosMov || noche > 0.6 || (g.state && g.state.flags && g.state.flags.sinClima)) return;
    const n = dibujoNube(), t = Date.now() / 1000, AN = W.W * 32, AL = W.H * 16;
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - noche / 0.6);
    ctx.imageSmoothingEnabled = true;
    for (const N of NUBES) {
      const w = 128 * N.e, h = 64 * N.e, x = ((N.x * (AN + w) + t * N.v) % (AN + w)) - w, y = ((N.y * (AL + h) + t * N.v * 0.3) % (AL + h)) - h;
      if (x + w < vx0 || x > vx0 + vw || y + h < vy0 || y > vy0 + vh) continue;
      ctx.drawImage(n, x, y, w, h);
    }
    ctx.restore();
  };

  // ---------- Bandadas ----------
  // De día, cada tanto, unos pájaros cruzan la pantalla en V con su sombra en el suelo.
  let banda = null, prox = 12;
  A.aves = function (ctx, dt, vx0, vy0, vw, vh, z, noche) {
    const g = PK.Game;
    if (PK.menosMov || noche > 0.3 || z < 0.7 || (g.state && g.state.flags && g.state.flags.sinClima)) { banda = null; return; }
    if (!banda) {
      if ((prox -= dt) > 0) return;
      prox = 35 + Math.random() * 45;
      const der = Math.random() < 0.5 ? 1 : -1, n = 4 + Math.floor(Math.random() * 4);
      banda = { x: der > 0 ? vx0 - 40 : vx0 + vw + 40, y: vy0 + vh * (0.25 + Math.random() * 0.5), vx: der * (46 + Math.random() * 16), vy: (Math.random() - 0.5) * 14, der, t: 0, n };
    }
    const b = banda;
    b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.der > 0 ? b.x > vx0 + vw + 90 : b.x < vx0 - 90) { banda = null; return; }
    for (let i = 0; i < b.n; i++) {
      const fila = Math.ceil(i / 2), l = i % 2 ? 1 : -1, x = Math.round(b.x - b.der * fila * 9 + Math.sin(b.t * 1.3 + i) * 1.5), y = Math.round(b.y + l * fila * 5 + Math.sin(b.t * 1.7 + i * 2) * 1.5), a = [-2, -1, 1, 0][Math.floor(b.t * 9 + i * 1.3) & 3];
      ctx.fillStyle = 'rgba(10,18,30,0.16)'; ctx.fillRect(x - 2, y + 46, 5, 1); // la sombra, abajo
      ctx.fillStyle = '#2c2a30'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x + (b.der > 0 ? 2 : -2), y, 1, 1);
      ctx.fillStyle = '#4a4852';
      ctx.fillRect(x - 2, y + Math.sign(a), 1, 1); ctx.fillRect(x + (b.der > 0 ? 0 : 2), y + Math.sign(a), 1, 1);
      ctx.fillRect(x - 3, y + a, 1, 1); ctx.fillRect(x + (b.der > 0 ? 1 : 3), y + a, 1, 1);
    }
  };
  A._prueba = { caidas, bandada() { prox = 0; } };
})();
