/* El Tetris con los dedos: la botonera, los gestos sobre el pozo, la
   vibración, sus ajustes y el reparto de la pantalla del celular. Lo usan
   Tetris Club (script suelto) y la sala (colabtex/src/juegos/tetris.js, por
   esbuild), para que en los dos se juegue igual.

   Nada de aquí cambia las reglas: un gesto o un botón termina en la misma
   acción que una tecla (`izq`, `der`, `gira`, `caer`…), y mantener ◀ ▶ usa el
   mismo autorrepetido (`mando`, TM.crearMando) que el teclado. Por eso la
   prueba de un récord no distingue cómo se jugó, salvo el origen «T».

   Tres partes:
   1. aritmética pura, que se prueba en Node (tests/tetris-tactil.test.cjs):
      `reparte` (cuánto mide cada cosa) y `crearGestos` (dedos → acciones);
   2. los ajustes, guardados en este navegador (`jg.tetris.tactil`);
   3. el DOM: `crear` conecta todo, `abrePanel` es la hoja de ajustes. */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else raiz.TetrisTactil = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const acota = (v, a, b) => Math.max(a, Math.min(b, v));
  const par = v => Math.max(2, Math.floor(v / 2) * 2);

  /* ================= 1. el reparto de la pantalla ================= */
  /* W × H es lo que se puede usar (sin la muesca). Hay tres formas:
       lados     el pozo con una columna a cada lado (teléfonos bajos);
       tira      guardada, rivales y siguientes en una tira sobre el pozo, y
                 el pozo casi a todo el ancho (teléfonos altos o sin botones);
       apaisado  el pozo a toda la altura y un grupo de botones a cada lado.
     Entre las dos primeras gana la que deje el pozo más grande. En la batalla
     la tira tiene que ganar por más, porque achica los pozos rivales.
     Los datos nunca van encima del pozo: tapaban las filas donde nace la
     pieza, justo cuando más falta hace verlas. */
  const ORILLA = 4, HUECO = 5, MARCO = 8;
  function reparte(W, H, op = {}) {
    const elo = !!op.elo, bot = op.botones !== false;
    if (W > H) {
      const ph = H - 2 * ORILLA - MARCO;
      let lado = elo ? 56 : 62, mando0 = bot ? 118 : 96;
      const cabe = () => W - 2 * (mando0 + lado) - 4 * HUECO - 2 * ORILLA - MARCO;
      /* En un teléfono corto se angostan primero los lados, no el pozo. */
      while (cabe() < ph / 2 && (mando0 > 88 || lado > 46)) { if (mando0 > 88) mando0--; if (lado > 46) lado--; }
      const pw = par(Math.min(ph / 2, cabe()));
      const libre = W - pw - MARCO - 2 * lado - 4 * HUECO - 2 * ORILLA;
      return { tipo: 'apaisado', pw, ph: pw * 2, lado, franja: Math.floor(acota(libre / 2, 60, 210)), barra: 0, tira: 0, feed: 0 };
    }
    const barra = H < 600 ? 40 : 44, pie = bot ? 0 : 10;
    const util = H - barra - pie;
    const f0 = bot ? Math.round(acota(H * 0.17, 112, 140)) : 0, f1 = bot ? 176 : 0;
    const lado0 = acota(Math.round(W * 0.149), 50, 64), tira = elo ? 108 : 68;
    const pwLados = par(Math.min(W - 2 * (lado0 + ORILLA + HUECO) - MARCO, (util - f0 - HUECO - MARCO) / 2));
    const pwTira = par(Math.min(W - 2 * ORILLA - MARCO, (util - f0 - tira - 2 * HUECO - MARCO) / 2));
    const esTira = pwTira > pwLados * (elo ? 1.12 : 1.04);
    const pw = esTira ? pwTira : pwLados;
    /* Lo que sobra: primero botones más altos, después el registro de la
       batalla, y el resto reparte aire. */
    let sobra = util - f0 - pw * 2 - MARCO - (esTira ? tira + 2 * HUECO : HUECO);
    const mas = Math.floor(acota(sobra, 0, f1 - f0)); sobra -= mas;
    const feed = elo && sobra >= 26 ? Math.min(3, Math.floor((sobra - 6) / 20)) * 20 + 6 : 0;
    const lado = esTira ? lado0 : Math.floor(Math.min(96, (W - pw - MARCO) / 2 - ORILLA - HUECO));
    return { tipo: esTira ? 'tira' : 'lados', pw, ph: pw * 2, lado, franja: f0 + mas, barra, tira: esTira ? tira : 0, feed };
  }

  /* Los sitios de `n` siguientes en una caja: a lo largo del lado más largo.
     La primera va más grande: es la que se mira. */
  function sitiosCola(w, h, n, tope) {
    const pie = h >= w * 0.8, largo = pie ? h : w, u = largo / (n + 0.4), r = [];
    let p = 0;
    for (let i = 0; i < n; i++) {
      const t = i ? u : u * 1.4;
      const celda = Math.floor(Math.min((pie ? w : t) * 0.92 / 4, (pie ? t : h) * 0.84 / 2, tope || (i ? 17 : 21)));
      r.push(pie ? { x: w / 2, y: p + t / 2, celda } : { x: p + t / 2, y: h / 2, celda });
      p += t;
    }
    return r;
  }
  /* Lo que mide cada caja con el reparto `r`: los lienzos de la guardada y de
     las siguientes (con las piezas a su medida exacta: achicar las de PC las
     dejaba de 7 px por cuadro) y los pozos rivales.
       elo      hay rivales; `rivales`, cuántos (más de tres van de a dos por
                fila, solo el pozo y el comienzo del nombre: `muchos`)
       suelto   los rectángulos que acomodó la persona (acomodo.js), que
                mandan sobre el reparto; dir(b), cómo quedó cada bloque
     `vars` son las variables CSS que usan las hojas de estilo. */
  function medidas(r, op = {}) {
    const elo = !!op.elo, tira = r.tipo === 'tira', alto = r.ph + MARCO, nr = Math.max(1, op.rivales || 3), muchos = elo && nr > 3;
    const wg = tira ? (elo ? 56 : 66) : r.lado, wc = tira ? (elo ? 92 : 176) : r.lado;
    const g = { w: wg - 8, h: tira ? r.tira - 26 : Math.round(acota(r.lado * 0.62, 34, 50)) };
    /* Cuántas siguientes caben: cinco de pie, tres en la tira. */
    let n = tira ? 3 : r.tipo === 'apaisado' && elo ? 4 : 5, tope = 0, topeG = 19, df = 0, lado = r.lado;
    const c = { w: wc - 8, h: tira ? r.tira - 26 : Math.round(Math.min(alto - (elo ? 130 : 34), n * acota(wc * 0.68, 38, 58))) };
    /* Una columna de rivales de `w` × `h`, o una fila. */
    const deMini = (w, h, fila) => {
      const cols = fila ? nr : muchos ? 2 : 1, filas = fila ? 1 : Math.ceil(nr / cols), pie = muchos ? 16 : 34;
      return Math.max(12, Math.floor(Math.min((w - 5 * (cols - 1)) / cols - (muchos ? 4 : 8), ((h - 5 * (filas - 1)) / filas - pie) / 2)));
    };
    let mini = tira ? deMini(360, r.tira, true) : deMini(r.lado, alto - g.h - 26 - 5, false);
    if (tira) mini = Math.min(mini, Math.floor((r.pw + MARCO - wg - wc - 10 - 5 * (nr - 1)) / nr) - 4);
    const p = op.suelto;
    if (p) {
      r.tipo = 'suelto'; r.pw = p.pozo.w - MARCO; r.ph = r.pw * 2;
      const dir = op.dir || (() => '');
      g.w = Math.max(20, p.guarda.w - 8); g.h = Math.max(16, p.guarda.h - 26); topeG = 44;
      c.w = Math.max(20, p.cola.w - 8); c.h = Math.max(16, p.cola.h - 26); tope = 40;
      const pie = c.h >= c.w * 0.8;
      n = 5; while (n > 1 && (pie ? c.h : c.w) / (n + 0.4) * (pie ? 0.42 : 0.23) < 10) n--;
      const d = p.datos, k = dir('datos');
      df = acota(k === 'fila' ? Math.min(d.h - 28, d.w * 0.085) : k === 'col' ? Math.min((d.h - 16) / 3 - 16, d.w * 0.24) : Math.min((d.h - 10) / 3 * 0.75, d.w * 0.13), 11, 34);
      if (p.rivales) {
        const fila = dir('rivales') === 'fila';
        lado = fila ? (p.rivales.w - 5 * (nr - 1)) / nr : p.rivales.w;
        mini = deMini(p.rivales.w, p.rivales.h, fila);
      }
    }
    g.celda = Math.floor(Math.min(g.w * 0.94 / 4, g.h * 0.86 / 2, topeG));
    c.sitios = sitiosCola(c.w, c.h, n, tope);
    return { g, c, mini, muchos, vars: { pw: r.pw, ph: r.ph, lado, franja: r.franja, barra: r.barra, tira: r.tira, feed: r.feed, mini, wg, wc, df } };
  }
  /* La guardada y las siguientes de la partida `v`, en sus dos lienzos. */
  function pintaCajas(FX, TM, cxG, cxC, m, v, nit) {
    cxG.clearRect(0, 0, m.g.w, m.g.h); cxC.clearRect(0, 0, m.c.w, m.c.h);
    if (!v) return;
    if (v.guardada) FX.pintaPieza(cxG, TM, v.guardada, m.g.w / 2, m.g.h / 2, m.g.celda, v.puedeGuardar ? 1 : 0.35, nit);
    m.c.sitios.forEach((q, i) => FX.pintaPieza(cxC, TM, v.cola[i], q.x, q.y, q.celda, 1, nit));
  }

  /* ================= los gestos ================= */
  /* Lo de cualquier Tetris de teléfono, sobre el pozo:
       tocar             girar (a la derecha del centro, horario; a la
                         izquierda, al revés);
       arrastrar         la pieza sigue al dedo, columna a columna;
       bajar y mantener  caída rápida mientras el dedo siga ahí;
       golpe hacia abajo soltar de una;
       subir             guardar.
     Cada dedo va por su cuenta: con uno se arrastra y con otro se gira.
     Es una máquina sin DOM ni reloj propio: recibe coordenadas e instantes
     y llama a `op` = {celda(), centro(), mueve(d) → false si no cabe,
     gira(±1), blando(sí), caer(), guarda(), sensibilidad()}. */
  const SENSIBILIDAD = { lenta: 1.25, normal: 0.95, rapida: 0.7 };
  const UMBRAL = 10, UMBRAL_Y = 14, TOQUE_MS = 400, BLANDO_MS = 90, SUBE_PX = 36;
  /* Velocidades en px/ms. Con la caída rápida ya puesta hace falta un golpe
     más claro: soltar el dedo mientras baja no puede costar la pieza. */
  const GOLPE = 0.6, GOLPE_BLANDO = 1.1, VENTANA_MS = 100, DUDA_MS = 220;
  /* Tope de columnas por segundo: el verificador da por programa más de 50
     jugadas en un segundo (verifica/tetris.js), y sacudir el dedo sobre el
     pozo podría acercarse. Con esto queda sitio para girar y soltar. */
  const PASOS_SEG = 34;
  function crearGestos(op) {
    const dedos = new Map();
    let hechos = [];
    const paso = () => Math.max(12, op.celda() * (SENSIBILIDAD[op.sensibilidad ? op.sensibilidad() : 'normal'] || 0.95));
    const permite = t => { hechos = hechos.filter(x => t - x < 1000); return hechos.length < PASOS_SEG; };
    const blando = (f, si) => { if (!!f.blando !== si) { f.blando = si; op.blando(si); } };
    const baja = (id, x, y, t) => { dedos.set(id, { x0: x, y0: y, ax: x, ay: y, t0: t, eje: '', tope: y, ult: [[x, y, t]] }); };
    /* Una columna por cada `paso` de dedo. El ancla `ax` es el centro de la
       columna en que va el dedo: se cambia al pasar un 65 % hacia el lado, así
       la ida y la vuelta gastan lo mismo y la pieza termina donde partió.
       Contra la pared (o la pila) el ancla se queda con el dedo: al volver,
       la pieza responde enseguida. */
    function corre(f, x, y, t, lim) {
      while (Math.abs(x - f.ax) >= paso() * lim) {
        const d = x > f.ax ? 1 : -1;
        if (!permite(t)) return;
        if (op.mueve(d) === false) { f.ax = x; return; }
        hechos.push(t); f.ax += d * paso(); f.ay = y;
      }
    }
    function mueve(id, x, y, t) {
      const f = dedos.get(id);
      if (!f) return;
      f.ult.push([x, y, t]);
      while (f.ult.length > 2 && t - f.ult[1][2] >= VENTANA_MS) f.ult.shift();
      if (f.gastado) return;
      const p = paso(), dx = x - f.ax, dy = y - f.ay;
      if (!f.eje) {
        if (Math.abs(dx) >= UMBRAL && Math.abs(dx) >= Math.abs(dy)) f.eje = 'x';
        else if (Math.abs(dy) >= UMBRAL_Y && Math.abs(dy) > Math.abs(dx)) { f.eje = 'y'; f.abajo = dy > 0; f.tY = t; f.tope = y; f.ax = x; }
        else return;
      }
      if (f.eje === 'x') {
        corre(f, x, y, t, 0.65);
        /* De lado a abajo sin levantar el dedo. */
        if (y - f.ay > p * 1.5 && y - f.ay > Math.abs(x - f.ax) * 1.5) { f.eje = 'y'; f.abajo = true; f.tY = t; f.tope = y; f.ax = x; }
        return;
      }
      if (!f.abajo) { if (f.y0 - y >= SUBE_PX) { f.gastado = true; op.guarda(); } return; }
      f.tope = Math.max(f.tope, y);
      if (f.blando && y < f.tope - 20) { blando(f, false); f.gastado = true; return; }
      corre(f, x, y, t, 1.2);
    }
    /* Velocidad hacia abajo en los últimos 100 ms. */
    const cae = (f, y, t) => { const [, y1, t1] = f.ult[0]; return (y - y1) / Math.max(1, t - t1); };
    function sube(id, x, y, t) {
      const f = dedos.get(id);
      if (!f) return;
      mueve(id, x, y, t);
      dedos.delete(id);
      const iba = f.blando;
      blando(f, false);
      if (f.gastado) return;
      if (!f.eje) { if (t - f.t0 <= TOQUE_MS) op.gira(x >= op.centro() ? 1 : -1); return; }
      if (f.eje !== 'y') return;
      const v = cae(f, y, t);
      if (f.abajo && v >= (iba ? GOLPE_BLANDO : GOLPE) && y - f.y0 >= 24) op.caer();
      else if (!f.abajo && v <= -0.5 && f.y0 - y >= 20) op.guarda();
    }
    return {
      baja, mueve, sube,
      cancela(id) { const f = dedos.get(id); if (f) { blando(f, false); dedos.delete(id); } },
      /* En cada cuadro: el dedo que bajó y sigue ahí pone la caída rápida. Se
         espera un momento, y algo más si todavía baja con fuerza: puede ser
         un golpe para soltar, y encenderla antes lo confundía. */
      paso(t) {
        for (const f of dedos.values()) {
          if (f.eje !== 'y' || !f.abajo || f.gastado || f.blando) continue;
          const va = t - f.tY;
          if (va >= DUDA_MS || (va >= BLANDO_MS && cae(f, f.ult[f.ult.length - 1][1], t) < GOLPE)) blando(f, true);
        }
      },
      /* Se fijó una pieza: el dedo que la bajaba no arrastra a la siguiente. */
      corta() { for (const f of dedos.values()) if (f.eje === 'y') { blando(f, false); f.gastado = true; } },
      limpia() { for (const f of dedos.values()) blando(f, false); dedos.clear(); },
      tiene: id => dedos.has(id)
    };
  }
  /* ¿Cabe la pieza `d` columnas al lado? (solo lee la partida) */
  function cabeAlLado(TM, s, d) {
    if (!s || !s.p || s.fin) return false;
    for (const [x, y] of TM.celdas({ t: s.p.t, r: s.p.r, x: s.p.x + d, y: s.p.y }))
      if (x < 0 || x >= TM.W || y >= TM.H || (y >= 0 && s.pozo[y * TM.W + x])) return false;
    return true;
  }

  /* ================= 2. los ajustes ================= */
  const CLAVE = 'jg.tetris.tactil';
  const OPCIONES = {
    modo: ['ambos', 'botones', 'gestos'], mano: ['diestra', 'zurda'],
    arrastre: ['lenta', 'normal', 'rapida'], vibra: ['si', 'no']
  };
  const DEFECTO = { modo: 'ambos', mano: 'diestra', arrastre: 'normal', vibra: 'si' };
  function limpiaCfg(c) {
    const r = Object.assign({}, DEFECTO, { vistas: 0 });
    if (c && typeof c === 'object') {
      for (const k in OPCIONES) if (OPCIONES[k].includes(c[k])) r[k] = c[k];
      if (Number.isInteger(c.vistas) && c.vistas >= 0) r.vistas = Math.min(c.vistas, 99);
    }
    return r;
  }
  let cfg = null;
  const lee = () => { if (!cfg) { let c = null; try { c = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (_) { /* sin almacén, lo de siempre */ } cfg = limpiaCfg(c); } return cfg; };
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(lee())); } catch (_) { /* nada */ } };
  const hayVibra = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  /* Un golpecito por lo que pasa. El iPhone no deja vibrar a una página: ahí
     no hace nada (y el ajuste no se ofrece). */
  const VIBRA = { toque: 8, caer: 16, fija: 6, linea: 24, tetris: [30, 40, 70], golpe: [55, 30, 55], ko: [30, 40, 30, 40, 90], fin: 220 };
  function vibra(k) {
    if (lee().vibra !== 'si' || !VIBRA[k] || !hayVibra()) return;
    try { navigator.vibrate(VIBRA[k]); } catch (_) { /* nada */ }
  }

  /* ================= 3. el DOM ================= */
  const trazo = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const GIRO = '<path d="M19.2 12.6a7.2 7.2 0 1 1-2-5.6"/><path d="M18.4 2.6v5h-5"/>';
  const ICONO = {
    izq: trazo('<path d="M14.5 5 7.5 12l7 7"/>'), der: trazo('<path d="m9.5 5 7 7-7 7"/>'),
    blando: trazo('<path d="m5 9.5 7 7 7-7"/>'), caer: trazo('<path d="m5.5 4 6.500 6 6.500-6M5.500 10.500l6.500 6 6.500-6M5 21h14"/>'),
    gira: trazo(GIRO), contragira: trazo(`<g transform="matrix(-1 0 0 1 24 0)">${GIRO}</g>`),
    guarda: trazo('<path d="M4 8.500h14l-3.800-3.800M20 15.500H6l3.800 3.800"/>'),
    objetivo: trazo('<circle cx="12" cy="12" r="6.500"/><path d="M12 2.500v5M12 16.500v5M2.500 12h5M16.500 12h5"/>')
  };
  const TITULO = { izq: 'Izquierda', der: 'Derecha', blando: 'Bajar', caer: 'Soltar', gira: 'Girar', contragira: 'Girar al revés', guarda: 'Guardar', objetivo: 'Cambiar de objetivo' };
  const TEXTO = { blando: 'Bajar', caer: 'Soltar', guarda: 'Guardar', objetivo: 'Objetivo' };
  const boton = a => `<button type="button" data-a="${a}" aria-label="${TITULO[a]}">${ICONO[a]}${TEXTO[a] ? `<span${a === 'objetivo' ? ' data-obj' : ''}>${TEXTO[a]}</span>` : ''}</button>`;
  /* Un grupo para cada pulgar: mover a la izquierda, girar y soltar a la
     derecha, y en medio lo que se usa menos. Antes eran seis botones iguales
     en fila, con «soltar» pegado a «girar». */
  const botonera = () => `<div class="tp-g tp-mueve">${boton('izq')}${boton('der')}${boton('blando')}</div>` +
    `<div class="tp-g tp-medio">${boton('guarda')}${boton('objetivo')}</div>` +
    `<div class="tp-g tp-gira">${boton('contragira')}${boton('gira')}${boton('caer')}</div>`;

  let conEstilo = false;
  function ponEstilo() {
    if (conEstilo) return; conEstilo = true;
    const s = document.createElement('style');
    s.textContent = `
.tp-pad{display:none;justify-content:center;gap:8px;margin:12px 0 0;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:none}
@media(pointer:coarse){.tp-pad{display:flex}}
.tp-pad.zurda{flex-direction:row-reverse}
.tp-g{display:grid;gap:6px;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(48px,1fr);flex:1 1 0;max-width:210px;min-width:0}
.tp-gira{grid-template-columns:2fr 3fr}.zurda .tp-gira{direction:rtl}
.tp-medio{grid-template-columns:1fr;flex:0 0 clamp(54px,17%,76px)}
.tp-g [data-a=blando],.tp-g [data-a=caer]{grid-column:1/-1}
.tp-pad:not(.elo) [data-a=objetivo]{display:none}
.tp-pad button{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:0;margin:0;padding:0 4px;border-radius:14px;border:1px solid #31405e;background:linear-gradient(180deg,#1f2b47,#141d33);color:#e9edf5;font:700 12px/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 3px 0 #0a0f1c,inset 0 1px 0 #ffffff14;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:pointer}
.tp-pad svg{flex:none;width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.tp-pad span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
.tp-medio button{flex-direction:column;gap:3px;font-size:11px}.tp-medio svg{width:22px;height:22px}.tp-medio span{max-width:100%}
.tp-g [data-a=blando] svg,.tp-g [data-a=caer] svg{width:22px;height:22px}
.tp-pad [data-a=caer]{border-color:#2fd3e8aa;background:linear-gradient(180deg,#17465a,#10303f);color:#c9f7ff}
.tp-pad [data-a=gira],.tp-pad [data-a=contragira]{border-color:#b04ee899;background:linear-gradient(180deg,#3a2152,#261538);color:#f0d9ff}
.tp-pad [data-a=objetivo]{border-color:#ffd23f88;color:var(--obj,#ffd23f)}
.tp-pad button.ap{transform:translateY(2px);filter:brightness(1.55);box-shadow:0 1px 0 #0a0f1c,0 0 16px #2fd3e877}
.tp-pista{position:absolute;left:0;right:0;bottom:3%;z-index:8;display:grid;grid-template-columns:auto 1fr;gap:5px 8px;width:max-content;max-width:94%;margin:0 auto;padding:9px 12px;border-radius:12px;background:#0a0f1ce8;border:1px solid #2fd3e866;color:#e9edf5;font:600 12px/1.3 system-ui,sans-serif;text-align:left;pointer-events:none}
.tp-pista b{color:#8ff6ff}
.tp-capa{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:#04070fb3;touch-action:manipulation}
.tp-hoja{box-sizing:border-box;width:100%;max-width:460px;max-height:92%;overflow-y:auto;padding:16px 16px calc(16px + env(safe-area-inset-bottom));border-radius:20px 20px 0 0;border:1px solid #31405e;border-bottom:0;background:#111829;color:#e9edf5;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
@media(min-width:560px){.tp-capa{align-items:center}.tp-hoja{border-radius:20px;border-bottom:1px solid #31405e}}
.tp-hoja h2{margin:0 0 10px;font:800 18px/1.2 "IBM Plex Mono",ui-monospace,monospace}
.tp-hoja fieldset{margin:0 0 12px;padding:0;border:0;min-width:0}.tp-hoja legend{padding:0;margin:0 0 6px;font-weight:700;font-size:13px;color:#a9b7cf}
.tp-ops{display:flex;gap:6px}
.tp-ops button{flex:1;min-height:46px;padding:4px 6px;border-radius:12px;border:1px solid #31405e;background:#0b1120;color:#e9edf5;font:700 13px/1.15 inherit;font-family:inherit;cursor:pointer}
.tp-ops button[aria-pressed=true]{border-color:#2fd3e8;background:#16394a;color:#fff;box-shadow:0 0 0 1px #2fd3e8}
.tp-gestos{margin:0 0 14px;padding:10px 12px;border-radius:12px;background:#0b1120;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:13px}.tp-gestos b{color:#8ff6ff}
.tp-hoja .tp-acomodar{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:54px;margin:0 0 14px;padding:8px 14px;border-radius:12px;border:1px solid #2fd3e8;background:#12283a;color:#e9edf5;font:inherit;text-align:left;cursor:pointer}.tp-acomodar b{font-size:15px}.tp-acomodar span{font-size:12px;color:#a9b7cf}
.tp-hoja .tp-listo{width:100%;min-height:48px;border:0;border-radius:999px;background:#2fd3e8;color:#06121a;font:800 16px/1 inherit;font-family:inherit;cursor:pointer}
.tp-nota{margin:0 0 12px;color:#a9b7cf;font:14px/1.4 system-ui,sans-serif}
/* En una tableta (o al costado del menú) la botonera va en una sola fila: en dos, la de abajo quedaba bajo el borde. */
@media(min-width:601px){
html:not(.club-inm,.jg-tt-inm) .tp-pad{max-width:680px;margin-inline:auto}
html:not(.club-inm,.jg-tt-inm) .tp-g{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);max-width:none;flex:3 1 0}
html:not(.club-inm,.jg-tt-inm) .tp-medio{flex:1.7 1 0}
html:not(.club-inm,.jg-tt-inm) .tp-pad:not(.elo) .tp-medio{flex-grow:1}
html:not(.club-inm,.jg-tt-inm) .tp-g button{grid-column:auto}}
@media(prefers-reduced-motion:reduce){.tp-pad button.ap{transform:none}}`;
    (document.head || document.documentElement).appendChild(s);
  }

  const GESTOS = [['Toca', 'gira (a la izquierda, al revés)'], ['Arrastra', 'mueve la pieza'], ['Baja y mantén', 'cae más rápido'], ['Golpe abajo', 'suelta de una'], ['Desliza arriba', 'guarda la pieza']];
  const listaGestos = () => GESTOS.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('');

  /* Conecta la botonera y los gestos con una partida.
       pad       el elemento de la botonera (se llena aquí)
       zona      donde valen los gestos; `ignora`, lo que dentro de ella es
                 suyo (botones, rivales…)
       pozo()    el lienzo del pozo (su ancho da la columna)
       mando     el de TM.crearMando: ◀ ▶ y ▼ se mantienen ahí
       accion(a) una acción suelta, la misma del teclado
       vale(e)   opcional: si ese toque cae donde los gestos cuentan
       cabe(d)   si la pieza cabe `d` columnas al lado
       activo()  si se está jugando ahora
       pulso(baja, id, e)  opcional: el registro de pulsaciones del Club
       alTocar() opcional: despertar el audio con el gesto */
  function crear(op) {
    ponEstilo();
    const { pad, zona, mando } = op, doc = pad.ownerDocument, win = doc.defaultView;
    pad.classList.add('tp-pad');
    pad.innerHTML = botonera();
    const LATERAL = { izq: -1, der: 1 }, apretados = new Map();
    const pulso = (baja, id, e) => { if (op.pulso) op.pulso(baja, id, e); };
    const quitar = [];
    const oye = (el, ev, f, o) => { el.addEventListener(ev, f, o); quitar.push(() => el.removeEventListener(ev, f, o)); };

    /* El botón bajo el dedo, o el más cercano: entre dos botones no hay
       zona muerta. */
    function cercano(e, solo) {
      let mejor = null, dist = 16;
      for (const b of pad.querySelectorAll('button[data-a]')) {
        const r = b.getBoundingClientRect();
        if (!r.width) continue;
        const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        if (d === 0) return b;
        if (!solo && d < dist) { dist = d; mejor = b; }
      }
      return mejor;
    }
    const sigue = a => [...apretados.values()].some(x => x.a === a && x.vale);
    function aprieta(e, b) {
      const a = b.dataset.a, vale = op.activo();
      apretados.set(e.pointerId, { a, b, vale });
      b.classList.add('ap');
      if (!vale) return;
      pulso(true, 'tactil-' + a, e);
      vibra(a === 'caer' ? 'caer' : 'toque');
      if (a === 'blando') { mando.blando = true; return; }
      if (LATERAL[a]) { mando.lado = LATERAL[a]; mando.t = 0; mando.repite = false; }
      op.accion(a);
    }
    function suelta(e) {
      const x = apretados.get(e.pointerId);
      if (!x) return;
      apretados.delete(e.pointerId);
      if (![...apretados.values()].some(y => y.b === x.b)) x.b.classList.remove('ap');
      if (!x.vale) return;
      pulso(false, 'tactil-' + x.a, e);
      if (x.a === 'blando') { if (!sigue('blando')) mando.blando = false; }
      else if (LATERAL[x.a] && mando.lado === LATERAL[x.a]) {
        /* Con los dos apretados, al soltar uno sigue el otro. */
        const otro = x.a === 'izq' ? 'der' : 'izq';
        mando.lado = sigue(otro) ? LATERAL[otro] : 0; mando.t = 0; mando.repite = false;
      }
    }
    oye(pad, 'pointerdown', e => {
      if (e.button > 0) return;
      const b = cercano(e);
      if (!b) return;
      e.preventDefault();
      if (op.alTocar) op.alTocar();
      try { pad.setPointerCapture(e.pointerId); } catch (_) { /* sin captura igual sirve */ }
      aprieta(e, b);
    });
    /* Pasar el pulgar de ◀ a ▶ (o a ▼) sin levantarlo, como en una cruceta. */
    oye(pad, 'pointermove', e => {
      const x = apretados.get(e.pointerId);
      if (!x || !x.b.closest('.tp-mueve')) return;
      const b = cercano(e, true);
      if (!b || b === x.b || !b.closest('.tp-mueve')) return;
      suelta(e); aprieta(e, b);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) oye(pad, ev, suelta);
    /* iOS: una pulsación larga seleccionaba el botón o abría el menú, que se
       quedaba con el dedo, y la pieza seguía corriendo. */
    oye(pad, 'touchstart', e => e.preventDefault(), { passive: false });
    for (const ev of ['contextmenu', 'selectstart']) oye(pad, ev, e => e.preventDefault());

    /* ---------- los gestos sobre el pozo ---------- */
    const caja = () => op.pozo().getBoundingClientRect();
    const gestos = crearGestos({
      celda: () => caja().width / 10, centro: () => { const r = caja(); return r.left + r.width / 2; },
      sensibilidad: () => lee().arrastre,
      mueve(d) { if (!op.activo() || !op.cabe(d)) return false; op.accion(d < 0 ? 'izq' : 'der'); return true; },
      gira(d) { if (op.activo()) { vibra('toque'); op.accion(d > 0 ? 'gira' : 'contragira'); } },
      blando(si) { mando.blando = si && op.activo(); },
      caer() { if (op.activo()) { vibra('caer'); op.accion('caer'); } },
      guarda() { if (op.activo()) { vibra('toque'); op.accion('guarda'); } }
    });
    const valen = e => lee().modo !== 'botones' && op.activo() && (!op.vale || op.vale(e)) && !(op.ignora && e.target.closest && e.target.closest(op.ignora));
    oye(zona, 'pointerdown', e => {
      if (e.pointerType === 'mouse' || !valen(e)) return;
      e.preventDefault();
      if (op.alTocar) op.alTocar();
      pulso(true, 'gesto-' + e.pointerId, e);
      gestos.baja(e.pointerId, e.clientX, e.clientY, e.timeStamp);
    });
    oye(win, 'pointermove', e => { if (gestos.tiene(e.pointerId)) gestos.mueve(e.pointerId, e.clientX, e.clientY, e.timeStamp); });
    oye(win, 'pointerup', e => {
      if (!gestos.tiene(e.pointerId)) return;
      pulso(false, 'gesto-' + e.pointerId, e);
      gestos.sube(e.pointerId, e.clientX, e.clientY, e.timeStamp);
    });
    oye(win, 'pointercancel', e => { if (gestos.tiene(e.pointerId)) { pulso(false, 'gesto-' + e.pointerId, e); gestos.cancela(e.pointerId); } });
    /* Sin esto el navegador hace scroll, zoom de doble toque o selecciona. */
    oye(zona, 'touchstart', e => { if (valen(e) && e.cancelable) e.preventDefault(); }, { passive: false });

    /* Red de seguridad: sin dedos en la pantalla nada sigue apretado. */
    function sueltaTodo() {
      for (const [id, x] of [...apretados]) suelta({ pointerId: id, timeStamp: win.performance.now(), isTrusted: true, a: x.a });
      gestos.limpia();
    }
    oye(doc, 'touchend', e => { if (!e.touches.length && apretados.size) sueltaTodo(); });
    oye(doc, 'touchcancel', e => { if (!e.touches.length) sueltaTodo(); });
    oye(win, 'blur', sueltaTodo);
    oye(doc, 'visibilitychange', () => { if (doc.hidden) sueltaTodo(); });

    function pinta() {
      const c = lee();
      pad.classList.toggle('zurda', c.mano === 'zurda');
      pad.classList.toggle('tp-sin', c.modo === 'gestos');
      if (op.alCambiar) op.alCambiar(c);
    }
    let pistaEl = null;
    const api = {
      paso: t => gestos.paso(t),
      corta: () => gestos.corta(),
      suelta: sueltaTodo,
      conBotones: () => lee().modo !== 'gestos',
      panel: (alCerrar, acomodar) => abrePanel(doc, pinta, alCerrar, acomodar),
      /* La batalla suma el botón del objetivo, con el nombre de a quién. */
      objetivo(si, nombre, color) {
        pad.classList.toggle('elo', !!si);
        const t = pad.querySelector('[data-obj]');
        if (nombre !== undefined && t.textContent !== nombre) { t.textContent = nombre; t.setAttribute('translate', 'no'); }
        if (color !== undefined) pad.style.setProperty('--obj', color || '#ffd23f');
      },
      /* Las primeras partidas, los gestos se recuerdan durante la cuenta. */
      pista(host) {
        const c = lee();
        api.sinPista();
        if (c.modo === 'botones' || c.vistas >= 3) return;
        c.vistas++; guarda();
        pistaEl = doc.createElement('div'); pistaEl.className = 'tp-pista'; pistaEl.innerHTML = listaGestos();
        host.appendChild(pistaEl);
      },
      sinPista() { if (pistaEl) { pistaEl.remove(); pistaEl = null; } },
      destruir() { sueltaTodo(); api.sinPista(); for (const f of quitar.splice(0)) f(); }
    };
    pinta();
    return api;
  }

  /* La hoja de ajustes. Cada cambio se guarda y se ve al momento.
     `acomodar`: si está, la hoja ofrece mover y estirar los bloques. */
  function abrePanel(doc, alCambiar, alCerrar, acomodar) {
    ponEstilo();
    const GRUPOS = [
      ['modo', 'Cómo jugar', { ambos: 'Botones y gestos', botones: 'Solo botones', gestos: 'Solo gestos' }],
      ['arrastre', 'Arrastre', { lenta: 'Preciso', normal: 'Normal', rapida: 'Rápido' }],
      ['mano', 'Girar y soltar', { diestra: 'Con la derecha', zurda: 'Con la izquierda' }]
    ];
    if (hayVibra()) GRUPOS.push(['vibra', 'Vibración', { si: 'Sí', no: 'No' }]);
    const capa = doc.createElement('div');
    capa.className = 'tp-capa'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Controles táctiles');
    capa.innerHTML = `<div class="tp-hoja"><h2>Controles táctiles</h2>` +
      (typeof acomodar === 'string' ? `<p class="tp-nota">${acomodar}</p>` : acomodar ? `<button type="button" class="tp-acomodar"><b>🎛 Acomodar pantalla</b><span>Mueve y estira cada parte a tu gusto</span></button>` : '') +
      GRUPOS.map(([k, t, ops]) => `<fieldset data-g="${k}"><legend>${t}</legend><div class="tp-ops">${Object.entries(ops).map(([v, n]) => `<button type="button" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div></fieldset>`).join('') +
      `<div class="tp-gestos">${listaGestos()}</div><button type="button" class="tp-listo">Listo</button></div>`;
    const pinta = () => {
      const c = lee();
      for (const b of capa.querySelectorAll('[data-k]')) b.setAttribute('aria-pressed', String(c[b.dataset.k] === b.dataset.v));
      capa.querySelector('.tp-gestos').hidden = capa.querySelector('[data-g=arrastre]').hidden = c.modo === 'botones';
      capa.querySelector('.tp-gestos').style.display = c.modo === 'botones' ? 'none' : '';
      capa.querySelector('[data-g=mano]').hidden = c.modo === 'gestos';
    };
    /* `sigue`: se cierra para abrir el editor de la pantalla. */
    const cierra = sigue => { doc.removeEventListener('keydown', tecla, true); capa.remove(); if (alCerrar) alCerrar(sigue === true); };
    const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierra(); } };
    capa.addEventListener('click', e => {
      if (e.target === capa || e.target.closest('.tp-listo')) return cierra();
      if (e.target.closest('.tp-acomodar')) { cierra(true); return acomodar(); }
      const b = e.target.closest('[data-k]');
      if (!b) return;
      lee()[b.dataset.k] = b.dataset.v; guarda(); pinta();
      if (b.dataset.k === 'vibra') vibra('toque');
      if (alCambiar) alCambiar();
    });
    doc.addEventListener('keydown', tecla, true);
    pinta(); doc.body.appendChild(capa);
    capa.querySelector('.tp-listo').focus({ preventScroll: true });
    /* Dentro de una página con marco alto (tableta), la hoja a la vista. */
    capa.querySelector('.tp-hoja').scrollIntoView({ block: 'nearest' });
    return { cierra };
  }

  return { reparte, medidas, pintaCajas, crearGestos, cabeAlLado, limpiaCfg, DEFECTO, PASOS_SEG, crear, abrePanel, vibra, ajustes: () => Object.assign({}, lee()) };
});
