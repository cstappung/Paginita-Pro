/* Acomodar la pantalla del Tetris en el celular: cada bloque a la vista (el
   pozo, la guardada, las siguientes, los datos, los rivales, la barra y los
   tres grupos de botones) se arrastra para moverlo y se tira de una esquina
   para estirarlo. Cada teléfono guarda lo suyo.

   En PC ya existe algo parecido (mesa.js), pero no sirve aquí: allá los
   bloques se agrandan enteros, como una foto, y en un teléfono hace falta
   poder dejar un botón ancho y bajo, o las siguientes en fila. Por eso aquí
   cada bloque es un rectángulo libre y su contenido se reacomoda dentro
   (`data-dir`: fila o columna). Solo el pozo conserva su forma, 1 × 2.

   Lo guardado son fracciones de la pantalla (0 a 1), no píxeles: si el
   navegador muestra su barra y queda menos alto, todo se achica parejo y lo
   que no se tocaba sigue sin tocarse.

   Quien no acomodó nada no pasa por aquí: manda el reparto automático
   (tactil.js, `reparte`), y el editor parte de medir ese reparto.

   Es solo pantalla: nada de esto entra en la partida ni en su prueba.
   La mitad de arriba es aritmética pura (tests/tetris-tactil.test.cjs). */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else raiz.TetrisAcomodo = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const acota = (v, a, b) => Math.max(a, Math.min(b, v));
  const red = v => Math.round(v * 1e4) / 1e4;
  /* El marco del pozo: 4 px por lado alrededor del lienzo. */
  const MARCO = 8;
  const par = v => Math.max(2, Math.floor(v / 2) * 2);

  /* De píxeles a lo que se guarda. */
  function aFraccion(r, W, H) {
    const f = { x: red(r.x / W), y: red(r.y / H), w: red(r.w / W), h: red(r.h / H) };
    if (r.oculto) f.oculto = true;
    return f;
  }
  /* Lo guardado se lee con desconfianza (lo puede haber tocado cualquiera, o
     ser de una versión con otros bloques): si falta uno o hay un número raro,
     se descarta entero y manda el reparto automático. `defs[id].fijo`: el
     bloque no se puede esconder (sin pozo o sin pausa no se juega). */
  function limpia(g, ids, defs) {
    if (!g || typeof g !== 'object') return null;
    const r = {};
    for (const b of ids) {
      const p = g[b];
      if (!p || ![p.x, p.y, p.w, p.h].every(Number.isFinite)) return null;
      const w = acota(p.w, 0.05, 1), h = acota(p.h, 0.03, 1);
      r[b] = { x: acota(p.x, 0, 1 - w), y: acota(p.y, 0, 1 - h), w, h };
      if (p.oculto === true && !defs[b].fijo) r[b].oculto = true;
    }
    return r;
  }
  /* Lo guardado, puesto en una pantalla de W × H. El pozo queda centrado en
     su rectángulo, con el mayor 1 × 2 que quepa. */
  function coloca(g, W, H, defs) {
    const c = {};
    for (const b in g) {
      const p = g[b], r = { x: p.x * W, y: p.y * H, w: p.w * W, h: p.h * H };
      if (defs[b] && defs[b].pozo) {
        const pw = par(Math.min(r.w - MARCO, (r.h - MARCO) / 2) + 0.51), w = pw + MARCO, h = pw * 2 + MARCO;
        r.x = acota(r.x + (r.w - w) / 2, 0, Math.max(0, W - w)); r.y = acota(r.y + (r.h - h) / 2, 0, Math.max(0, H - h)); r.w = w; r.h = h;
      }
      if (p.oculto) r.oculto = true;
      c[b] = r;
    }
    return c;
  }
  const mueve = (r, x, y, W, H) => Object.assign({}, r, { x: acota(x, 0, Math.max(0, W - r.w)), y: acota(y, 0, Math.max(0, H - r.h)) });
  /* Tirar de una esquina («no», «ne», «so», «se»): la contraria se queda
     quieta. `min` = [ancho, alto] mínimos. */
  function estira(r, esquina, dx, dy, W, H, def) {
    const [mw, mh] = def.min, der = esquina[1] === 'e', aba = esquina[0] === 's';
    const x1 = r.x + r.w, y1 = r.y + r.h, tw = der ? W - r.x : x1, th = aba ? H - r.y : y1;
    let w, h;
    if (def.pozo) {
      const pw0 = r.w - MARCO, pw = par(acota(pw0 + ((der ? dx : -dx) + (aba ? dy : -dy) * 2) / 5, mw - MARCO, Math.min(tw - MARCO, (th - MARCO) / 2)));
      w = pw + MARCO; h = pw * 2 + MARCO;
    } else {
      w = acota(r.w + (der ? dx : -dx), Math.min(mw, tw), tw);
      h = acota(r.h + (aba ? dy : -dy), Math.min(mh, th), th);
    }
    return Object.assign({}, r, { x: der ? r.x : x1 - w, y: aba ? r.y : y1 - h, w, h });
  }
  /* Los botones cambian de mano: el mismo sitio, visto en un espejo. */
  function espejo(g, ids) {
    for (const b of ids) if (g[b]) g[b].x = red(Math.max(0, 1 - g[b].x - g[b].w));
    return g;
  }
  /* El imán: arrima un borde (o el centro) a los de los demás bloques. */
  function iman(ini, tam, lineas, tope) {
    let mejor = null;
    for (const l of lineas) for (const o of tam ? [0, tam / 2, tam] : [0]) {
      const d = l - (ini + o);
      if (Math.abs(d) <= tope && (!mejor || Math.abs(d) < Math.abs(mejor.d))) mejor = { d, l };
    }
    return mejor;
  }
  /* Hacia dónde se ordena lo de dentro según la forma que le dieron. */
  const direccion = (r, def) => !def.dir ? '' : r.w > r.h * def.dir[0] ? 'fila' : r.h > r.w * def.dir[1] ? 'col' : '';

  /* Los bloques del Tetris. La batalla del Club y la sala usan los mismos, y
     el mismo arreglo guardado: lo que se acomoda en una vale en la otra.
     `els`: { id: () => elemento } de cada pantalla. */
  const CLAVE = 'jg.tetris.acomodo';
  const DEFS = {
    pozo: { nombre: 'Pozo', min: [108, 208], fijo: true, pozo: true },
    barra: { nombre: 'Barra', min: [200, 40], fijo: true, dir: [3.2, 99] },
    guarda: { nombre: 'Guardada', min: [44, 46] },
    cola: { nombre: 'Siguientes', min: [44, 46] },
    datos: { nombre: 'Datos', min: [48, 40], dir: [3, 1], base: { x: .3, y: .2, w: .3, h: .14 } },
    rivales: { nombre: 'Rivales', min: [52, 78], dir: [.95, 99] },
    batalla: { nombre: 'Registro', min: [120, 24], base: { x: .2, y: .6, w: .6, h: .1 } },
    mueve: { nombre: 'Mover', min: [88, 48], fijo: true, dir: [3, 1.9] },
    medio: { nombre: 'Guardar', min: [44, 44], dir: [1.15, 99] },
    gira: { nombre: 'Girar y soltar', min: [88, 48], fijo: true, dir: [3, 1.9] }
  };
  const bloques = els => { const r = {}; for (const b in DEFS) r[b] = Object.assign({ el: els[b] }, DEFS[b]); return r; };
  const ids = (elo, botones) => ['pozo', 'barra', 'guarda', 'cola', 'datos', ...(elo ? ['rivales', 'batalla'] : []), ...(botones ? ['mueve', 'medio', 'gira'] : [])];
  /* Un arreglo por modo, por cómo se sostiene el teléfono y con o sin botones. */
  const cual = (elo, lado, botones) => `${elo ? 'elo' : 'solo'}-${lado ? 'lado' : 'pie'}${botones ? '' : '-gestos'}`;

  /* ================= de aquí abajo, el DOM ================= */
  let conEstilo = false;
  function ponEstilo() {
    if (conEstilo) return; conEstilo = true;
    const s = document.createElement('style');
    s.textContent = `
.ta-capa{position:absolute;inset:0;z-index:60;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;background:linear-gradient(#2fd3e814 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#2fd3e814 1px,transparent 1px) 0 0/24px 24px}
.ta-b{position:absolute;box-sizing:border-box;border:1.5px dashed #ffffff8c;border-radius:10px;touch-action:none;cursor:move}
.ta-b.sel{border:2px solid #2fd3e8;background:#2fd3e81f}
.ta-b.oculto{border-color:#ff8a98;background:#ff4a5e14}
.ta-b>span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:calc(100% + 6px);box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;padding:3px 7px;border-radius:999px;background:#060a14e6;color:#fff;font:700 11px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;white-space:nowrap;pointer-events:none}
.ta-b:not(.oculto)>span{display:none}
.ta-b.oculto>span{text-decoration:line-through;color:#ffb3bd}
.ta-b i{display:none;position:absolute;z-index:5;width:30px;height:30px;touch-action:none}
.ta-b.sel i{display:block}
.ta-b i::after{content:"";position:absolute;inset:7px;border-radius:5px;background:#2fd3e8;border:2px solid #06121a}
.ta-b i[data-c=no]{left:-15px;top:-15px}.ta-b i[data-c=ne]{right:-15px;top:-15px}.ta-b i[data-c=so]{left:-15px;bottom:-15px}.ta-b i[data-c=se]{right:-15px;bottom:-15px}
.ta-g{position:absolute;opacity:0;background:#ff4fa3;pointer-events:none}.ta-g.v{top:0;bottom:0;width:1px}.ta-g.h{left:0;right:0;height:1px}
.ta-panel{position:absolute;z-index:8;box-sizing:border-box;width:min(268px,92%);padding:10px 12px 12px;border-radius:16px;border:1px solid #2fd3e8;background:#0c1322f7;box-shadow:0 16px 40px #000c;color:#e9edf5;font:13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .15s}
.ta-capa.moviendo .ta-panel{opacity:.12;pointer-events:none}
.ta-asa{display:flex;align-items:center;gap:8px;margin:-10px -12px 0;padding:10px 12px 6px;cursor:move;touch-action:none}
.ta-asa b{font-size:14px}.ta-asa small{flex:1;color:#8ff6ff;font-size:11px}.ta-asa::after{content:"⠿";color:#8fa0bb;font-size:18px;line-height:1}
.ta-panel p{margin:0 0 8px;color:#a9b7cf;font-size:12px}
.ta-panel .ta-sel{margin:0}.ta-sel b{color:#8ff6ff}
.ta-fila{display:flex;gap:6px;margin-top:6px}
.ta-panel button{flex:1 1 0;min-width:0;min-height:44px;margin:0;padding:4px 6px;border-radius:11px;border:1px solid #31405e;background:#16203a;color:#e9edf5;font:700 13px/1.15 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:none;cursor:pointer}
.ta-panel button:disabled{opacity:.4}
.ta-panel button.si{background:#2fd3e8;border-color:#2fd3e8;color:#06121a}
.ta-panel button:focus-visible{outline:2px solid #fff;outline-offset:1px}`;
    (document.head || document.documentElement).appendChild(s);
  }

  /* op:
       host()     el elemento que llena la pantalla del juego; los bloques se
                  colocan (absolute) respecto de él
       bloques    { id: {el(), nombre, min:[ancho, alto], fijo, pozo, dir:[f, c], base} }
                  `dir`: más ancho que f veces el alto va en fila, más alto
                  que c veces el ancho en columna. `base`: dónde aparece (en
                  fracciones) un bloque que el reparto automático no muestra
       ids()      los bloques de este modo
       cual()     el nombre de este arreglo («elo-pie»): hay uno por modo y
                  por cómo se sostiene el teléfono
       titulo()   para quién es, en palabras
       aplica()   volver a repartir la pantalla (llama a `pon`)
       alAbrir(), alCerrar()
       clave      el sitio en localStorage */
  function crear(op) {
    const defs = op.bloques;
    let todo = {}, ed = null, capa = null, puestos = false;
    try { todo = JSON.parse(localStorage.getItem(op.clave) || '{}') || {}; } catch (_) { todo = {}; }
    if (typeof todo !== 'object') todo = {};
    const escribe = () => { try { localStorage.setItem(op.clave, JSON.stringify(todo)); } catch (_) { /* sin almacén, dura hasta cerrar */ } };
    const guardado = k => limpia(todo[k], op.ids(), defs);
    const copia = g => g ? JSON.parse(JSON.stringify(g)) : null;

    /* Pone cada bloque en su sitio y devuelve los rectángulos, o null si
       manda el reparto automático (y entonces deja todo limpio). */
    function pon(W, H) {
      const k = op.cual();
      if (ed && ed.clave !== k) gira(k);
      /* Al entrar desde el menú la pantalla todavía está creciendo: mientras
         nadie haya movido nada, cada tamaño nuevo se vuelve a medir. */
      if (ed && ed.auto && !ed.atras.length && (ed.W !== W || ed.H !== H)) ed.g = null;
      const g = ed ? ed.g : guardado(k);
      if (ed) { ed.W = W; ed.H = H; }
      if (!g) { if (puestos) quita(); if (ed) { ed.c = null; mideLuego(); } return null; }
      const c = coloca(g, W, H, defs);
      puestos = true;
      for (const b in defs) {
        const el = defs[b].el();
        if (!el) continue;
        const r = c[b];
        if (!r) { limpiaEl(el); continue; }
        el.style.left = r.x.toFixed(1) + 'px'; el.style.top = r.y.toFixed(1) + 'px';
        el.style.width = r.w.toFixed(1) + 'px'; el.style.height = r.h.toFixed(1) + 'px';
        el.dataset.dir = direccion(r, defs[b]);
        /* Lo escondido, al acomodar, se ve tenue para poder recuperarlo. */
        el.style.opacity = ed && r.oculto ? '.25' : '';
        if (r.oculto && !ed) el.style.setProperty('display', 'none', 'important'); else el.style.removeProperty('display');
      }
      if (ed) { ed.c = c; pinta(); }
      return c;
    }
    function limpiaEl(el) {
      for (const p of ['left', 'top', 'width', 'height', 'opacity', 'display']) el.style.removeProperty(p);
      delete el.dataset.dir;
    }
    function quita() { puestos = false; for (const b in defs) { const el = defs[b].el(); if (el) limpiaEl(el); } }

    /* Dónde dejó cada bloque el reparto automático: de ahí parte el editor. */
    function mide() {
      const h = op.host().getBoundingClientRect(), g = {};
      for (const b of op.ids()) {
        const el = defs[b].el(), r = el && el.getBoundingClientRect();
        g[b] = r && r.width > 4 && r.height > 4
          ? aFraccion({ x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height }, h.width, h.height)
          : Object.assign({}, defs[b].base, { oculto: true });
      }
      return limpia(g, op.ids(), defs);
    }
    /* Dos cuadros después: el reparto automático ya está dibujado. Si el marco
       todavía no mide lo que dice la ventana, se espera al siguiente. */
    let porMedir = false;
    function mideLuego() {
      if (porMedir) return; porMedir = true;
      let faltan = 60;
      const ve = () => {
        const h = op.host();
        if (ed && --faltan > 0 && (Math.abs(h.clientWidth - ed.W) > 2 || Math.abs(h.clientHeight - ed.H) > 2)) return requestAnimationFrame(ve);
        porMedir = false;
        if (ed && !ed.g) { ed.g = mide(); ed.auto = true; op.aplica(); }
      };
      requestAnimationFrame(() => requestAnimationFrame(ve));
    }
    /* Girar el teléfono al acomodar: se queda lo hecho y se sigue con el
       arreglo de la otra posición. */
    function gira(k) {
      if (!ed.auto) { todo[ed.clave] = ed.g; escribe(); }
      Object.assign(ed, { clave: k, g: guardado(k), atras: [] }); ed.auto = !ed.g;
      setTimeout(() => { if (ed) { arma(); op.aplica(); } }, 60);
    }

    function edita() {
      if (ed) return;
      ponEstilo();
      if (op.alAbrir) op.alAbrir();
      const k = op.cual(), g = guardado(k);
      ed = { clave: k, g, auto: !g, sel: 'pozo', atras: [], c: null, W: 0, H: 0 };
      arma(); op.aplica();
    }
    function cierra(guardar) {
      if (!ed) return;
      if (guardar) { if (ed.auto) delete todo[ed.clave]; else todo[ed.clave] = ed.g; escribe(); }
      ed = null;
      document.removeEventListener('keydown', tecla, true);
      if (capa) capa.remove(); capa = null;
      if (op.alCerrar) op.alCerrar(guardar);
      op.aplica();
    }
    const anota = () => { ed.atras.push(JSON.stringify({ g: ed.g, auto: ed.auto })); if (ed.atras.length > 60) ed.atras.shift(); };
    function deshace() { const t = ed.g && ed.atras.pop(); if (t) { Object.assign(ed, JSON.parse(t)); op.aplica(); } }
    const cambia = (b, r) => { ed.g[b] = aFraccion(r, ed.W, ed.H); ed.auto = false; pide(); };
    let cuadro = 0;
    const pide = () => { if (!cuadro) cuadro = requestAnimationFrame(() => { cuadro = 0; if (ed) op.aplica(); }); };
    const tecla = e => { if (ed && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierra(false); } };

    function arma() {
      if (capa) capa.remove();
      capa = document.createElement('div'); capa.className = 'ta-capa';
      capa.innerHTML = '<div class="ta-g v"></div><div class="ta-g h"></div>' +
        op.ids().map(b => `<div class="ta-b" data-b="${b}" role="group" aria-label="${defs[b].nombre}"><span>${defs[b].nombre}</span>${['no', 'ne', 'so', 'se'].map(c => `<i data-c="${c}"></i>`).join('')}</div>`).join('') +
        `<section class="ta-panel" aria-label="Acomodar pantalla"><div class="ta-asa"><b>🎛 Acomodar</b><small>${op.titulo()}</small></div>` +
        `<p>Arrastra un bloque para moverlo. Tócalo y tira de una esquina para estirarlo.</p><p class="ta-sel">Elegido: <b data-sel></b></p>` +
        `<div class="ta-fila"><button type="button" data-x="ver"></button><button type="button" data-x="deshacer">Deshacer</button><button type="button" data-x="original">Original</button></div>` +
        `<div class="ta-fila"><button type="button" data-x="cancelar">Cancelar</button><button type="button" class="si" data-x="guardar">Guardar</button></div></section>`;
      op.host().appendChild(capa);
      const panel = capa.querySelector('.ta-panel');
      panel.style.left = '50%'; panel.style.top = '46%'; panel.style.transform = 'translate(-50%,-50%)';
      capa.addEventListener('pointerdown', agarra);
      capa.addEventListener('touchstart', e => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false });
      panel.addEventListener('click', e => {
        const x = e.target.closest('[data-x]')?.dataset.x;
        if (!x || !ed || !ed.g) return;
        if (x === 'cancelar') cierra(false);
        else if (x === 'guardar') cierra(true);
        else if (x === 'deshacer') deshace();
        else if (x === 'original') { anota(); ed.g = null; op.aplica(); }
        else if (x === 'ver' && !defs[ed.sel].fijo) { anota(); const p = ed.g[ed.sel]; if (p.oculto) delete p.oculto; else p.oculto = true; ed.auto = false; op.aplica(); }
      });
      document.addEventListener('keydown', tecla, true);
    }

    /* Un dedo a la vez: mueve el bloque, tira de su esquina o corre el panel. */
    let agarrado = null;
    function agarra(e) {
      if (!ed || !ed.c || agarrado !== null || e.button > 0) return;
      const asa = e.target.closest('.ta-asa'), caja = e.target.closest('.ta-b');
      if (!asa && !caja) return;
      e.preventDefault();
      agarrado = e.pointerId;
      const x0 = e.clientX, y0 = e.clientY, b = caja && caja.dataset.b, c = e.target.dataset.c || '';
      const panel = capa.querySelector('.ta-panel'), h = capa.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      if (b) { ed.sel = b; pinta(); }
      const r0 = b && Object.assign({}, ed.c[b]);
      let movio = false;
      const lx = [0, ed.W / 2, ed.W], ly = [0, ed.H / 2, ed.H];
      if (b) for (const o in ed.c) if (o !== b && !ed.c[o].oculto) { const q = ed.c[o]; lx.push(q.x, q.x + q.w / 2, q.x + q.w); ly.push(q.y, q.y + q.h / 2, q.y + q.h); }
      const guia = (ix, iy) => {
        const [v, z] = capa.querySelectorAll('.ta-g');
        v.style.opacity = ix ? 1 : 0; z.style.opacity = iy ? 1 : 0;
        if (ix) v.style.left = ix.l + 'px'; if (iy) z.style.top = iy.l + 'px';
      };
      const alMover = v => {
        if (v.pointerId !== e.pointerId || !ed) return;
        const dx = v.clientX - x0, dy = v.clientY - y0;
        if (!movio) { if (Math.hypot(dx, dy) < 5) return; movio = true; if (b) { anota(); capa.classList.add('moviendo'); } }
        if (asa) {
          panel.style.transform = 'none';
          panel.style.left = acota(pr.left - h.left + dx, 0, Math.max(0, h.width - pr.width)) + 'px';
          panel.style.top = acota(pr.top - h.top + dy, 0, Math.max(0, h.height - pr.height)) + 'px';
          return;
        }
        if (c) {
          let ex = dx, ey = dy, ix = null, iy = null;
          if (!defs[b].pozo) {
            ix = iman((c[1] === 'e' ? r0.x + r0.w : r0.x) + dx, 0, lx, 6); iy = iman((c[0] === 's' ? r0.y + r0.h : r0.y) + dy, 0, ly, 6);
            if (ix) ex += ix.d; if (iy) ey += iy.d;
          }
          guia(ix, iy); cambia(b, estira(r0, c, ex, ey, ed.W, ed.H, defs[b]));
          return;
        }
        const ix = iman(r0.x + dx, r0.w, lx, 6), iy = iman(r0.y + dy, r0.h, ly, 6);
        guia(ix, iy); cambia(b, mueve(r0, r0.x + dx + (ix ? ix.d : 0), r0.y + dy + (iy ? iy.d : 0), ed.W, ed.H));
      };
      const alSoltar = v => {
        if (v.pointerId !== e.pointerId) return;
        agarrado = null;
        removeEventListener('pointermove', alMover); removeEventListener('pointerup', alSoltar); removeEventListener('pointercancel', alSoltar);
        if (capa) { capa.classList.remove('moviendo'); guia(null, null); }
      };
      addEventListener('pointermove', alMover); addEventListener('pointerup', alSoltar); addEventListener('pointercancel', alSoltar);
    }

    function pinta() {
      if (!capa || !ed || !ed.c) return;
      /* Los chicos van encima de los grandes: así siempre se pueden tocar. */
      const area = b => ed.c[b].w * ed.c[b].h, orden = Object.keys(ed.c).sort((a, b) => area(b) - area(a));
      for (const el of capa.querySelectorAll('.ta-b')) {
        const b = el.dataset.b, r = ed.c[b];
        if (!r) { el.style.display = 'none'; continue; }
        el.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
        el.classList.toggle('sel', b === ed.sel); el.classList.toggle('oculto', !!r.oculto);
      }
      const cajas = [...capa.querySelectorAll('.ta-b')], bien = orden.map(b => cajas.find(el => el.dataset.b === b)).filter(Boolean);
      if (agarrado === null && bien.some((el, i) => el !== cajas[i])) { const panel = capa.querySelector('.ta-panel'); for (const el of bien) capa.insertBefore(el, panel); }
      capa.querySelector('[data-sel]').textContent = defs[ed.sel].nombre;
      const ver = capa.querySelector('[data-x=ver]'), oc = !!(ed.c[ed.sel] && ed.c[ed.sel].oculto);
      ver.textContent = oc ? 'Mostrar' : 'Ocultar'; ver.disabled = !!defs[ed.sel].fijo;
      capa.querySelector('[data-x=deshacer]').disabled = !ed.atras.length;
      capa.querySelector('[data-x=original]').disabled = ed.auto;
    }

    return {
      pon, edita, cierra, quita,
      editando: () => !!ed,
      /* Al cambiar de mano, los botones de cada arreglo guardado se espejan. */
      espeja(ids) { for (const k in todo) if (todo[k] && typeof todo[k] === 'object') espejo(todo[k], ids.filter(b => todo[k][b])); escribe(); }
    };
  }

  return { CLAVE, bloques, ids, cual, limpia, coloca, aFraccion, mueve, estira, espejo, iman, direccion, crear };
});
