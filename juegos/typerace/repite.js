/* Type Race — la repetición de una carrera guardada, para la pestaña
   «Videos» del panel (juegos/club/CLAUDE.md, «Repeticiones»). La carga
   juego.js solo con `?repite=1`.

   La pista es la del juego (pista.js). El texto, que en el juego es HTML,
   aquí se escribe en el lienzo, porque un video se arma cuadro a cuadro: las
   palabras hechas, la que va en curso letra por letra con sus errores, y la
   línea que viene. La prueba trae lo que decía el campo en cada pulsación,
   así que se ve teclear a la misma velocidad. */
(function () {
  "use strict";
  const M = window.TypeRaceMotor, P = window.TypeRacePista;
  const W = 1080, PISTA = 980, TEXTO = 940, ALTO = PISTA + TEXTO, PREVIA = 900, FINAL = 1800;
  const FTE = 84, LINEA = 142, MARGEN = 50, VISTAS = 5;
  const C = { fondo: "#141a2b", linea: "#1d2540", hecha: "#8fe3b0", mala: "#ff6b7d", falta: "#8d97b5", actual: "#ffffff", cursor: "#ffc443" };

  window.__repite = async p => {
    if (!p || (p.v !== 1 && p.v !== 2) || !Array.isArray(p.e)) throw new Error("La carrera es de otra versión de Type Race.");
    // El largo no viene en la prueba (lo dice la tabla): es el único con que las pulsaciones llegan justo a la meta.
    const largo = M.CLASIF_LARGOS.find(n => { const r = M.rehace(p.s, p.u, n, p.e, p.v === 2); return !r.error && r.c; });
    if (!largo) throw new Error("La carrera guardada no llega a la meta.");
    const lienzo = document.createElement("canvas"), g = lienzo.getContext("2d");
    lienzo.width = W; lienzo.height = ALTO;
    // La pista se mide por su caja: necesita estar en la página, aunque no se vea.
    const cp = document.createElement("canvas"); cp.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${PISTA}px;opacity:0;pointer-events:none`;
    document.body.append(cp);
    const pista = P.crear(cp, { tu: "Récord" }), letra = t => `700 ${t}px "Overpass Mono", ui-monospace, monospace`;
    // La letra del juego puede no estar aún: nada de la página la usa hasta que se corre.
    if (document.fonts) await Promise.race([document.fonts.load(letra(FTE)).catch(() => {}), new Promise(ok => setTimeout(ok, 4000))]);
    g.font = letra(FTE);
    const an = g.measureText("m").width, porLinea = Math.floor((W - MARGEN * 2) / an);

    /* En qué línea y columna cae cada palabra. */
    const pal = M.textoClasif(p.s, p.u, largo), sitio = [];
    let fila = 0, col = 0;
    for (const w of pal) { if (col && col + w.length > porLinea) { fila++; col = 0; } sitio.push([fila, col]); col += w.length + 1; }

    const cuando = []; { let t = PREVIA; for (const e of p.e) cuando.push(t += e[2]); }
    let s, i, t, sube, golpe, son = null;
    const cuentas = () => M.cuentas(s, t - PREVIA + 1000);
    const R = {
      dur: cuando[cuando.length - 1] + FINAL, ancho: W, alto: ALTO,
      reinicia() {
        s = M.crear(pal, false, { estricto: p.v === 2 }); i = t = sube = golpe = 0;
        pista.pon([{ id: "yo", nombre: "Récord", color: "#ffc443", tipo: 0 }], { yo: "yo", zonas: M.rutaDe({ largo }, p.s, 0), total: M.cuentas(s, 0).total });
        pista.parte(); pista.marcha(false); pista.cuadro(0);
      },
      avanza(ms) {
        const hasta = t + ms;
        while (t < hasta) {
          const paso = Math.min(40, hasta - t); t += paso;
          if (son && t >= PREVIA && t - paso < PREVIA) son.cuenta(0);
          for (; i < p.e.length && cuando[i] <= t; i++) {
            const e = p.e[i], a = cuando[i] - PREVIA + 1000, ev = e[0] === 0 ? M.entrada(s, e[1], a) : M.retrocede(s);
            if (son) son.tecla(e[0] === 0 ? ev : "atras", s.racha);
            if (ev === "mal" || ev === "repite") { golpe = 1; pista.efecto("yo", "mal"); }
            if (s.fin) pista.efecto("yo", "llega");
          }
          golpe = Math.max(0, golpe - paso / 260);
          const meta = Math.max(0, sitio[Math.min(s.i, pal.length - 1)][0] - 1);
          sube += (meta - sube) * (1 - Math.exp(-paso / 90));
          if (window.__soloSonido || hasta - t > 2000) continue;   // mientras se graba el sonido no se dibuja nada; y en un salto largo la pista solo dibuja el final, lo que tarda en ponerse al día
          const c = cuentas();
          pista.mueve("yo", c.d); pista.marca("yo", { racha: s.racha }); pista.marcha(t >= PREVIA);
          pista.cuadro(t);
        }
      },
      pinta() {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(cp, 0, 0, W, PISTA);
        g.fillStyle = C.fondo; g.fillRect(0, PISTA, W, TEXTO);
        g.save(); g.beginPath(); g.rect(0, PISTA + 6, W, TEXTO - 6); g.clip();
        g.font = letra(FTE); g.textBaseline = "middle"; g.textAlign = "left";
        const y0 = PISTA + 40 + LINEA / 2, X = c => MARGEN + c * an + (golpe ? Math.sin(golpe * 22) * 7 * golpe : 0);
        // Letra por letra: de corrido, «ff» sale como un solo signo y corre lo que sigue.
        const pon = (w, c, y) => { for (let q = 0; q < w.length; q++) g.fillText(w[q], X(c + q), y); };
        for (let k = 0; k < pal.length; k++) {
          const [f, c] = sitio[k], v = f - sube;
          if (v < -1 || v > VISTAS - 0.4) continue;
          const y = y0 + v * LINEA, w = pal[k];
          g.globalAlpha = Math.max(0, Math.min(1, 1 + v, (VISTAS - 0.4 - v) * 2.5)) * (v > 1.5 ? 0.75 : 1);
          if (k < s.i || s.fin) { const h = s.hechas[k]; g.fillStyle = h === undefined || h === w ? C.hecha : C.mala; pon(w, c, y); continue; }
          if (k > s.i) { g.fillStyle = C.falta; pon(w, c, y); continue; }
          g.fillStyle = C.linea; g.beginPath(); const an2 = Math.max(w.length, s.esc.length) * an + 28;
          if (g.roundRect) g.roundRect(X(c) - 14, y - LINEA * 0.42, an2, LINEA * 0.8, 14); else g.rect(X(c) - 14, y - LINEA * 0.42, an2, LINEA * 0.8);
          g.fill();
          for (let q = 0; q < Math.max(w.length, s.esc.length); q++) {
            const puesta = q < s.esc.length, bien = puesta && s.esc[q] === w[q];
            g.fillStyle = !puesta ? C.falta : bien ? C.actual : C.mala;
            g.fillText(q < w.length ? w[q] : s.esc[q], X(c + q), y);
          }
          g.fillStyle = C.cursor; g.fillRect(X(c + s.esc.length) - 3, y - FTE * 0.55, 6, FTE * 1.05);
        }
        g.restore(); g.globalAlpha = 1;
        return lienzo;
      },
      marcador() { const c = cuentas(); return [["ppm", t - PREVIA > 900 ? c.ppm : 0], ["Precisión", c.prec + " %"], ["Faltan", Math.max(0, M.hasta(s) - s.i)]]; },
      suena() { const ac = new window.AudioContext(); son = window.TypeRaceVista.crearSonido(ac, ac.destination); },
      oye() {}
    };
    R.reinicia();
    return R;
  };
})();
