/* Tetris — la repetición de una Batalla ELO guardada, para la pestaña
   «Videos» del panel (juegos/club/CLAUDE.md, «Repeticiones»). La carga
   game.js solo con `?repite=1`.

   En el juego la batalla son varios lienzos y mucho HTML; aquí va todo en uno,
   vertical: el pozo de quien jugó en grande, con los mismos efectos (fx.js),
   y los tres bots al lado. Los bots se vuelven a jugar solos (vs.js): la
   prueba trae nada más que la semilla y las jugadas. */
(function () {
  'use strict';
  const TM = window.TetrisMotor, TV = window.TetrisVS, FX = window.TetrisFX;
  const C = 60, PW = TM.W * C, PH = (TM.H - TM.OCULTAS) * C, M = 30, W = 1080, H = PH + M * 2, LX = PW + M * 2, LW = W - LX - M;
  const COLOR = ['#ffd23f', '#ff9f43', '#2fd3e8', '#ff4fa3'];                // tú y los tres bots, como en game.js
  const JUGADA = { I: 'izq', D: 'der', G: 'gira', A: 'contragira', C: 'caer', H: 'guarda', O: 'objetivo', P: 'apunta1', Q: 'apunta2', R: 'apunta3' };
  const MISIL = 420, FINAL = 2600, mini = 15, letra = (t, p) => `${p || 700} ${t}px system-ui, -apple-system, "Segoe UI", sans-serif`;

  function lee(e) {
    const r = []; let k = 0;
    for (const [, d, l] of String(e).matchAll(/([0-9a-z]*)([A-Z])/g)) { k += d ? parseInt(d, 36) : 0; r.push([k, l]); }
    return r;
  }
  const caja = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };

  window.__repite = p => {
    if (!p || p.m !== 'elo' || !TV.VERSIONES_ELO.includes(p.v)) throw new Error('La batalla es de otra versión de Tetris.');
    if (p.ab) throw new Error('Esa batalla se abandonó: no hay nada que ver.');
    const jug = lee(p.e), lienzo = document.createElement('canvas'), g = lienzo.getContext('2d');
    lienzo.width = W; lienzo.height = H;
    let son = null, seco = false, px = null;
    let m, s, fx, i, blando, fin, resto, misiles, golpes, carteles, furia, reloj;
    const rotulo = (t, c, sub, dura) => { carteles = [{ t, c, sub, v: dura || 1300, de: dura || 1300 }]; };
    // El centro de cada pozo, para los ataques que vuelan de uno a otro.
    const ALTO_B = (H - M * 2 - 176) / 3, yBot = n => M + 176 + (n - 1) * ALTO_B;
    const centro = n => n ? [LX + 8 + mini * TM.W / 2, yBot(n) + 14 + mini * 10] : [M + PW / 2, M + PH / 2];

    function eventos() {
      for (const ev of s.eventos.splice(0)) {
        fx.evento(ev);
        if (son) suena(ev);
        if (ev.e !== 'fija') continue;
        const txt = ev.pc ? '¡Pozo limpio!' : ev.ts && ev.n ? 'T-spin' : ev.n === 4 ? '¡TETRIS!' : ev.combo > 1 ? `Combo ×${ev.combo}` : '';
        if (txt) rotulo(txt, ev.n === 4 ? '#ffd75a' : '#c39bff', '', 1000);
      }
      if (son) { if (m.cambios.some(c => c.de === 0)) son.fijado(); else if (m.cambios.some(c => c.a === 0)) son.teApuntan(); }
      m.cambios.length = 0; m.caidas.length = 0;
      for (const a of m.ataques.splice(0)) { misiles.push({ de: a.de, a: a.a, n: a.n, t: 0 }); if (son && a.a === 0) son.alarma(a.n); if (son && a.de === 0) son.envia(a.n); }
      for (const k of m.kos.splice(0)) { if (k.de === 0) rotulo('K.O.', COLOR[0], 'a ' + m.nombres[k.a], 1500); if (son && k.a !== 0) son.ko(k.de === 0); }
      const fu = m.furia(); if (fu > furia) { furia = fu; if (son) son.furia(); if (!carteles.length) rotulo(`Furia ×${(fu / 100).toLocaleString('es-CL')}`, '#ff7a3d', '', 1100); }
    }
    // Los efectos de game.js (`eventos`), para el video con sonido.
    function suena(ev) {
      if (ev.e === 'gira') son.gira(s.p && s.p.t, s.p && s.p.x);
      else if (ev.e === 'guarda') son.guarda();
      else if (ev.e === 'seco') { seco = true; son.seco(ev.a - ev.de, ev.celdas[0][0]); }
      else if (ev.e === 'nivel') son.nivel();
      else if (ev.e === 'basura') son.impacto(ev.n);
      else if (ev.e === 'fija') { if (ev.n || ev.ts) son.linea(ev.n, ev.combo, ev.ts, ev.pc, ev.b2b); else if (!seco) son.fija(Math.min(1, FX.altura(s) / 20), ev.bloq && ev.bloq[0] && ev.bloq[0][0]); seco = false; }
    }
    const R = {
      dur: p.n * TM.PASO + FINAL, ancho: W, alto: H,
      reinicia() {
        m = TV.mundoElo(p.u, p.j, p.r, p.v); s = m.pozos[0]; fx = FX.crearEfectos({ TM, celda: C });
        i = resto = reloj = 0; blando = false; fin = null; misiles = []; carteles = []; golpes = [0, 0, 0, 0]; furia = 100;
      },
      avanza(ms) {
        resto += ms; reloj += ms;
        while (resto >= TM.PASO) {
          resto -= TM.PASO;
          if (!fin && m.k < p.n) {
            for (; i < jug.length && jug[i][0] === m.k; i++) {
              const l = jug[i][1];
              if (l === 'B' || l === 'S') blando = l === 'B'; else TV.actua(m, JUGADA[l]);
            }
            s.blando = blando;
            fin = m.paso();
            eventos();
            if (son) { const q = s.p; if (q && px && q.t === px.t && q.y >= px.y && q.x !== px.x) son.mueve(q.x); px = q && { t: q.t, x: q.x, y: q.y }; }
            if (fin) { const r = TV.resultadoElo(m, fin.gano); rotulo(`${r.lugar}.º lugar`, r.lugar === 1 ? '#ffd75a' : '#ffffff', `ELO ${r.nuevo} (${r.delta < 0 ? '−' : '+'}${Math.abs(r.delta)})`, FINAL + 500); }
          }
          if (resto < 1500) fx.paso(TM.PASO);
          for (const x of misiles) if ((x.t += TM.PASO) >= MISIL) { golpes[x.a] = 1; if (x.a === 0) fx.amenaza(x.n); }
          if (misiles.length) misiles = misiles.filter(x => x.t < MISIL);
          for (const c of carteles) c.v -= TM.PASO;
          if (carteles.length && carteles[0].v <= 0) carteles = [];
          for (let q = 0; q < 4; q++) golpes[q] = Math.max(0, golpes[q] - TM.PASO / 300);
        }
      },
      pinta() {
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
        g.fillStyle = '#0a0e1a'; g.fillRect(0, 0, W, H);
        g.save(); g.translate(M, M); g.beginPath(); g.rect(0, 0, PW, PH); g.clip();
        fx.pinta(g, s, { pendiente: s.fin ? 0 : TM.pendiente(s) }); g.restore();
        g.strokeStyle = COLOR[0]; g.lineWidth = 3; g.strokeRect(M - 2, M - 2, PW + 4, PH + 4);
        // Las siguientes y la guardada.
        g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = letra(24); g.fillStyle = '#93a0bd';
        g.fillText('Siguientes', LX, M + 22); g.fillText('Guardada', LX + LW - 118, M + 22);
        s.cola.slice(0, 3).forEach((t, q) => FX.pintaPieza(g, TM, t, LX + 44 + q * 88, M + 82, q ? 17 : 22, 1, 1));
        if (s.guardada) FX.pintaPieza(g, TM, s.guardada, LX + LW - 60, M + 82, 20, s.puedeGuardar ? 1 : 0.35, 1);
        // Los bots.
        for (let n = 1; n <= TV.RIVALES; n++) {
          const y = yBot(n), b = m.pozos[n], fuera = m.fuera[n] >= 0, tx = LX + 24 + mini * TM.W, apunta = m.objetivo[0] === n && !fuera && !s.fin;
          caja(g, LX - 4, y, LW + 8, ALTO_B - 12, 14); g.fillStyle = golpes[n] ? '#33202c' : '#131a2c'; g.fill();
          if (apunta) { g.strokeStyle = COLOR[0]; g.lineWidth = 3; g.stroke(); }
          TM.pintaResumen(g, TM.resumen(b), { celda: mini, x: LX + 8, y: y + 14, fondo: '#0a0e1a', muerto: fuera });
          g.fillStyle = COLOR[n]; g.font = letra(34, 800); g.fillText(m.nombres[n], tx, y + 58, LW - 40 - mini * TM.W);
          g.fillStyle = '#c9d3ea'; g.font = letra(27); g.fillText('ELO ' + m.elos[n], tx, y + 98);
          g.fillStyle = '#93a0bd'; g.fillText('KO ' + m.ko[n], tx, y + 136);
          if (fuera) { g.fillStyle = '#ff6b7d'; g.font = letra(44, 900); g.fillText('FUERA', tx, y + 196, LW - 40 - mini * TM.W); }
        }
        // Los ataques en vuelo.
        for (const x of misiles) {
          const k = x.t / MISIL, [ax, ay] = centro(x.de), [bx, by] = centro(x.a);
          g.globalCompositeOperation = 'lighter';
          for (let q = 0; q < 7; q++) {
            const f = Math.max(0, k - q * 0.035); g.globalAlpha = (1 - q / 7) * 0.8; g.fillStyle = COLOR[x.de];
            g.beginPath(); g.arc(ax + (bx - ax) * f, ay + (by - ay) * f - Math.sin(f * Math.PI) * 90, (10 + Math.min(8, x.n) * 2) * (1 - q / 9), 0, 7); g.fill();
          }
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        }
        if (carteles.length) {
          const c = carteles[0], a = Math.min(1, c.v / 250), entra = Math.min(1, (c.de - c.v) / 160), x = M + PW / 2, y = M + PH * 0.36;
          g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(1.35 - 0.35 * entra, 1.35 - 0.35 * entra);
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(4,8,18,.9)'; g.fillStyle = c.c;
          let t = 104; do g.font = letra(t -= 4, 900); while (t > 40 && g.measureText(c.t).width > PW * 0.9);
          g.lineWidth = 16; g.strokeText(c.t, 0, 0); g.fillText(c.t, 0, 0);
          if (c.sub) { g.font = letra(46, 800); g.fillStyle = '#fff'; g.lineWidth = 11; g.strokeText(c.sub, 0, 84); g.fillText(c.sub, 0, 84); }
          g.restore();
        }
        return lienzo;
      },
      marcador: () => [['Líneas', s.lineas], ['KO', m.ko[0]], ['ELO', fin ? TV.resultadoElo(m, fin.gano).nuevo : p.r]],
      suena() { const ac = new window.AudioContext(); son = FX.crearSonido(ac, ac.destination); },
      oye() {}
    };
    R.reinicia();
    return R;
  };
})();
