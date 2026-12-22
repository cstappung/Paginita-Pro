// Controles: clic para seleccionar, arrastrar para seleccionar en grupo, clic derecho para ordenar,
// rueda para zoom, WASD/flechas o botón central para mover la cámara. En pantallas táctiles: tocar
// selecciona; con aldeanos seleccionados, tocar un objetivo da la orden; arrastrar mueve la cámara;
// mantener pulsado y arrastrar selecciona en grupo; doble toque en un aldeano elige a los de su tipo.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World;
  const I = (PK.Input = { keys: {}, box: null, mouse: { x: 0, y: 0, in: false } });
  const G = () => PK.Game, R = () => PK.Render;

  let down = null, pan = null;
  const touches = new Map();
  let pinch = null;
  // Con el dedo: pulsación larga (sin moverse) activa la selección por caja; doble toque sobre un
  // aldeano selecciona a todos los de su tipo que se ven en pantalla.
  const LONG_MS = 450;
  let lastTap = null;
  function clearLong() { if (down && down.lp) { clearTimeout(down.lp); down.lp = 0; } }
  function startLong(d) {
    d.lp = 0;
    if (down !== d || d.moved || touches.size !== 1) return;
    const g = G();
    if (g.placing || PK.Logi.tool || PK.Def.tool || PK.Terr.mode) return;
    d.box = true;
    I.box = { x0: d.x, y0: d.y, x1: d.x, y1: d.y };
    // U4 (Fase 6): mantener pulsado sobre un edificio tuyo y soltar sin arrastrar lo mejora (o lo pone en la cola).
    // Si arrastras, sigue siendo la selección en grupo de siempre.
    const it = R().pick(d.x, d.y);
    if (it && it.k === 'building' && it.o.owner === 'p' && it.o.done && !it.o.def.noUp) d.edif = it.o;
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* sin vibración */ }
  }

  I.init = function (cv) {
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', e => { touches.delete(e.pointerId); pinch = null; clearLong(); down = null; pan = null; I.box = null; });
    cv.addEventListener('pointerenter', () => { I.mouse.in = true; });
    cv.addEventListener('pointerleave', () => { I.mouse.in = false; });
    cv.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', e => { I.keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', () => { I.keys = {}; });
  };

  // Niveles de zoom: 0,5 permite ver una buena parte del mapa grande.
  const ZOOMS = [0.5, 1, 2, 3, 4];
  function zoom(dir, cx, cy) {
    const r = R(), old = r.cam.z, i = ZOOMS.indexOf(old), nz = ZOOMS[U.clamp((i < 0 ? 2 : i) + dir, 0, ZOOMS.length - 1)];
    if (nz === old) return;
    const [wx, wy] = r.screenToWorld(cx, cy);
    r.cam.z = nz;
    const [wx2, wy2] = r.screenToWorld(cx, cy);
    r.cam.x += wx - wx2; r.cam.y += wy - wy2;
    r.clampCam();
  }

  // Rueda: un desplazamiento horizontal (deltaY 0) no es zoom, y el trackpad manda decenas de eventos chicos por
  // gesto: se acumulan hasta ~100 px (un «clic» de rueda) antes de cambiar de nivel, con una pausa entre niveles.
  let ruedaAcum = 0, ruedaT = 0, ruedaZ = 0;
  function onWheel(e) {
    e.preventDefault();
    if (!e.deltaY) return;
    const now = performance.now();
    if (now - ruedaT > 250) ruedaAcum = 0;
    ruedaT = now;
    ruedaAcum += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
    if (Math.abs(ruedaAcum) < 90 || now - ruedaZ < 120) return;
    zoom(ruedaAcum < 0 ? 1 : -1, e.clientX, e.clientY);
    ruedaAcum = 0; ruedaZ = now;
  }

  function onDown(e) {
    if (e.pointerType === 'touch') {
      if (e.isPrimary) { touches.clear(); pinch = null; }
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
        clearLong(); down = null; I.box = null;
      } else {
        clearLong();
        const d = { x: e.clientX, y: e.clientY, touch: true, moved: false, box: false, lp: 0 };
        d.lp = setTimeout(() => startLong(d), LONG_MS);
        down = d;
        // pk-49: con el dedo, el edificio por colocar se arrastra (si el dedo cae sobre él); fuera de él, la cámara
        const gh = R().ghost, rf = G().placing && gh && I.rectFantasma();
        if (rf && e.clientX >= rf.x - 10 && e.clientX <= rf.x + rf.w + 10 && e.clientY >= rf.y - 10 && e.clientY <= rf.y + rf.h + 10) {
          const [tx, ty] = R().screenToTile(e.clientX, e.clientY);
          d.fantasma = { ox: gh.x - tx, oy: gh.y - ty };
        }
      }
      return;
    }
    if (e.button === 1 || (e.button === 0 && I.keys[' '])) { pan = { x: e.clientX, y: e.clientY }; e.preventDefault(); return; }
    if (e.button === 0) down = { x: e.clientX, y: e.clientY };
    if (e.button === 2) rightClick(e.clientX, e.clientY);
  }

  function onMove(e) {
    I.mouse.x = e.clientX; I.mouse.y = e.clientY;
    const r = R();
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      const t = touches.get(e.pointerId);
      const dx = e.clientX - t.x, dy = e.clientY - t.y;
      t.x = e.clientX; t.y = e.clientY;
      if (pinch && touches.size === 2) {
        const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d / pinch.d > 1.35) { zoom(1, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch.d = d; }
        else if (d / pinch.d < 0.74) { zoom(-1, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch.d = d; }
        return;
      }
      if (down && down.box) { I.box = { x0: down.x, y0: down.y, x1: e.clientX, y1: e.clientY }; return; }
      if (down && down.fantasma && G().placing) {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down.moved = true; clearLong(); }
        if (down.moved) { I.dedo = { x: e.clientX, y: e.clientY }; moverFantasma(e.clientX, e.clientY, down.fantasma); }
        return;
      }
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) { down.moved = true; clearLong(); }
      if (down && down.moved) { r.cam.x -= dx / r.cam.z; r.cam.y -= dy / r.cam.z; r.clampCam(); }
      return;
    }
    if (pan) {
      r.cam.x -= (e.clientX - pan.x) / r.cam.z; r.cam.y -= (e.clientY - pan.y) / r.cam.z;
      pan.x = e.clientX; pan.y = e.clientY; r.clampCam();
      return;
    }
    if (down && !down.touch && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5 && !G().placing) {
      I.box = { x0: down.x, y0: down.y, x1: e.clientX, y1: e.clientY };
    }
    if (G().placing) updateGhost(e.clientX, e.clientY);
    toolGhost(e.clientX, e.clientY);
    I.mouse.on = e.target === r.cv; // para recalcular el cartel en I.update
    if (e.target === r.cv) {
      const it = r.pick(e.clientX, e.clientY);
      r.hover = it && it.k !== 'tile' ? it : it && !it.fog && W.inb(it.x, it.y) && W.autopista[W.idx(it.x, it.y)] ? { k: 'calzada', x: it.x, y: it.y } : null; // L5: «Calzada de …»
      PK.UI.hoverInfo(r.hover, e.clientX, e.clientY);
      r.cv.style.cursor = cursorFor(r.hover);
    } else { r.hover = null; PK.UI.hoverInfo(null); }
  }

  function cursorFor(h) {
    if (G().placing) return 'crosshair';
    if (!h) return 'default';
    const units = G().selUnits().length > 0;
    if (units && (h.k === 'node' || h.k === 'poi' || (h.k === 'building' && h.o.owner === 'p'))) return 'pointer';
    return h.k === 'unit' && h.o.owner === 'p' ? 'pointer' : 'default';
  }

  function onUp(e) {
    if (e.pointerType === 'touch') {
      touches.delete(e.pointerId);
      const veniaDePellizco = !!pinch;
      if (touches.size < 2) pinch = null;
      clearLong();
      // Después de pellizcar, el dedo que queda sigue moviendo la cámara (antes no había `down` y no hacía nada).
      if (veniaDePellizco && touches.size === 1) {
        const t = [...touches.values()][0];
        down = { x: t.x, y: t.y, touch: true, moved: true, box: false, lp: 0 };
        return;
      }
      if (down && down.box) {
        const b = I.box;
        if (b && Math.abs(b.x1 - b.x0) > 10 && Math.abs(b.y1 - b.y0) > 10) boxSelect(b, false);
        else if (down.edif && (!b || Math.hypot(b.x1 - b.x0, b.y1 - b.y0) < 14)) mejoraRapida(down.edif);
        I.box = null; down = null;
        return;
      }
      if (down && down.fantasma && down.moved) { I.dedo = null; down = null; PK.UI.refreshPanel(true); return; }
      if (down && !down.moved && e.target === R().cv) tap(e.clientX, e.clientY);
      if (!touches.size) down = null;
      return;
    }
    if (pan && (e.button === 1 || e.button === 0)) { pan = null; return; }
    if (e.button !== 0 || !down) return;
    if (I.box) { boxSelect(I.box, e.shiftKey); I.box = null; down = null; return; }
    down = null;
    if (e.target !== R().cv) return;
    leftClick(e.clientX, e.clientY, e.shiftKey);
  }

  function mejoraRapida(b) {
    const g = G(), c = g.canUpgrade(b);
    g.sel = { type: 'building', id: b.id };
    if (c.ok) { g.upgrade(b); PK.Auto.dequeue(b); PK.UI.toast('Mejorando ' + b.def.name + ' a nivel ' + (b.lvl + 1) + '.', 'good'); }
    else if (b.upg || c.max) PK.UI.toast(c.why, 'info');
    else if (!PK.Auto.queued(b)) PK.Auto.enqueue(b);
    else PK.UI.toast(b.def.name + ' ya está en la cola de obras.', 'info');
    PK.UI.refreshPanel(true);
  }

  function tap(x, y) {
    const g = G();
    if (g.placing || PK.Logi.tool || PK.Def.tool || PK.Terr.mode || I.flagTool || (PK.Asedios && PK.Asedios.herramienta)) { leftClick(x, y, false, true); return; }
    const it = R().pick(x, y);
    const now = performance.now(), prev = lastTap;
    lastTap = { x, y, t: now };
    if (prev && now - prev.t < 350 && Math.hypot(x - prev.x, y - prev.y) < 28 && it && it.k === 'unit' && it.o.owner === 'p') {
      lastTap = null; selectKindOnScreen(it.o.kind); return;
    }
    // Con el dedo no hay Esc ni clic derecho: tocar el suelo vacío suelta lo elegido (antes, con aldeanos elegidos,
    // los mandaba a caminar ahí y no había forma de deseleccionarlos). Tocar otra vez al único aldeano elegido, también.
    // Excepción: a los exploradores sí se los manda a un lugar tocando el suelo (su panel lo dice).
    const selU = g.selUnits();
    if (selU.length && selU.every(u => u.kind === 'scout') && it && it.k === 'tile') { rightClick(x, y); return; }
    if (g.sel && (!it || it.k === 'tile')) { g.sel = null; PK.UI.refreshPanel(true); return; }
    if (it && it.k === 'unit' && it.o.owner === 'p' && g.sel && g.sel.type === 'units' && g.sel.ids.length === 1 && g.sel.ids[0] === it.o.id) { g.sel = null; PK.UI.refreshPanel(true); return; }
    if (g.selUnits().length && it && !(it.k === 'unit' && it.o.owner === 'p')) { rightClick(x, y); return; }
    if (g.sel && g.sel.type === 'building' && it && it.k === 'node' && g.bById.get(g.sel.id) && g.bById.get(g.sel.id).type === 'tc') { rightClick(x, y); return; }
    leftClick(x, y, false);
  }

  function updateGhost(sx, sy) {
    const def = D.BUILD[G().placing.type], [tx, ty] = R().screenToTile(sx, sy);
    ponerFantasma(Math.floor(tx - def.w / 2 + 0.5), Math.floor(ty - def.h / 2 + 0.5));
  }
  function ponerFantasma(x, y) {
    const g = G(), def = D.BUILD[g.placing.type], br = g.placing.barrio;
    // barrio (A7): las casas siguientes se acomodan en la cuadrícula de la primera, con calles de 1 casilla
    if (br) { const px = def.w + 1, py = def.h + 1; x = br.x + Math.round((x - br.x) / px) * px; y = br.y + Math.round((y - br.y) / py) * py; }
    const gh = R().ghost;
    if (gh && gh.x === x && gh.y === y) return;
    R().ghost = { x, y, ok: g.canPlace(g.placing.type, x, y, g.placing.move) };
  }
  I.ponerFantasma = (x, y) => { if (G().placing) { ponerFantasma(x, y); G().placing.armed = true; } };
  function moverFantasma(sx, sy, f) {
    const [tx, ty] = R().screenToTile(sx, sy);
    ponerFantasma(Math.round(tx + f.ox), Math.round(ty + f.oy));
  }
  // El rectángulo de pantalla que ocupa el fantasma (la base y el dibujo del edificio): para tocarlo y arrastrarlo,
  // para poner los botones ✓ ✗ al lado y para que la guía lo resalte.
  I.rectFantasma = function () {
    const g = G(), gh = R().ghost, r = R();
    if (!g.placing || !gh) return null;
    const def = D.BUILD[g.placing.type], spr = PK.Sprites.building(g.placing.type, 'p', 1, null, g.placing.esp);
    const pts = [[gh.x, gh.y], [gh.x + def.w, gh.y], [gh.x, gh.y + def.h], [gh.x + def.w, gh.y + def.h]].map(([a, b]) => { const [wx, wy] = r.iso(a, b); return r.worldToScreen(wx, wy); });
    const [px, py] = r.iso(gh.x, gh.y), a = r.worldToScreen(px - spr.ox, py - spr.oy), b = r.worldToScreen(px - spr.ox + spr.c.width, py - spr.oy + spr.c.height);
    pts.push(a, b);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    return { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 };
  };
  // La parte del mapa que no tapan el panel ni el menú (para empezar en el medio de lo que se ve).
  function areaLibre() {
    let x0 = 0, y0 = 0, x1 = window.innerWidth, y1 = window.innerHeight;
    const tb = document.getElementById('topbar'), pn = document.getElementById('panel'), mn = document.getElementById('menu');
    const rt = tb && tb.getBoundingClientRect(); if (rt && rt.height) y0 = rt.bottom;
    const rp = pn && pn.offsetParent !== null ? pn.getBoundingClientRect() : null;
    // abajo (celular vertical, computador) o a la izquierda a lo alto (celular horizontal)
    if (rp && rp.width && rp.height) { if (rp.top > y1 * 0.35) y1 = Math.min(y1, rp.top); else if (rp.left < x1 / 2) x0 = Math.max(x0, rp.right); }
    const rm = mn && mn.offsetParent !== null ? mn.getBoundingClientRect() : null;
    // una fila abajo (celular vertical) o una columna a la derecha
    if (rm && rm.width && rm.height) { if (rm.width > rm.height && rm.top > y1 * 0.5) y1 = Math.min(y1, rm.top); else if (rm.left > x1 / 2) x1 = Math.min(x1, rm.left); }
    // el diálogo de la guía, si está abajo
    const dg = document.querySelector('#guia .gu-dlg:not(.gu-arriba)'), rd = dg && dg.getClientRects().length ? dg.getBoundingClientRect() : null;
    if (rd && rd.height && rd.top > (y0 + y1) / 2) y1 = Math.min(y1, rd.top);
    return { x0, y0, x1, y1 };
  }
  I.areaLibre = areaLibre;
  // Con el dedo, el edificio aparece enseguida en el lugar libre más cercano al centro de lo que se ve (o donde
  // estaba, al mudarlo): se arrastra o se toca otro lugar, y se confirma con ✓. Antes había que tocar justo ahí.
  // Con el dedo, mientras se coloca el panel se pliega (deja ver el mapa; ✓ ✕ están junto al edificio) y vuelve
  // a abrirse al terminar.
  let plegado = false;
  function plegarAlColocar() {
    const en = !!((G().placing || PK.Logi.tool === 'cinta' || PK.Logi.tool === 'paso') && PK.UI.isTouch()); // pk-58: también al trazar cintas
    if (en && !plegado && PK.UI.plegarPanel && PK.UI.panelPlegado && !PK.UI.panelPlegado()) { PK.UI.plegarPanel(); plegado = true; }
    else if (!en && plegado) { plegado = false; if (PK.UI.desplegarPanel) PK.UI.desplegarPanel(); }
  }
  function colocarInicial(cx, cy) {
    const g = G();
    if (!g.placing || !PK.UI.isTouch()) return;
    plegarAlColocar();
    const def = D.BUILD[g.placing.type];
    if (cx === undefined) { const a = areaLibre(), [tx, ty] = R().screenToTile((a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2); cx = tx; cy = ty; }
    const bx = Math.floor(cx - def.w / 2 + 0.5), by = Math.floor(cy - def.h / 2 + 0.5);
    R().ghost = null;
    for (let r = 0; r <= 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (g.canPlace(g.placing.type, bx + dx, by + dy, g.placing.move)) { ponerFantasma(bx + dx, by + dy); g.placing.armed = true; return; }
    }
    ponerFantasma(bx, by); g.placing.armed = true;
  }

  // ---------- Botones ✓ ✗ junto al edificio por colocar (solo con el dedo) ----------
  let barra = null, barraKey = '';
  function armarBarra() {
    if (barra) return barra;
    const b = (txt, cls, fn, tit, guia) => U.el('button', { class: 'co-b ' + cls, title: tit, 'aria-label': tit, 'data-guia': guia, onclick: e => { e.stopPropagation(); fn(); } }, txt);
    barra = U.el('div', { id: 'colocar' },
      b('✕', 'co-no', () => I.cancelarColocar(), 'Cancelar', 'colocar-no'),
      b('⟳', 'co-gira', () => I.girarPorton(), 'Girar', 'colocar-gira'),
      b('⇋', 'co-gira co-esp', () => I.espejar(), 'Espejar (R)', 'colocar-espejo'),
      b('✓', 'co-ok', () => I.placeGhost(), 'Construir aquí', 'colocar-ok'),
      U.el('div', { class: 'co-txt' }));
    for (const ev of ['pointerdown', 'touchstart']) barra.addEventListener(ev, e => e.stopPropagation());
    document.getElementById('hud').append(barra);
    return barra;
  }
  I.cancelarColocar = function () { const g = G(); g.placing = null; R().ghost = null; PK.UI.refreshPanel(true); };
  function pintarBarra() {
    const g = G(), gh = R().ghost;
    const ver = g.placing && gh && g.placing.armed && PK.UI.isTouch() && !PK.UI.modalKey() && !(PK.Batalla && PK.Batalla.abierta());
    if (!ver) { if (barra && barra.style.display !== 'none') barra.style.display = 'none'; barraKey = ''; return; }
    const bar = armarBarra(), rf = I.rectFantasma(), a = areaLibre();
    const def = D.BUILD[g.placing.type], why = gh.ok ? null : g.placeWhy(g.placing.type, gh.x, gh.y, g.placing.move);
    const k = gh.x + ',' + gh.y + ',' + gh.ok + ',' + g.placing.type + ',' + !!g.placing.esp + ',' + Math.round(rf.x) + ',' + Math.round(rf.y) + ',' + Math.round(rf.w) + ',' + a.x0 + ',' + a.y1;
    if (k === barraKey) return;
    barraKey = k;
    bar.style.display = '';
    bar.querySelector('.co-ok').disabled = !gh.ok;
    bar.querySelector('.co-ok').title = g.placing.move !== undefined ? 'Mover aquí' : 'Construir aquí';
    bar.querySelector('.co-gira').style.display = def.porton && g.placing.move === undefined ? '' : 'none';
    bar.querySelector('.co-esp').style.display = PK.Sprites.espejable(g.placing.type) ? '' : 'none';
    const t = bar.querySelector('.co-txt');
    t.textContent = why ? g.placeText(why) : '';
    t.style.display = why ? '' : 'none';
    // debajo del edificio; si no entra (el panel o el borde), arriba
    const bw = bar.offsetWidth || 150, bh = bar.offsetHeight || 48;
    let x = rf.x + rf.w / 2 - bw / 2, y = rf.y + rf.h + 6;
    if (y + bh > a.y1 - 4) y = rf.y - bh - 6;
    x = Math.max(a.x0 + 4, Math.min(a.x1 - bw - 4, x));
    y = Math.max(a.y0 + 4, Math.min(a.y1 - bh - 4, y));
    bar.style.left = Math.round(x) + 'px'; bar.style.top = Math.round(y) + 'px';
  }

  // Herramientas de logística: caminos (dos toques: inicio y fin) y cintas (edificio de origen y de destino).
  function toolGhost(sx, sy) {
    const r = R(), L = PK.Logi;
    r.roadGhost = null; r.beltGhost = null;
    if (PK.Def.tool) { const [tx, ty] = r.screenToTile(sx, sy); PK.Def.ghost(Math.floor(tx), Math.floor(ty)); return; }
    if ((L.tool === 'road' || L.tool === 'calzada') && I.roadStart) {
      const [tx, ty] = r.screenToTile(sx, sy);
      r.roadGhost = (L.tool === 'calzada' ? PK.Calzada.plan : L.roadPlan)(I.roadStart[0], I.roadStart[1], Math.floor(tx), Math.floor(ty));
    } else if (L.tool === 'qcamino' && I.roadStart) { // pk-78: la zona que se quita, en rojo
      const [tx, ty] = r.screenToTile(sx, sy);
      r.beltGhost = quitablesCamino(I.roadStart[0], I.roadStart[1], Math.floor(tx), Math.floor(ty)).map(([x, y]) => ({ x, y, mala: true }));
    } else if (L.tool === 'mrecurso') { // pk-78: eligiendo (azul) o llevando el grupo (rojo donde no puede ir)
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty);
      if (I.mover && !PK.UI.isTouch()) moverEn(x, y);
      else if (!I.mover && I.roadStart) r.beltGhost = PK.Despeje.movibles(I.roadStart[0], I.roadStart[1], x, y).map(n => ({ x: n.x, y: n.y }));
    } else if (L.tool === 'copiar' && I.molde && !PK.UI.isTouch()) { // pk-60 (C3): la copia sigue al ratón
      const [tx, ty] = r.screenToTile(sx, sy);
      copiaEn(Math.floor(tx), Math.floor(ty));
    } else if (PK.Cintas.HERR_PIEZA[L.tool]) { // pk-67: las herramientas del menú de cintas marcan la pieza (o el tramo) que tocarías
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty), Ci = PK.Cintas;
      if (Ci.piezaEn(x, y)) {
        const k = W.idx(x, y), m = L.tool === 'cmolde' ? Ci.molde(k) : null;
        const ks = L.tool === 'csubir' ? Ci.tramo(k) : m ? m.piezas.map(p => W.idx(x + p.dx, y + p.dy)) : [k];
        r.beltGhost = ks.map(kk => ({ x: kk % W.W, y: (kk / W.W) | 0, mala: L.tool === 'cquitar' }));
      }
    } else if ((L.tool === 'cinta' || L.tool === 'paso') && I.roadStart) { // pk-58: el plan de la cinta o del paso
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty), Ci = PK.Cintas;
      if (L.tool === 'cinta') { const p = Ci.plan(I.roadStart[0], I.roadStart[1], x, y); r.beltGhost = p ? p.tiles.concat(p.extra || []) : null; I.planCinta = p; }
      else { const p = Ci.planPaso(I.roadStart[0], I.roadStart[1], x, y); r.beltGhost = p.tiles.map(([a, b]) => ({ x: a, y: b, d: p.d, mala: !p.ok })); }
      PK.UI.refreshPanel();
    }
  }
  // Herramienta «Poner bandera» (A4): el próximo toque en el mapa o el minimapa pone (o quita) una bandera.
  I.flagTool = false;
  I.startFlag = function () {
    I.cancelTool();
    I.flagTool = true;
    PK.UI.toast('Toca la niebla en el mapa o en el minimapa para poner la bandera (' + PK.UI.hint('clic derecho o Esc', 'toca la bandera del panel') + ' para cancelar). Tocar una bandera la quita.', 'info');
  };
  I.flagAt = function (tx, ty) {
    I.flagTool = false;
    G().ponerBandera(Math.floor(tx), Math.floor(ty));
    PK.UI.refreshPanel(true);
  };
  I.cancelTool = function () {
    const L = PK.Logi;
    I.flagTool = false;
    if (PK.Asedios) PK.Asedios.cancelar();
    L.tool = null; L.beltFrom = null; I.roadStart = null; I.planCinta = null; I.molde = null; I.planCopia = null;
    I.mover = null; I.planMover = null;
    PK.Def.cancel();
    R().roadGhost = null; R().beltGhost = null;
    PK.UI.refreshPanel(true);
  };
  // pk-60 (C3): copiar una red de cintas. El fantasma muestra dónde queda; con el ratón sigue al cursor y un clic la
  // estampa; con el dedo, el primer toque la ubica y otro en el mismo lugar (o «Estampar aquí») la pone. R la gira.
  I.molde = null; I.moldeRot = 0; I.planCopia = null;
  function copiaEn(x, y) {
    if (!I.molde) return null;
    const p = PK.Cintas.planCopia(I.molde, x, y, I.moldeRot);
    p.en = [x, y];
    I.planCopia = p; R().beltGhost = p.tiles;
    PK.UI.refreshPanel();
    return p;
  }
  I.startCopia = function (k) {
    const Ci = PK.Cintas, m = Ci.molde(k);
    if (!m || !m.piezas.length) return;
    I.cancelTool();
    G().sel = null;
    PK.Logi.tool = 'copiar'; I.molde = m; I.moldeRot = 0;
    const [x, y] = [k % W.W, (k / W.W) | 0];
    if (PK.UI.isTouch()) copiaEn(x, y);
    PK.UI.toast('Copiaste ' + m.piezas.length + ' piezas' + (m.corto ? ' (hasta ' + m.piezas.length + ')' : '') + '. ' + PK.UI.hint('Mueve el ratón y haz clic donde va; R la gira.', 'Toca dónde va y toca otra vez para ponerla.'), 'info');
    PK.UI.refreshPanel(true);
  };
  I.girarCopia = function () {
    I.moldeRot = (I.moldeRot + 1) % 4;
    if (I.planCopia) copiaEn(I.planCopia.en[0], I.planCopia.en[1]);
    PK.UI.refreshPanel(true);
  };
  I.estamparCopia = function () {
    const p = I.planCopia;
    if (!p) { PK.UI.toast('Toca dónde va la copia.', 'info'); return; }
    const n = PK.Cintas.estampar(p);
    if (n) { PK.UI.toast('Copia puesta: ' + n + ' piezas.', 'good'); copiaEn(p.en[0], p.en[1]); }
    PK.UI.refreshPanel(true);
  };
  // ---------- pk-78: menú de caminos (pedido del dueño: «un menú especial para hacer caminos, como el de las cintas») ----------
  // Camino, Calzada Real, decoraciones de la Calzada, quitar por zona y mover recursos del mapa (con monedas).
  I.HERR_CAMINO = { road: 1, calzada: 1, czdeco: 1, qcamino: 1, mrecurso: 1 };
  I.abrirCaminos = function (tool) {
    I.cancelTool();
    G().sel = null;
    const L = PK.Logi, mar = G().enMar && G().enMar();
    L.tool = tool && !(mar && (tool === 'calzada' || tool === 'czdeco')) ? tool : 'road';
    if (!L.decoTipo && L.decoTipo !== 0) L.decoTipo = 1;
    PK.UI.refreshPanel(true);
  };
  // lo que «Quitar» saca en una zona: tus caminos y la Calzada que puedes quitar (la tuya, o la de otro en tu tierra)
  function quitablesCamino(x0, y0, x1, y1) {
    const Lm = (PK.Despeje && PK.Despeje.ZONA_MAX) || 24;
    x1 = U.clamp(x1, x0 - Lm + 1, x0 + Lm - 1); y1 = U.clamp(y1, y0 - Lm + 1, y0 + Lm - 1);
    const out = [], cz = PK.Calzada && !(G().enMar && G().enMar()) ? new Set(PK.Calzada.quitables(x0, y0, x1, y1).map(([x, y]) => W.idx(x, y))) : new Set();
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      if (!W.inb(x, y)) continue;
      const k = W.idx(x, y);
      if ((W.road[k] && W.bAt[k] < 0) || cz.has(k)) out.push([x, y]);
    }
    return out;
  }
  I.quitablesCamino = quitablesCamino;
  // Mover recursos: I.mover = { nodos, ref } (lo elegido); I.planMover = Despeje.planMover(...) con en = [x, y]
  I.mover = null; I.planMover = null;
  function moverEn(x, y) {
    if (!I.mover) return null;
    const p = PK.Despeje.planMover(I.mover.nodos, I.mover.ref, x, y);
    p.en = [x, y];
    I.planMover = p;
    R().beltGhost = p.tiles.map(t => ({ x: t.x, y: t.y, mala: t.mala })).concat(I.mover.nodos.map(n => ({ x: n.x, y: n.y, cruce: true })));
    PK.UI.refreshPanel();
    return p;
  }
  I.empezarMover = function (nodos) {
    nodos = (nodos || []).filter(n => PK.Despeje.movible(n));
    if (!nodos.length) { PK.UI.toast('Eso no se puede mover (solo recursos del mapa en tierra tuya o de nadie).', 'warn'); return; }
    if (PK.Logi.tool !== 'mrecurso') I.abrirCaminos('mrecurso');
    G().sel = null;
    I.roadStart = null;
    I.mover = { nodos, ref: nodos[0] };
    I.planMover = null;
    R().beltGhost = nodos.map(n => ({ x: n.x, y: n.y, cruce: true }));
    PK.UI.toast((nodos.length === 1 ? 'Elegiste un recurso' : 'Elegiste ' + nodos.length + ' recursos') + '. ' + PK.UI.hint('Mueve el ratón y haz clic donde va.', 'Toca dónde va y toca otra vez para confirmar.') + ' Cuesta 1 moneda del reino cada ' + D.MOVER_RECURSO.cada + ' casillas, por recurso.', 'info');
    PK.UI.refreshPanel(true);
  };
  I.confirmarMover = function () {
    const p = I.planMover;
    if (!p) { PK.UI.toast('Toca dónde va.', 'info'); return; }
    if (!p.ok) { PK.UI.toast(p.malas.length ? 'Ahí no puede ir: ' + p.malas[0].why + '.' : 'Elige otra casilla.', 'warn'); return; }
    const n = PK.Despeje.mover(p);
    if (n) {
      PK.UI.toast((n === 1 ? 'Recurso movido' : n + ' recursos movidos') + ' por ' + p.costo + (p.costo === 1 ? ' moneda.' : ' monedas.'), 'good');
      I.mover = null; I.planMover = null; R().beltGhost = null;
    }
    PK.UI.refreshPanel(true);
  };
  // Decorar: tocar una casilla de tu Calzada pone la decoración elegida (L.decoTipo; 0 = quitar)
  function decorarEn(x, y) {
    const Cz = PK.Calzada, L = PK.Logi, k = W.idx(x, y);
    if (!W.autopista[k]) { PK.UI.toast('Toca una casilla de tu Calzada Real.', 'info'); return; }
    if (!L.decoTipo) { Cz.quitarDeco(x, y).then(ok => { if (ok) PK.UI.toast('Decoración quitada: vuelve la mitad.', 'info'); PK.UI.refreshPanel(true); }); return; }
    Cz.decorar(x, y, L.decoTipo).then(ok => { if (ok) PK.UI.toast(Cz.decoDef(L.decoTipo).name + ' puesto.', 'good'); PK.UI.refreshPanel(true); });
  }

  // pk-67: menú de construcción de cintas. Herramientas que se usan tocando una pieza: poner un nodo (unidor, divisor o
  // clasificador), mejorar el tramo al nivel elegido, girar, quitar, o elegir la red que se copia.
  I.abrirCintas = function (tool) {
    const Ci = PK.Cintas;
    if (!Ci.desbloqueado()) { PK.UI.toast(Ci.lockText(), 'warn'); return; }
    I.cancelTool();
    G().sel = null;
    PK.Logi.tool = tool || 'cinta';
    if (!PK.Logi.cintaNivelElegido) PK.Logi.cintaNivel = Ci.maxNivel(); // el mejor de tu era, hasta que elijas otro
    PK.UI.refreshPanel(true);
  };
  I.usarEnPieza = function (sx, sy) {
    const L = PK.Logi, Ci = PK.Cintas, r = R(), [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty);
    if (!W.inb(x, y)) return;
    const pz = Ci.piezaEn(x, y), k = W.idx(x, y), toast = PK.UI.toast;
    if (!pz) { toast('Toca una pieza de cinta.', 'info'); return; }
    const t = L.tool;
    if (t === 'cnodo') {
      const p = L.cintaNodo || 'v', nom = D.CINTA.nodoNombre[p];
      if (pz.p === p) toast('Esa pieza ya es un ' + nom.toLowerCase() + '.', 'info');
      else if (!(pz.p === 'c' || Ci.NODO[pz.p])) toast('Un ' + nom.toLowerCase() + ' va sobre una cinta común (no en un cruce ni en un paso elevado).', 'warn');
      else if (Ci.convertir(k, p)) { toast(nom + ' puesto.' + (p === 's' ? ' Elige qué sale por cada lado en su panel.' : ''), 'good'); if (p === 's') { G().sel = { type: 'belt', id: k }; L.tool = null; } }
    } else if (t === 'csubir') {
      const n = L.cintaNivel || 1, ks = Ci.tramo(k);
      if (!ks.some(kk => Ci.pieza(kk).n < n)) toast('Ese tramo ya es nivel ' + U.roman(n) + ' o más.', 'info');
      else { const m = Ci.subir(ks, n); if (m) toast(m + (m === 1 ? ' pieza mejorada' : ' piezas mejoradas') + ' a nivel ' + U.roman(n) + '.', 'good'); }
    } else if (t === 'cgirar') {
      if (!Ci.girar(k)) toast('Un paso elevado no se gira: quítalo y ponlo de nuevo.', 'warn');
    } else if (t === 'cquitar') {
      if (Ci.quitar(k)) toast('Pieza quitada: vuelve la mitad del material y lo que llevaba.', 'info');
    } else if (t === 'cmolde') { I.startCopia(k); return; }
    r.beltGhost = null;
    PK.UI.refreshPanel(true);
  };
  function toolClick(sx, sy) {
    const L = PK.Logi, r = R();
    if (L.tool === 'road') {
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty);
      if (!W.inb(x, y)) return;
      if (!I.roadStart) {
        if (!L.roadAllowed(x, y)) { PK.UI.toast('Ahí no se puede hacer camino: tiene que ser tu tierra, explorada y libre. Fuera de tu tierra va la Calzada Real (Logística).', 'warn'); return; }
        I.roadStart = [x, y]; PK.UI.toast('Toca dónde termina el camino.', 'info'); return;
      }
      const n = L.buildRoad(L.roadPlan(I.roadStart[0], I.roadStart[1], x, y));
      if (n) { PK.UI.toast('Camino de ' + n + ' casillas.', 'good'); I.roadStart = [x, y]; }
      r.roadGhost = null;
      return;
    }
    if (L.tool === 'calzada') { // L5: dos toques, como el camino; se pueden encadenar tramos
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty), Cz = PK.Calzada;
      if (!W.inb(x, y)) return;
      if (!I.roadStart) {
        if (!Cz.libre(x, y)) { PK.UI.toast('Ahí no va la Calzada Real: ' + Cz.porQue(x, y) + '. Va en tierra de nadie, en la tuya o en las zonas comunes, explorada y libre.', 'warn'); return; }
        I.roadStart = [x, y]; PK.UI.toast('Toca dónde termina el tramo.', 'info'); return;
      }
      const tiles = Cz.plan(I.roadStart[0], I.roadStart[1], x, y);
      I.roadStart = [x, y]; r.roadGhost = null;
      Cz.construir(tiles).then(n => { if (n) PK.UI.toast('Calzada Real: ' + n + ' casillas (hoy ' + Cz.hoy() + ' de ' + Cz.tope() + ').', 'good'); PK.UI.refreshPanel(true); });
      return;
    }
    if (L.tool === 'czdeco') { // pk-78
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty);
      if (W.inb(x, y)) decorarEn(x, y);
      return;
    }
    if (L.tool === 'qcamino') { // pk-78: dos toques, las esquinas de la zona
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty);
      if (!W.inb(x, y)) return;
      if (!I.roadStart) { I.roadStart = [x, y]; PK.UI.toast('Toca la otra esquina de la zona.', 'info'); PK.UI.refreshPanel(true); return; }
      const ts = quitablesCamino(I.roadStart[0], I.roadStart[1], x, y);
      I.roadStart = null; r.beltGhost = null;
      if (!ts.length) { PK.UI.toast('No hay caminos ni Calzada que puedas quitar en esa zona.', 'info'); PK.UI.refreshPanel(true); return; }
      let n = 0;
      const cz = [];
      for (const [a, b] of ts) { const k = W.idx(a, b); if (W.autopista[k]) cz.push([a, b]); if (W.road[k]) { L.removeRoad(a, b); n++; } }
      const fin = m => { PK.UI.toast('Quitaste ' + [n ? n + (n === 1 ? ' casilla de camino' : ' casillas de camino') : '', m ? m + (m === 1 ? ' casilla de Calzada' : ' casillas de Calzada') : ''].filter(Boolean).join(' y ') + '. Vuelve la mitad del material.', 'good'); PK.UI.refreshPanel(true); };
      if (cz.length) PK.Calzada.quitar(cz).then(fin); else fin(0);
      return;
    }
    if (L.tool === 'mrecurso') { // pk-78: elegir (un toque en un recurso, o dos esquinas) y después a dónde
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty), Dz = PK.Despeje;
      if (!W.inb(x, y)) return;
      if (I.mover) {
        const p = I.planMover;
        if (!p || p.en[0] !== x || p.en[1] !== y) { moverEn(x, y); if (PK.UI.isTouch()) return; }
        I.confirmarMover();
        return;
      }
      if (!I.roadStart) {
        const id = W.nodeAt[W.idx(x, y)], n = id >= 0 ? W.nodes[id] : null;
        I.roadStart = [x, y];
        PK.UI.toast(n && Dz.movible(n) ? 'Toca el mismo recurso para moverlo solo, u otra casilla para elegir todos los de la zona.' : 'Toca la otra esquina de la zona con los recursos que quieres mover.', 'info');
        PK.UI.refreshPanel(true);
        return;
      }
      const ns = Dz.movibles(I.roadStart[0], I.roadStart[1], x, y);
      I.roadStart = null; r.beltGhost = null;
      if (!ns.length) { PK.UI.toast('En esa zona no hay recursos que puedas mover.', 'info'); PK.UI.refreshPanel(true); return; }
      I.empezarMover(ns);
      return;
    }
    if (L.tool === 'copiar') {
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty);
      if (!W.inb(x, y)) return;
      const p = I.planCopia;
      if (!p || p.en[0] !== x || p.en[1] !== y) { copiaEn(x, y); if (PK.UI.isTouch()) return; }
      I.estamparCopia();
      return;
    }
    if (PK.Cintas.HERR_PIEZA[L.tool]) { I.usarEnPieza(sx, sy); return; } // pk-67: menú de cintas
    if (L.tool === 'cinta') { // pk-58: dos toques (inicio y fin); se encadenan tramos
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty), Ci = PK.Cintas;
      if (!W.inb(x, y)) return;
      if (!I.roadStart) {
        const b = W.bAt[W.idx(x, y)] >= 0 ? G().bById.get(W.bAt[W.idx(x, y)]) : null;
        if (!(b && b.owner === 'p') && !Ci.libre(x, y) && !Ci.piezaEn(x, y)) { PK.UI.toast('Ahí no empieza una cinta: ' + Ci.porQue(x, y) + '.', 'warn'); return; }
        I.roadStart = [x, y]; PK.UI.toast(b ? 'Sale de ' + b.def.name + '. Toca dónde termina (un edificio, para entregarle).' : 'Toca dónde termina la cinta.', 'info'); PK.UI.refreshPanel(true); return;
      }
      const p = Ci.plan(I.roadStart[0], I.roadStart[1], x, y);
      if (!p) { PK.UI.toast('No hay por dónde: el edificio no tiene un lado libre.', 'warn'); return; }
      const n = Ci.trazar(p, L.cintaNivel || 1);
      if (n) {
        PK.UI.toast('Cinta de ' + n + ' casillas' + (p.tiles.some(t => t.cruce) ? ' (con cruce)' : '') + (p.unir !== null && p.unir !== undefined ? ' (se une con un unidor)' : '') + (p.dividir !== null && p.dividir !== undefined ? ' (sale de un divisor)' : '') + (p.bF ? ' hasta ' + p.bF.def.name : '') + '.', 'good');
        const u = p.tiles[p.tiles.length - 1];
        I.roadStart = p.bF ? null : [u.x, u.y]; // si llegó a un edificio, terminó; si no, se sigue desde ahí
      }
      r.beltGhost = null; I.planCinta = null;
      PK.UI.refreshPanel(true);
      return;
    }
    if (L.tool === 'paso') { // pk-58: paso elevado, entrada y salida
      const [tx, ty] = r.screenToTile(sx, sy), x = Math.floor(tx), y = Math.floor(ty), Ci = PK.Cintas;
      if (!W.inb(x, y)) return;
      if (!I.roadStart) {
        if (!Ci.libre(x, y)) { PK.UI.toast('Ahí no va la entrada: ' + Ci.porQue(x, y) + '.', 'warn'); return; }
        I.roadStart = [x, y]; PK.UI.toast('Toca la salida, en la misma fila o columna (a 2..' + D.CINTA.pasoMax + ' casillas).', 'info'); PK.UI.refreshPanel(true); return;
      }
      if (Ci.ponerPaso(I.roadStart[0], I.roadStart[1], x, y, L.cintaNivel || 1)) { PK.UI.toast('Paso elevado listo: por debajo pasan carretas y carromatos. Únelo con cintas a la entrada y desde la salida.', 'good'); I.roadStart = null; }
      r.beltGhost = null;
      PK.UI.refreshPanel(true);
      return;
    }
  }

  // Construir en el lugar del fantasma (con el dedo se confirma con un segundo toque o con «Construir aquí»).
  I.placeGhost = function (shift) {
    const g = G(), gh = R().ghost;
    if (!g.placing || !gh) return;
    if (g.placing.move !== undefined) { // mudanza: un solo lugar y listo
      const m = g.bById.get(g.placing.move), esp = !!g.placing.esp && PK.Sprites.espejable(m && m.type);
      if (m && m.x === gh.x && m.y === gh.y && esp !== !!m.esp) { m.esp = esp || undefined; g.placing = null; R().ghost = null; g.sel = { type: 'building', id: m.id }; } // pk-91: solo lo dio vuelta
      else if (m && g.moveBuilding(m, gh.x, gh.y)) { m.esp = esp || undefined; g.placing = null; R().ghost = null; g.sel = { type: 'building', id: m.id }; }
      else if (g.placing) g.placing.armed = false;
      PK.UI.refreshPanel(true);
      return;
    }
    const b = g.place(g.placing.type, gh.x, gh.y), barrio = g.placing.type === 'house' && (shift || !!g.state.flags.barrio);
    if (b && g.placing.esp && PK.Sprites.espejable(b.type)) b.esp = true; // pk-91
    if (b && barrio) calles(g, b);
    if (b && !shift && !barrio) { g.placing = null; R().ghost = null; }
    else if (b && g.placing) { g.placing.armed = false; colocarInicial(b.x + b.w / 2, b.y + b.h / 2); }
    PK.UI.refreshPanel(true);
  };
  // Barrio (A7 del plan): Mayús (o «Modo barrio» en el panel) pone casas en cuadrícula, dejando calles de una
  // casilla, y traza el camino de la calle de abajo y de la derecha si alcanza la piedra. Junto con el bloqueo
  // del encierro (G.encierra), evita el patio cerrado del playtest.
  function calles(g, b) {
    if (!g.placing.barrio) g.placing.barrio = { x: b.x, y: b.y };
    if (g.state.flags.barrioSinCaminos) return;
    const tiles = [];
    for (let i = 0; i <= b.w; i++) tiles.push([b.x + i, b.y + b.h]);
    for (let j = 0; j < b.h; j++) tiles.push([b.x + b.w, b.y + j]);
    const ok = tiles.filter(([x, y]) => W.inb(x, y) && !W.road[W.idx(x, y)] && W.passable(x, y) && W.bAt[W.idx(x, y)] < 0 && W.ownerAt(x, y) === 'p');
    const cost = {};
    for (const r in D.ROAD.cost) cost[r] = D.ROAD.cost[r] * ok.length;
    if (ok.length && g.canAfford(cost)) PK.Logi.buildRoad(ok);
  }
  // Mover un edificio: el mismo fantasma que al construir, con su tamaño, y sus propias casillas cuentan libres.
  I.startMoving = function (b) {
    const g = G();
    if (!g.canMove(b)) { if (b && g.MOVE_NO[b.type]) PK.UI.toast(g.MOVE_NO[b.type], 'warn'); return; }
    I.cancelTool();
    salirTerr();
    g.placing = { type: b.type, armed: false, move: b.id, esp: !!b.esp };
    R().ghost = null;
    colocarInicial(b.x + b.w / 2, b.y + b.h / 2);
    PK.UI.refreshPanel(true);
  };
  I.startPlacing = function (type) {
    const g = G();
    I.cancelTool();
    salirTerr();
    g.placing = { type, armed: false };
    R().ghost = null;
    colocarInicial();
    PK.UI.refreshPanel(true);
  };

  // El mapa de territorio se tragaba el clic de construir: el fantasma salía verde y el clic abría la parcela.
  // Construir o mover cierra ese modo (y leftClick revisa g.placing antes que Terr.mode, por si acaso).
  function salirTerr() { if (PK.Terr.mode) { PK.Terr.mode = false; PK.Terr.sel = null; PK.UI.rerender(); } }

  function leftClick(sx, sy, shift, touch) {
    const g = G();
    if (I.flagTool) { const [tx, ty] = R().screenToTile(sx, sy); I.flagAt(tx, ty); return; }
    if (PK.Asedios && PK.Asedios.herramienta) { const [tx, ty] = R().screenToTile(sx, sy); PK.Asedios.click(tx, ty); return; } // trampas (C5)
    if (PK.Logi.tool) { toolClick(sx, sy); return; }
    if (PK.Def.tool) { const [tx, ty] = R().screenToTile(sx, sy); PK.Def.click(Math.floor(tx), Math.floor(ty)); PK.UI.refreshPanel(true); return; }
    if (g.placing) {
      // con el dedo, el primer toque muestra dónde quedaría; el segundo sobre el mismo lugar lo construye
      if (touch) {
        const gh = R().ghost, def = D.BUILD[g.placing.type], [tx, ty] = R().screenToTile(sx, sy);
        const onGhost = g.placing.armed && gh && tx >= gh.x - 0.5 && tx < gh.x + def.w + 0.5 && ty >= gh.y - 0.5 && ty < gh.y + def.h + 0.5;
        if (!onGhost) { updateGhost(sx, sy); g.placing.armed = true; PK.UI.refreshPanel(true); return; }
      } else updateGhost(sx, sy);
      I.placeGhost(shift);
      return;
    }
    if (PK.Terr.mode) {
      const it = R().pick(sx, sy);
      if (it && it.k === 'parcel') PK.Terr.pick(it.x, it.y);
      return;
    }
    const it = R().pick(sx, sy);
    if (!it || it.k === 'tile') { if (!shift) g.sel = null; PK.UI.refreshPanel(true); return; }
    if (it.k === 'troop') { PK.UI.openBarracks(it.o.march || it.o.fight ? 'exp' : 'troops'); return; }
    if (it.k === 'galeon') { PK.Mar.abrir(); return; } // Fase 9
    if (it.k === 'lugarmar') { PK.Oceano.abrirLugar(it.o.id); return; } // pk-101
    if (it.k === 'navemar') { PK.Oceano.abrir(it.o.tab); return; }
    if (it.k === 'unit') {
      if (it.o.owner === 'p') {
        if (shift && g.sel && g.sel.type === 'units') { const s = new Set(g.sel.ids); s.has(it.o.id) ? s.delete(it.o.id) : s.add(it.o.id); g.sel = { type: 'units', ids: [...s] }; }
        else g.sel = { type: 'units', ids: [it.o.id] };
      } else g.sel = { type: 'unit', id: it.o.id };
    } else if (it.k === 'building') g.sel = { type: 'building', id: it.o.id };
    else if (it.k === 'node') g.sel = { type: 'node', id: it.o.id };
    else if (it.k === 'poi') g.sel = { type: 'poi', id: it.o.id };
    else if (it.k === 'cap') { PK.Campana.openLugar(it.o.n); return; }
    else if (it.k === 'fort') { PK.UI.openFort(it.o.id); return; } // G6
    else if (it.k === 'ciud') { PK.UI.openCiudadela(); return; } // G7
    else if (it.k === 'belt') g.sel = { type: 'belt', id: W.idx(it.x, it.y) }; // pk-58: la casilla de la pieza
    else if (it.k === 'puente') { if (it.o.ajena !== undefined) return; g.sel = { type: 'belt', id: it.o.k }; } // pk-80: el paso elevado de un vecino no se elige
    else if (it.k === 'wall') g.sel = { type: 'wall', id: it.o.k };
    PK.UI.refreshPanel(true);
  }

  function rightClick(sx, sy) {
    const g = G();
    if (PK.Logi.tool || PK.Def.tool || I.flagTool || (PK.Asedios && PK.Asedios.herramienta)) { I.cancelTool(); return; }
    if (PK.Terr.mode) { PK.Terr.toggle(false); return; }
    if (g.placing) { g.placing = null; R().ghost = null; PK.UI.refreshPanel(true); return; }
    const it = R().pick(sx, sy);
    if (!it) return;
    const units = g.selUnits();
    const target = it.k === 'node' ? { kind: 'node', obj: it.o } : it.k === 'poi' ? { kind: 'poi', obj: it.o } : it.k === 'building' ? { kind: 'building', obj: it.o } : it.k === 'tile' ? { kind: 'tile', x: it.x, y: it.y } : null;
    if (units.length) {
      if (it.k === 'unit') { const t = R().screenToTile(sx, sy); g.command(units, { kind: 'tile', x: Math.floor(t[0]), y: Math.floor(t[1]) }); }
      else if (target && g.command(units, target)) PK.UI.flashTarget(sx, sy);
      return;
    }
    if (g.sel && g.sel.type === 'building') {
      const b = g.bById.get(g.sel.id);
      if (b && b.owner === 'p' && b.type === 'tc' && target) {
        if (target.kind === 'poi' || (target.kind === 'tile' && !W.explored(target.x, target.y))) return;
        b.rally = target.kind === 'node' ? { kind: 'node', id: target.obj.id } : target.kind === 'building' ? { kind: 'building', id: target.obj.id } : { kind: 'tile', x: target.x, y: target.y };
        PK.UI.toast('Punto de reunión establecido.', 'info');
        PK.UI.flashTarget(sx, sy);
      }
    }
  }

  function boxSelect(box, shift) {
    const g = G(), x0 = Math.min(box.x0, box.x1), x1 = Math.max(box.x0, box.x1), y0 = Math.min(box.y0, box.y1), y1 = Math.max(box.y0, box.y1);
    const ids = shift && g.sel && g.sel.type === 'units' ? new Set(g.sel.ids) : new Set();
    for (const u of g.units) {
      if (u.owner !== 'p' || u.inside) continue;
      const [wx, wy] = R().iso(u.x, u.y), [sx, sy] = R().worldToScreen(wx, wy - 8);
      if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) ids.add(u.id);
    }
    g.sel = ids.size ? { type: 'units', ids: [...ids] } : null;
    PK.UI.refreshPanel(true);
  }
  function selectKindOnScreen(kind) {
    const g = G(), r = R(), ids = [];
    for (const u of g.units) {
      if (u.owner !== 'p' || u.inside || u.kind !== kind) continue;
      const [wx, wy] = r.iso(u.x, u.y), [sx, sy] = r.worldToScreen(wx, wy - 8);
      if (sx >= 0 && sx <= window.innerWidth && sy >= 0 && sy <= window.innerHeight) ids.push(u.id);
    }
    if (!ids.length) return;
    g.sel = { type: 'units', ids };
    PK.UI.refreshPanel(true);
    if (ids.length > 1) PK.UI.toast(ids.length + ' seleccionados.', 'info');
  }

  // Acciones que también tienen tecla; las usan los botones táctiles.
  I.selectNextIdle = function () {
    const g = G();
    const cur = g.sel && g.sel.type === 'units' && g.sel.ids.length === 1 ? g.sel.ids[0] : null;
    const u = g.nextIdle(cur);
    if (u) { g.sel = { type: 'units', ids: [u.id] }; R().centerOn(u.x, u.y); PK.UI.refreshPanel(true); }
    else PK.UI.toast('No hay aldeanos ociosos.', 'info');
  };
  I.demolishTarget = function () {
    const g = G(), b = g.sel && g.sel.type === 'building' ? g.bById.get(g.sel.id) : null;
    return b && b.owner === 'p' && b.type !== 'tc' ? b : null;
  };
  I.demolishSelected = function () {
    const b = I.demolishTarget();
    if (b) PK.UI.confirmDemolish(b); else PK.UI.toast('Toca un edificio tuyo para demolerlo.', 'info');
  };

  function onKey(e) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    const k = e.key.toLowerCase(), g = G();
    I.keys[k] = true;
    if (k === 'escape') {
      if (PK.UI.closeModal()) return;
      if (PK.Logi.tool || PK.Def.tool || I.flagTool || (PK.Asedios && PK.Asedios.herramienta)) { I.cancelTool(); return; }
      if (PK.Terr.mode) { PK.Terr.toggle(false); return; }
      if (g.placing) { g.placing = null; R().ghost = null; } else g.sel = null;
      PK.UI.refreshPanel(true);
    } else if (k === 'h') {
      const tc = g.buildings.find(b => b.owner === 'p' && b.type === 'tc');
      if (tc) { g.sel = { type: 'building', id: tc.id }; R().centerOn(tc.cx, tc.cy); PK.UI.refreshPanel(true); }
    } else if (k === '.' || k === 'i') {
      I.selectNextIdle();
    } else if (k === 'z') { R().showZones = !R().showZones; }
    else if (k === 't') PK.Terr.toggle();

    else if (k === 'r' && g.placing && D.BUILD[g.placing.type].porton && g.placing.move === undefined) I.girarPorton(); // pk-43
    else if (k === 'r' && g.placing && PK.Sprites.espejable(g.placing.type)) I.espejar(); // pk-91
    else if (k === 'r' && !g.placing && PK.Logi.tool !== 'copiar' && g.sel && g.sel.type === 'building') I.espejarEdificio(g.bById.get(g.sel.id));
    else if (k === 'r' && PK.Logi.tool === 'copiar') I.girarCopia(); // pk-60
    else if (k === 'b') PK.Quests.openBook();
    else if (k === 'c') PK.UI.openBuild();
    else if (k === 'k') { if (PK.Cintas.HERR[PK.Logi.tool]) I.cancelTool(); else I.abrirCintas(); } // pk-67: menú de cintas
    else if (k === 'j') { if (I.HERR_CAMINO[PK.Logi.tool]) I.cancelTool(); else I.abrirCaminos(); } // pk-78: menú de caminos
    else if (k === 'v' && g.sel && g.sel.type === 'building') I.startMoving(g.bById.get(g.sel.id)); // mover el edificio elegido
    else if (k === 'm') PK.UI.toast(PK.Sfx.toggle() ? 'Sonido activado.' : 'Sonido silenciado.', 'info');
    else if (k === 'delete' && g.sel && g.sel.type === 'building') { const b = g.bById.get(g.sel.id); if (b) PK.UI.confirmDemolish(b); }
    if (k === ' ') e.preventDefault();
  }

  // pk-43: el Gran Portón se gira (dos tipos: granporton 4 × 2 y granportonv 2 × 4)
  // pk-91: espejo (dos posiciones, nunca de espaldas). Al colocar o mover, cambia el fantasma; con un edificio
  // elegido, lo da vuelta al tiro y gratis (es solo cómo se ve).
  I.espejar = function () {
    const g = G();
    if (!g.placing || !PK.Sprites.espejable(g.placing.type)) return;
    g.placing.esp = !g.placing.esp;
    PK.UI.refreshPanel(true);
  };
  I.espejarEdificio = function (b) {
    if (!b || b.owner !== 'p' || b.remote || !PK.Sprites.espejable(b.type)) return;
    b.esp = b.esp ? undefined : true;
    if (PK.Sfx) PK.Sfx.play('pick');
    PK.UI.refreshPanel(true);
  };
  I.girarPorton = function () {
    const g = G();
    if (!g.placing || !D.BUILD[g.placing.type].porton) return;
    g.placing.type = g.placing.type === 'granporton' ? 'granportonv' : 'granporton';
    const gh = R().ghost;
    g.placing.armed = false; R().ghost = null;
    if (gh && PK.UI.isTouch()) I.ponerFantasma(gh.x, gh.y); // con el dedo, gira donde estaba
    PK.UI.refreshPanel(true);
  };
  I.update = function (dt) {
    const r = R(), sp = (900 / r.cam.z) * dt;
    let dx = 0, dy = 0;
    if (I.keys.arrowleft || I.keys.a) dx -= sp;
    if (I.keys.arrowright || I.keys.d) dx += sp;
    if (I.keys.arrowup || I.keys.w) dy -= sp;
    if (I.keys.arrowdown || I.keys.s) dy += sp;
    if (dx || dy) { r.cam.x += dx; r.cam.y += dy; r.clampCam(); }
    // arrastrando un edificio con el dedo cerca del borde de lo que se ve: la cámara lo sigue
    if (I.dedo && down && down.fantasma && G().placing) {
      const a = areaLibre(), m = 44, v = (600 / r.cam.z) * dt;
      const ex = I.dedo.x < a.x0 + m ? -1 : I.dedo.x > a.x1 - m ? 1 : 0, ey = I.dedo.y < a.y0 + m ? -1 : I.dedo.y > a.y1 - m ? 1 : 0;
      if (ex || ey) { r.cam.x += ex * v; r.cam.y += ey * v; r.clampCam(); moverFantasma(I.dedo.x, I.dedo.y, down.fantasma); }
    } else I.dedo = null;
    plegarAlColocar();
    pintarBarra();
    // El cartel del puntero solo se calculaba al mover el mouse: después de mover la cámara (WASD, rueda,
    // arrastre, centerOn) o de que subiera de nivel lo de abajo, seguía diciendo «Centro Urbano · Nv 2» con el
    // Centro ya en Nv 10. Se recalcula al mover la cámara y cada 250 ms.
    hovT += dt;
    const cm = r.cam.x + ',' + r.cam.y + ',' + r.cam.z;
    if (I.mouse.on && I.mouse.in && (cm !== hovCam || hovT >= 0.25)) {
      hovT = 0; hovCam = cm;
      const it = r.pick(I.mouse.x, I.mouse.y);
      r.hover = it && it.k !== 'tile' ? it : it && !it.fog && W.inb(it.x, it.y) && W.autopista[W.idx(it.x, it.y)] ? { k: 'calzada', x: it.x, y: it.y } : null; // L5: «Calzada de …»
      PK.UI.hoverInfo(r.hover, I.mouse.x, I.mouse.y);
    }
  };
  let hovT = 0, hovCam = '';
})();
