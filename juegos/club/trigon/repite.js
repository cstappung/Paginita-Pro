/* Trigon — la repetición de una partida guardada, para la pestaña «Videos»
   del panel (juegos/club/CLAUDE.md, «Repeticiones»). La carga juego.js solo
   con `?repite=1`. El tablero del juego es un SVG con animaciones de CSS,
   que no se puede llevar a un video cuadro a cuadro: aquí se dibuja en un
   lienzo con el mismo motor, la misma geometría y los colores del tema.

   La prueba guarda qué pieza se puso, dónde y cuánto se tardó, no el camino
   del dedo: la pieza viaja derecho de la mano a su lugar. Una pausa de más
   de `PIENSA` ms se acorta a eso. */
(() => {
  'use strict';
  const M = window.TrigonMotor;
  const PIENSA = 2400, VIAJE = 420, ESTALLA = 520, CARTEL = 900, FINAL = 1400;
  const W = 900, PAD = 0.3, LADO = 2 * (M.LADO + PAD), K = W / LADO, ALTO_T = 2 * (M.LADO * M.H + PAD) * K, MANO = 230, ALTO = Math.round(ALTO_T + MANO);
  const ENCOGE = 0.86, MESA = 0.5, LUZ = [-.36, -.93];
  const NOMBRE = { martillo: 'Martillo', girar: 'Girar', cambio: 'Cambiar mano', bomba: 'Bomba', vida: 'Segunda oportunidad' };
  const suave = k => 1 - Math.pow(1 - k, 3);

  window.__repite = p => {
    document.documentElement.dataset.skin = 'clasico'; document.documentElement.dataset.modo = 'oscuro';
    const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue('--' + n).trim();
    const COL = [null, ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => col('p' + n))], CELDA = col('celda'), FONDO = col('fondo');
    const letra = getComputedStyle(document.body).fontFamily || 'system-ui';
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = ALTO;

    // Un triángulo con su bisel de gema, como `poligono` y `bisel` en juego.js.
    function triangulo(x, y, d, ox, oy, k, color, crece) {
      const v = M.vertices(x, y, d).map(([a, b]) => M.plano(a, b));
      const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3;
      const en = f => v.map(([a, b]) => [ox + (cx + (a - cx) * f * crece) * k, oy + (cy + (b - cy) * f * crece) * k]);
      const traza = ps => { g.beginPath(); ps.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); };
      const fuera = en(ENCOGE); traza(fuera); g.fillStyle = color || CELDA; g.fill();
      if (!color) return;
      const dentro = en(MESA), qx = ox + cx * k, qy = oy + cy * k;
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, mx = (fuera[i][0] + fuera[j][0]) / 2 - qx, my = (fuera[i][1] + fuera[j][1]) / 2 - qy, luz = (mx * LUZ[0] + my * LUZ[1]) / (Math.hypot(mx, my) || 1);
        traza([fuera[i], fuera[j], dentro[j], dentro[i]]);
        g.fillStyle = luz > 0 ? `rgba(255,255,255,${.1 + .34 * luz})` : `rgba(0,0,0,${.1 - .3 * luz})`; g.fill();
      }
      traza(dentro); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill();
    }
    const TX = W / 2, TY = ALTO_T / 2;                              // el centro del tablero
    const ranura = s => [W * (s + 0.5) / M.MANO, ALTO_T + MANO / 2 - 8];
    // El desfase para que la pieza quede centrada en su ranura, a la escala `k`.
    function centro(P, k) {
      const v = M.celdasDe(P).flatMap(([x, y, d]) => M.vertices(x, y, d).map(([a, b]) => M.plano(a, b))), xs = v.map(q => q[0]), ys = v.map(q => q[1]);
      return [(Math.min(...xs) + Math.max(...xs)) / 2 * k, (Math.min(...ys) + Math.max(...ys)) / 2 * k];
    }
    const pieza = (P, ox, oy, k) => { for (const [x, y, d] of M.celdasDe(P)) triangulo(x, y, d, ox, oy, k, COL[P.f + 1], 1); };

    /* Cuándo ocurre cada jugada, con las pausas largas recortadas. */
    const J = p.j.map(j => [j[0], j[1], j[2], j[3], j[4]]), en = []; let suma = 500;
    for (const j of J) { suma += Math.max(VIAJE + 80, Math.min(PIENSA, Number.isFinite(j[4]) ? j[4] : 1200)); en.push(suma); }

    let E, i, t, rotos, puestas, cartel, son = null;
    function hace(j) {
      const antes = E.t.slice(), P = j[0] >= 0 ? E.mano[j[0]] : null, r = j[0] < 0 ? M.usa(E, j[0], j[1], j[2]) : M.coloca(E, j[0], j[1], j[2]);
      if (!r) throw new Error('jugada imposible');
      if (son) {
        if (r.poder) (son[window.__trigon.sonidoPoder[r.poder]] || son.pone)();
        else if (r.lineas) son.borra(r.lineas, E.racha);
        else son.pone(P ? P.f : 0, r.casillas && r.casillas.length ? r.casillas.reduce((s, q) => s + M.plano(M.CELDAS[q].x, M.CELDAS[q].y)[0], 0) / r.casillas.length / M.LADO : 0);
        if (E.fin) son.fin();
      }
      (r.borradas || []).forEach((q, n) => rotos.push({ q, v: antes[q] || (P ? P.f + 1 : 1), t: en[i] + (n % 12) * 12 }));
      if (r.casillas) puestas = { t: en[i], c: r.casillas };
      if (r.lineas) cartel = { t: en[i], a: '+' + r.suma, b: r.lineas > 1 ? r.lineas + ' líneas' : E.racha > 1 ? 'Racha ×' + E.racha : '' };
      else if (r.poder) cartel = { t: en[i], a: NOMBRE[r.poder], b: '' };
    }
    const R = {
      dur: suma + FINAL, ancho: W, alto: ALTO,
      reinicia() { E = M.nueva(p.s, p.u, p.m); i = 0; t = 0; rotos = []; puestas = cartel = null; },
      avanza(ms) { t += ms; while (i < J.length && en[i] <= t) { hace(J[i]); i++; } rotos = rotos.filter(r => t < r.t + ESTALLA); },
      pinta() {
        g.fillStyle = FONDO; g.fillRect(0, 0, W, ALTO);
        const nueva = puestas && t < puestas.t + 200 ? 1 + 0.16 * (1 - (t - puestas.t) / 200) : 1;
        M.CELDAS.forEach((q, n) => { const v = E.t[n]; triangulo(q.x, q.y, q.d, TX, TY, K, v ? COL[v] : null, v && nueva > 1 && puestas.c.includes(n) ? nueva : 1); });
        for (const r of rotos) {
          const f = Math.max(0, Math.min(1, (t - r.t) / ESTALLA)), q = M.CELDAS[r.q];
          g.globalAlpha = 1 - f; triangulo(q.x, q.y, q.d, TX, TY + f * f * 26, K, COL[r.v], 1 + 0.5 * f); g.globalAlpha = 1;
        }
        const j = J[i], viaja = j && j[0] >= 0 && t > en[i] - VIAJE ? suave(Math.min(1, (t - en[i] + VIAJE) / (VIAJE - 60))) : -1, km = MANO / 4.4;
        E.mano.forEach((P, s) => {
          const [x, y] = ranura(s);
          g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); if (g.roundRect) g.roundRect(x - 104, y - 104, 208, 208, 24); else g.rect(x - 104, y - 104, 208, 208); g.fill();
          if (!P || (viaja >= 0 && j[0] === s)) return;
          const [a, b] = centro(P, km); pieza(P, x - a, y - b, km);
        });
        if (viaja >= 0) {
          const P = E.mano[j[0]], [x, y] = ranura(j[0]), k = km + (K - km) * viaja, [a, b] = centro(P, k), [dx, dy] = M.plano(j[1], j[2]);
          pieza(P, (x - a) * (1 - viaja) + (TX + dx * K) * viaja, (y - b) * (1 - viaja) + (TY + dy * K) * viaja, k);
        }
        if (cartel && t < cartel.t + CARTEL) {
          const f = (t - cartel.t) / CARTEL; g.globalAlpha = Math.min(1, (1 - f) * 3); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
          const pone = (s, y, px) => { g.font = `800 ${px}px ${letra}`; g.lineWidth = px * .2; g.strokeStyle = FONDO; g.strokeText(s, W / 2, y); g.fillStyle = '#fff'; g.fillText(s, W / 2, y); };
          pone(cartel.a, TY - 20 - f * 40, 96); if (cartel.b) pone(cartel.b, TY + 62 - f * 40, 52); g.globalAlpha = 1;
        }
        return c;
      },
      marcador: () => [['Puntos', E.puntos], ['Líneas', E.lineas]],
      suena(op) { window.__trigon.suena(op); son = window.__trigon.sonidos; },
      oye() {}
    };
    R.reinicia(); return R;
  };
})();
