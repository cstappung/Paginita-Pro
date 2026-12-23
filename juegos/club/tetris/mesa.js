/* La mesa de Tetris Club: dónde va y de qué tamaño es cada pieza de la
   pantalla (el pozo, la guardada, las siguientes, los datos y, en la Batalla
   ELO, los rivales y la barra de batalla), y el editor para acomodarlas.

   Todo se coloca aquí, también cuando nadie tocó nada: `auto` reparte la
   mesa según el sitio que haya, y lo que la persona acomoda reemplaza eso.
   Los bloques son `position:absolute` con un `transform: scale`, así que
   por dentro miden siempre lo mismo.

   Lo guardado no son píxeles: es la distancia al centro y el tamaño, medidos
   en altos de la mesa. Por eso el mismo arreglo sirve en ventana, a pantalla
   completa y en otro monitor: `coloca` lo escala al alto nuevo, arrima al
   borde lo que no cabe de ancho y, si eso encima dos bloques que estaban
   separados, achica todo parejo hasta que dejen de tocarse.

   Es solo pantalla: nada de aquí entra en la partida ni en su prueba.
   La mitad de arriba es aritmética pura (tests/tetris-mesa.test.cjs). */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else raiz.TetrisMesa = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BLOQUES = ['pozo', 'guarda', 'cola', 'datos', 'rivales', 'batalla'];
  const NOMBRES = { pozo: 'Pozo', guarda: 'Guardada', cola: 'Siguientes', datos: 'Datos', rivales: 'Rivales', batalla: 'Barra de batalla' };
  const SOLO_ELO = { rivales: true, batalla: true };
  /* Cuánto mide cada bloque sin escalar, si todavía no se pudo medir. */
  const NATURAL = { pozo: [332, 652], guarda: [122, 108], cola: [122, 356], datos: [122, 262], rivales: [104, 640], batalla: [700, 104] };
  const HUECO = 14, ESCALA_MIN = 0.35, ESCALA_MAX = 4;
  const acota = (v, a, b) => Math.max(a, Math.min(b, v));
  const delModo = elo => BLOQUES.filter(b => elo || !SOLO_ELO[b]);
  const natural = (nat, b) => (nat && nat[b]) || NATURAL[b];

  /* La mesa que se arma sola: las columnas de siempre, tan grandes como
     quepan. Si falta ancho se achican primero los lados y después el pozo.
     `barra`: si la barra de batalla está a la vista (en el menú no). */
  function auto(W, H, nat, op = {}) {
    const elo = !!op.elo, n = b => natural(nat, b), r = {};
    let y0 = 0;
    if (elo && op.barra) {
      const k = acota(Math.min(W / n('batalla')[0], H / 850), 0.3, 1.7);
      r.batalla = { x: (W - n('batalla')[0] * k) / 2, y: 0, k };
      y0 = n('batalla')[1] * k + 10;
    }
    const h = Math.max(120, H - y0);
    const izq = n('guarda')[1] + HUECO + n('datos')[1];
    let k = Math.min(h / n('pozo')[1], ESCALA_MAX), s, q, hueco, ancho;
    for (let i = 0; i < 200; i++, k *= 0.985) {
      const tope = Math.min(k, h / izq, h / n('cola')[1]);
      hueco = HUECO * Math.min(1.6, k);
      const mide = f => {
        s = Math.min(tope, k * f); q = elo ? Math.min(k * Math.max(f, 0.85), h / n('rivales')[1]) : 0;
        ancho = n('pozo')[0] * k + (Math.max(n('guarda')[0], n('datos')[0]) + n('cola')[0]) * s + 2 * hueco + (elo ? n('rivales')[0] * q + hueco : 0);
        return ancho <= W;
      };
      if (mide(1) || mide(0.9) || mide(0.8) || mide(0.7)) break;
    }
    const lado = Math.max(n('guarda')[0], n('datos')[0]) * s;
    let x = (W - ancho) / 2;
    r.guarda = { x: x + lado - n('guarda')[0] * s, y: y0, k: s };
    r.datos = { x: x + lado - n('datos')[0] * s, y: y0 + (n('guarda')[1] + HUECO) * s, k: s };
    x += lado + hueco;
    r.pozo = { x, y: y0, k };
    x += n('pozo')[0] * k + hueco;
    r.cola = { x, y: y0, k: s };
    x += n('cola')[0] * s + hueco;
    if (elo) r.rivales = { x, y: y0, k: q };
    return r;
  }

  /* Los puntos de partida del editor. Devuelve la mesa colocada (en px),
     con lo que esconde cada una. */
  const PLANTILLAS = [['auto', 'Automática'], ['compacta', 'Compacta'], ['espejo', 'Espejo'], ['lado', 'Todo a un lado'], ['foco', 'Solo lo justo']];
  function plantilla(id, W, H, nat, elo) {
    const n = b => natural(nat, b), op = { elo, barra: true };
    if (id === 'compacta') {
      const a = auto(W * 0.78, H * 0.78, nat, op);
      for (const b in a) { a[b].x += W * 0.11; a[b].y += H * 0.11; }
      return a;
    }
    const a = auto(W, H, nat, op);
    if (id === 'espejo') for (const b in a) a[b].x = W - a[b].x - n(b)[0] * a[b].k;
    if (id === 'lado') {
      /* Guardada y datos cruzan el pozo y quedan pegados a las siguientes. */
      const corre = a.pozo.x - Math.min(a.guarda.x, a.datos.x), k = a.guarda.k, x = a.cola.x - corre;
      a.pozo.x -= corre;
      a.guarda.x = x; a.cola.x = x; a.guarda.y = a.pozo.y;
      a.cola.y = a.pozo.y + (n('guarda')[1] + HUECO) * k;
      a.datos.x = x + Math.max(n('guarda')[0], n('cola')[0]) * k + HUECO * Math.min(1.6, a.pozo.k); a.datos.y = a.pozo.y;
    }
    if (id === 'foco') {
      a.datos.oculto = true;
      const mitad = (a.pozo.x + n('pozo')[0] * a.pozo.k / 2) - W / 2;
      if (!elo) for (const b in a) a[b].x -= mitad;
    }
    return a;
  }

  /* De píxeles a lo que se guarda, y su limpieza al leerlo. */
  const red = v => Math.round(v * 1e4) / 1e4;
  function aGuardar(puesto, W, H, nat) {
    const r = {};
    for (const b of BLOQUES) {
      const p = puesto[b];
      if (!p) continue;
      const [w, h] = natural(nat, b);
      r[b] = { x: red((p.x + w * p.k / 2 - W / 2) / H), y: red((p.y + h * p.k / 2 - H / 2) / H), k: red(p.k / H * 1000) };
      if (p.oculto && b !== 'pozo') r[b].oculto = true;
      if (p.acostado) r[b].acostado = true;
      if (p.n) r[b].n = p.n;
    }
    return r;
  }
  function limpia(g, elo) {
    if (!g || typeof g !== 'object') return null;
    const r = {};
    for (const b of delModo(elo)) {
      const p = g[b];
      if (!p || ![p.x, p.y, p.k].every(Number.isFinite)) return null;
      r[b] = { x: acota(p.x, -5, 5), y: acota(p.y, -1, 1), k: acota(p.k, 0.05, 10) };
      if (p.oculto === true && b !== 'pozo') r[b].oculto = true;
      if (p.acostado === true && (b === 'datos' || b === 'cola' || b === 'rivales')) r[b].acostado = true;
      if (b === 'cola' && Number.isInteger(p.n) && p.n >= 1 && p.n <= 5) r[b].n = p.n;
    }
    return r;
  }

  const encima = (a, b) => a.x < b.x + b.w - 1.5 && b.x < a.x + a.w - 1.5 && a.y < b.y + b.h - 1.5 && b.y < a.y + a.h - 1.5;
  function pares(c) {
    const ids = Object.keys(c).filter(b => !c[b].oculto), r = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (encima(c[ids[i]], c[ids[j]])) r.push(ids[i] + '|' + ids[j]);
    return r;
  }
  /* Lo guardado, puesto en una mesa de W × H. Lo que la persona encimó a
     propósito se respeta; lo que solo se encima por falta de ancho, no. */
  function coloca(g, W, H, nat) {
    const arma = (u, libre) => {
      const c = {};
      for (const b in g) {
        const p = g[b], [w0, h0] = natural(nat, b);
        let k = p.k * u / 1000;
        if (!libre) k = Math.min(k, W / w0, H / h0);
        const w = w0 * k, h = h0 * k;
        let x = W / 2 + p.x * u - w / 2, y = H / 2 + p.y * u - h / 2;
        if (!libre) { x = acota(x, 0, Math.max(0, W - w)); y = acota(y, 0, Math.max(0, H - h)); }
        c[b] = Object.assign({}, p, { x, y, k, w, h });
      }
      return c;
    };
    const suyos = new Set(pares(arma(H, true)));
    let c;
    for (let u = H; u > H * 0.15; u *= 0.98) {
      c = arma(u, false);
      if (pares(c).every(p => suyos.has(p))) break;
    }
    return c;
  }

  /* El imán del editor: arrima el borde o el centro de `m` (en un eje) a los
     de los demás. `lineas` son posiciones; devuelve el ajuste y la línea. */
  function iman(ini, tam, lineas, tope) {
    let mejor = null;
    for (const l of lineas) for (const o of [0, tam / 2, tam]) {
      const d = l - (ini + o);
      if (Math.abs(d) <= tope && (!mejor || Math.abs(d) < Math.abs(mejor.d))) mejor = { d, l };
    }
    return mejor;
  }

  /* ================= de aquí abajo, el DOM ================= */
  const ANCHO_MIN = 560;   // con menos, las columnas de siempre (style.css)
  function crear(op) {
    const $ = id => document.getElementById(id), doc = document.documentElement;
    const mesa = $('mesa'), centro = mesa.parentElement;
    const el = { pozo: mesa.querySelector('.tt-pozo'), guarda: mesa.querySelector('.tt-guarda'), cola: mesa.querySelector('.tt-sig'), datos: mesa.querySelector('.tt-datos'), rivales: $('rivales'), batalla: $('batalla') };
    let todo = {};
    try { const t = JSON.parse(localStorage.getItem(op.clave) || '{}') || {}; todo = { solo: limpia(t.solo, false), elo: limpia(t.elo, true) }; } catch (_) { todo = {}; }
    const guarda = () => { try { localStorage.setItem(op.clave, JSON.stringify({ v: 1, solo: todo.solo || undefined, elo: todo.elo || undefined })); return true; } catch (_) { return false; } };
    const grupo = () => op.elo() ? 'elo' : 'solo';
    let activa = false, W = 0, H = 0, nat = {}, puesto = null, ed = null;

    const actual = () => ed ? ed.g : todo[grupo()] || null;
    const cola = () => { const c = activa && actual()?.cola; return { n: c && c.n || 5, acostada: !!(c && c.acostado) }; };

    /* El alto de la mesa. A pantalla completa, lo que dejan la cabecera y el
       pie. En ventana el marco crece con su contenido, así que se mide la
       ventana de arriba: lo que se ve de una vez, sin la cabecera del sitio. */
    function mideAlto() {
      if (doc.classList.contains('tt-pleno')) { mesa.style.height = ''; return mesa.clientHeight; }
      let v = innerHeight;
      try { v = window.top.innerHeight; } catch (_) { /* otra página nos enmarca */ }
      const tactil = matchMedia('(pointer:coarse)').matches ? 66 : 0;
      const h = Math.round(acota(v - 96 - tactil, 300, 1200));
      mesa.style.height = h + 'px';
      return h;
    }
    function mideNatural() {
      const r = {};
      for (const b of BLOQUES) if (el[b] && el[b].offsetWidth && el[b].offsetHeight) r[b] = [el[b].offsetWidth, el[b].offsetHeight];
      return r;
    }
    function forma(g) {
      for (const b of BLOQUES) {
        el[b].classList.toggle('acostado', !!(g && g[b] && g[b].acostado));
        el[b].classList.toggle('tt-oculto', !!(g && g[b] && g[b].oculto));
      }
      op.alFormar?.(cola());
    }
    function suelta() {
      activa = false; doc.classList.remove('tt-mesa'); mesa.style.height = '';
      for (const b of BLOQUES) { el[b].style.transform = ''; el[b].classList.remove('acostado', 'tt-oculto'); }
      op.alFormar?.(cola()); op.alEscalar?.(1, 1);
    }
    function ajusta() {
      const ancho = centro.clientWidth;
      const cabe = ancho >= ANCHO_MIN && !doc.classList.contains('club-inm');
      if (!cabe) { if (ed) cierra(false); if (activa || puesto === null) { puesto = {}; suelta(); } return; }
      activa = true; doc.classList.add('tt-mesa');
      const g = actual();
      forma(g);
      W = mesa.clientWidth; H = mideAlto(); nat = Object.assign({}, nat, mideNatural());
      if (!W || !H) return;
      puesto = g ? coloca(g, W, H, nat) : auto(W, H, nat, { elo: op.elo(), barra: !el.batalla.hidden });
      for (const b in puesto) {
        const p = puesto[b];
        el[b].style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${p.k.toFixed(4)})`;
      }
      /* En ventana, si el ancho manda, no se deja un vacío bajo el juego. */
      if (!ed && !doc.classList.contains('tt-pleno')) {
        let abajo = 0;
        for (const x in puesto) if (!puesto[x].oculto) abajo = Math.max(abajo, puesto[x].y + natural(nat, x)[1] * puesto[x].k);
        mesa.style.height = Math.ceil(Math.min(H, abajo)) + 'px';
      }
      op.alEscalar?.(puesto.pozo.k, Math.max(puesto.cola.k, puesto.guarda.k));
      if (ed) pintaEditor();
    }

    /* ---------- el editor ---------- */
    let panel = null, asas = null, guias = null;
    function edita() {
      if (ed) return;
      ajusta();
      if (!activa) return;
      ed = { g: null, sel: 'pozo', atras: [], tocado: false };
      op.alAbrir?.();
      doc.classList.add('tt-editando');
      const g = todo[grupo()];
      ed.g = g ? JSON.parse(JSON.stringify(g)) : null;
      if (!ed.g) { nat = Object.assign({}, nat, mideNatural()); W = mesa.clientWidth; H = mideAlto(); ed.g = aGuardar(auto(W, H, nat, { elo: op.elo(), barra: true }), W, H, nat); }
      ajusta();
      /* Lo que se ve es de donde se parte, también si en esta ventana lo
         guardado tuvo que achicarse. */
      ed.g = aGuardar(puesto, W, H, nat);
      ed.auto = !g;
      arma(); ajusta();
      asas.querySelector('[data-b=pozo]').focus({ preventScroll: true });
      setTimeout(aLaVista, 120);
    }
    function cierra(guardar) {
      if (!ed) return;
      if (guardar) { todo[grupo()] = ed.auto ? null : ed.g; guarda(); }
      ed = null;
      panel.remove(); asas.remove(); guias.remove(); panel = asas = guias = null;
      doc.classList.remove('tt-editando');
      op.alCerrar?.(guardar);
      ajusta();
    }
    const copia = () => JSON.stringify({ g: ed.g, auto: ed.auto });
    /* Un paso que se puede deshacer; los de una misma tanda (teclas, rueda,
       deslizador) se juntan en uno. */
    let tanda = '', tandaT = 0;
    function anota(cual) {
      const t = performance.now();
      if (cual && cual === tanda && t - tandaT < 900) { tandaT = t; return; }
      tanda = cual || ''; tandaT = t;
      ed.atras.push(copia()); if (ed.atras.length > 60) ed.atras.shift();
    }
    function pon(b, x, y, k) {
      const [w, h] = natural(nat, b);
      k = acota(k, ESCALA_MIN, Math.min(ESCALA_MAX, W / w, H / h));
      const p = Object.assign({}, puesto[b], { k, x: acota(x, 0, Math.max(0, W - w * k)), y: acota(y, 0, Math.max(0, H - h * k)) });
      ed.g[b] = aGuardar({ [b]: p }, W, H, nat)[b]; ed.auto = false;
      ajusta();
    }
    function escala(b, k) {
      const p = puesto[b], [w, h] = natural(nat, b);
      k = acota(k, ESCALA_MIN, Math.min(ESCALA_MAX, W / w, H / h));
      pon(b, p.x + w * (p.k - k) / 2, p.y + h * (p.k - k) / 2, k);
    }
    /* Cambiar la forma (acostado, cuántas siguientes) cambia lo que mide. */
    function cambia(b, que) {
      anota();
      const p = puesto[b], [w, h] = natural(nat, b), cx = p.x + w * p.k / 2, cy = p.y + h * p.k / 2;
      Object.assign(ed.g[b], que); ed.auto = false;
      forma(ed.g); nat = Object.assign({}, nat, mideNatural());
      const [w1, h1] = natural(nat, b);
      Object.assign(puesto[b], que);
      pon(b, cx - w1 * p.k / 2, cy - h1 * p.k / 2, p.k);
    }
    function deshace() {
      const t = ed.atras.pop(); if (!t) return;
      const v = JSON.parse(t); ed.g = v.g; ed.auto = v.auto; tanda = ''; ajusta(); ajusta();
    }
    function usa(id) {
      anota();
      /* Las plantillas parten de los bloques de pie. */
      forma(null); for (const b in ed.g) { delete ed.g[b].acostado; delete ed.g[b].oculto; delete ed.g[b].n; }
      op.alFormar?.(cola());
      nat = Object.assign({}, nat, mideNatural());
      ed.g = aGuardar(plantilla(id, W, H, nat, op.elo()), W, H, nat); ed.auto = id === 'auto';
      ajusta();
    }
    const ACOSTAR = { datos: 1, cola: 1, rivales: 1 };
    function arma() {
      panel = document.createElement('section');
      panel.className = 'tt-ed'; panel.setAttribute('aria-label', 'Acomodar pantalla');
      panel.innerHTML = `<header class="tt-ed-cab"><b>🎛 Acomodar pantalla</b><small>${op.elo() ? 'Para la Batalla ELO' : 'Para Maratón, Sprint y Ultra'}</small></header>` +
        `<p class="tt-ed-ayuda">Arrastra cada bloque para moverlo y tira de una esquina para cambiar su tamaño. Con las flechas se afina.</p>` +
        `<div class="tt-ed-fila" role="group" aria-label="Empezar desde"><span>Empezar desde</span>${PLANTILLAS.map(([id, t]) => `<button type="button" data-pl="${id}">${t}</button>`).join('')}</div>` +
        `<div class="tt-ed-fila tt-ed-bloques" role="group" aria-label="Bloque elegido"><span>Bloque</span>${delModo(op.elo()).map(b => `<button type="button" data-sel="${b}">${NOMBRES[b]}</button>`).join('')}</div>` +
        `<div class="tt-ed-fila tt-ed-prop"><label class="tt-ed-tam">Tamaño <input type="range" min="${ESCALA_MIN * 100}" max="400" step="1" data-tam><output data-tamv></output></label>` +
        `<label data-si="ver"><input type="checkbox" data-ver> Mostrar</label><label data-si="acostar"><input type="checkbox" data-acostar> A lo ancho</label>` +
        `<label data-si="n">Piezas <select data-n>${[1, 2, 3, 4, 5].map(i => `<option>${i}</option>`).join('')}</select></label></div>` +
        `<div class="tt-ed-fila tt-ed-fin"><button type="button" data-x="deshacer">↶ Deshacer</button><i></i><button type="button" data-x="cancelar">Cancelar</button><button type="button" class="si" data-x="guardar">Guardar</button></div>`;
      centro.parentElement.insertBefore(panel, centro);
      asas = document.createElement('div'); asas.className = 'tt-asas';
      asas.innerHTML = delModo(op.elo()).map(b => `<div class="tt-asa" data-b="${b}" tabindex="0" role="group" aria-label="${NOMBRES[b]}"><span>${NOMBRES[b]}</span>${['no', 'ne', 'so', 'se'].map(c => `<i data-c="${c}"></i>`).join('')}</div>`).join('');
      guias = document.createElement('div'); guias.className = 'tt-guias'; guias.innerHTML = '<i class="v"></i><i class="h"></i>';
      mesa.append(guias, asas);

      panel.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pl) usa(b.dataset.pl);
        else if (b.dataset.sel) { ed.sel = b.dataset.sel; pintaEditor(); }
        else if (b.dataset.x === 'deshacer') deshace();
        else if (b.dataset.x === 'cancelar') cierra(false);
        else if (b.dataset.x === 'guardar') cierra(true);
      });
      panel.querySelector('[data-tam]').addEventListener('input', e => { anota('tam' + ed.sel); escala(ed.sel, e.target.value / 100); });
      panel.querySelector('[data-ver]').addEventListener('change', e => { anota(); if (e.target.checked) delete ed.g[ed.sel].oculto; else ed.g[ed.sel].oculto = true; ed.auto = false; ajusta(); });
      panel.querySelector('[data-acostar]').addEventListener('change', e => cambia(ed.sel, { acostado: e.target.checked || undefined }));
      panel.querySelector('[data-n]').addEventListener('change', e => cambia('cola', { n: +e.target.value }));
      asas.addEventListener('pointerdown', agarra);
      asas.addEventListener('focusin', e => { const a = e.target.closest('.tt-asa'); if (a && ed && ed.sel !== a.dataset.b) { ed.sel = a.dataset.b; pintaEditor(); } });
      asas.addEventListener('wheel', e => {
        const a = e.target.closest('.tt-asa'); if (!a || a.dataset.b !== ed.sel) return;
        e.preventDefault(); anota('rueda' + ed.sel); escala(ed.sel, puesto[ed.sel].k * (e.deltaY < 0 ? 1.03 : 1 / 1.03));
      }, { passive: false });
      /* A pantalla completa el panel flota: se arrastra de su título. */
      panel.querySelector('.tt-ed-cab').addEventListener('pointerdown', e => {
        if (!doc.classList.contains('tt-pleno')) return;
        e.preventDefault();
        const r = panel.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const mueve = v => { panel.style.right = panel.style.bottom = 'auto'; panel.style.left = acota(v.clientX - dx, 0, innerWidth - r.width) + 'px'; panel.style.top = acota(v.clientY - dy, 0, innerHeight - r.height) + 'px'; };
        const fin = () => { removeEventListener('pointermove', mueve); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); };
        addEventListener('pointermove', mueve); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
      });
    }
    function agarra(e) {
      const a = e.target.closest('.tt-asa'); if (!a || e.button) return;
      e.preventDefault();
      const b = a.dataset.b, c = e.target.dataset.c || '', p0 = Object.assign({}, puesto[b]), [w, h] = natural(nat, b), x0 = e.clientX, y0 = e.clientY;
      ed.sel = b; a.focus({ preventScroll: true }); pintaEditor();
      let movio = false;
      try { a.setPointerCapture(e.pointerId); } catch (_) { /* sin captura igual sirve */ }
      const lx = [0, W / 2, W], ly = [0, H / 2, H];
      for (const o in puesto) if (o !== b && !puesto[o].oculto) {
        const q = puesto[o], [ow, oh] = natural(nat, o);
        lx.push(q.x, q.x + ow * q.k / 2, q.x + ow * q.k); ly.push(q.y, q.y + oh * q.k / 2, q.y + oh * q.k);
      }
      const mueve = v => {
        if (v.pointerId !== e.pointerId || !ed) return;
        const dx = v.clientX - x0, dy = v.clientY - y0;
        if (!movio) { if (Math.hypot(dx, dy) < 3) return; movio = true; anota(); }
        if (c) {
          /* Tirar de una esquina: la contraria se queda quieta. */
          const sx = c[1] === 'e' ? 1 : -1, sy = c[0] === 's' ? 1 : -1;
          const tw = sx > 0 ? W - p0.x : p0.x + w * p0.k, th = sy > 0 ? H - p0.y : p0.y + h * p0.k;
          const k = acota(p0.k + (dx * sx * w + dy * sy * h) / (w * w + h * h), ESCALA_MIN, Math.min(ESCALA_MAX, tw / w, th / h));
          pon(b, sx > 0 ? p0.x : p0.x + w * (p0.k - k), sy > 0 ? p0.y : p0.y + h * (p0.k - k), k);
          return;
        }
        let x = p0.x + dx, y = p0.y + dy;
        const ix = v.altKey ? null : iman(x, w * p0.k, lx, 7), iy = v.altKey ? null : iman(y, h * p0.k, ly, 7);
        if (ix) x += ix.d; if (iy) y += iy.d;
        guias.children[0].style.cssText = ix ? `left:${ix.l}px;opacity:1` : ''; guias.children[1].style.cssText = iy ? `top:${iy.l}px;opacity:1` : '';
        pon(b, x, y, p0.k);
      };
      const fin = v => {
        if (v.pointerId !== e.pointerId) return;
        a.removeEventListener('pointermove', mueve); a.removeEventListener('pointerup', fin); a.removeEventListener('pointercancel', fin);
        if (guias) for (const g of guias.children) g.style.cssText = '';
      };
      a.addEventListener('pointermove', mueve); a.addEventListener('pointerup', fin); a.addEventListener('pointercancel', fin);
    }
    function pintaEditor() {
      if (!panel || !asas) return;
      const s = ed.sel;
      for (const a of asas.children) {
        const b = a.dataset.b, p = puesto[b], [w, h] = natural(nat, b);
        a.style.cssText = `left:${p.x}px;top:${p.y}px;width:${w * p.k}px;height:${h * p.k}px`;
        a.classList.toggle('sel', b === s); a.classList.toggle('oculto', !!p.oculto);
      }
      for (const x of panel.querySelectorAll('[data-sel]')) { x.setAttribute('aria-pressed', String(x.dataset.sel === s)); x.classList.toggle('oculto', !!ed.g[x.dataset.sel].oculto); }
      const p = ed.g[s], t = panel.querySelector('[data-tam]'), [w, h] = natural(nat, s), v = Math.round(puesto[s].k * 100);
      t.max = Math.floor(Math.min(ESCALA_MAX, W / w, H / h) * 100);
      if (Math.round(t.value) !== v) t.value = v;
      panel.querySelector('[data-tamv]').textContent = v + ' %';
      const si = (q, on) => { panel.querySelector(`[data-si=${q}]`).hidden = !on; };
      si('ver', s !== 'pozo'); si('acostar', !!ACOSTAR[s]); si('n', s === 'cola');
      panel.querySelector('[data-ver]').checked = !p.oculto;
      panel.querySelector('[data-acostar]').checked = !!p.acostado;
      panel.querySelector('[data-n]').value = String(p.n || 5);
      panel.querySelector('[data-x=deshacer]').disabled = !ed.atras.length;
    }
    document.addEventListener('keydown', e => {
      if (!ed) return;
      if (e.key === 'Escape') { e.preventDefault(); return cierra(false); }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); return deshace(); }
      if (e.target.closest?.('input,select,button')) return;
      const b = ed.sel, p = puesto[b], d = e.shiftKey ? 20 : 2, f = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
      if (f) { e.preventDefault(); anota('flechas' + b); pon(b, p.x + f[0], p.y + f[1], p.k); }
      else if (e.key === '+' || e.key === '-') { e.preventDefault(); anota('mas' + b); escala(b, p.k * (e.key === '+' ? 1.03 : 1 / 1.03)); }
    });

    /* En ventana, la mesa entera a la vista (con el marco ya a su alto nuevo). */
    const aLaVista = () => { if (activa && !doc.classList.contains('tt-pleno')) mesa.scrollIntoView({ block: 'end' }); };
    let pend = 0;
    const luego = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; ajusta(); }); };
    if (window.ResizeObserver) new ResizeObserver(luego).observe(centro);
    addEventListener('resize', luego);
    /* En ventana el marco no se entera de que cambió el alto de la de arriba. */
    try {
      if (window.top !== window) { const t = window.top; t.addEventListener('resize', luego); addEventListener('pagehide', () => t.removeEventListener('resize', luego)); }
    } catch (_) { /* otra página nos enmarca */ }
    /* Los tipos de letra llegan después y cambian lo que mide cada caja. */
    document.fonts?.ready?.then(luego);
    return { ajusta, edita, cierra, cola,
      /* Volver a poner todo (al salir del modo celular, que mide por su cuenta). */
      rehace() { puesto = null; ajusta(); },
      activa: () => activa, editando: () => !!ed, aLaVista: () => setTimeout(aLaVista, 120) };
  }

  return { BLOQUES, NATURAL, PLANTILLAS, auto, plantilla, aGuardar, limpia, coloca, iman, pares, crear };
});
