// pk-88 (pedido del dueño, idea 2: «el regreso en movimiento»): al volver después de un rato, antes del informe
// «Mientras no estabas», una vuelta de cámara de unos segundos por lo que cambió: obras que se terminaron (suben desde el
// suelo con polvo), mejoras (destello y «nivel a → b»), la mina más honda, el Árbol del Reino que espera su riego, lo que
// juntaron tus aldeanos y la era nueva. Con barras de cine, un rótulo por plano y «Saltar» (o un toque en cualquier lado).
// main.js toma la foto ANTES de simular el tiempo fuera (Re.foto) y después llama a Re.correr(foto, informe, alFinal).
// Si no hay nada que mostrar, si fue poco tiempo o si el jugador pidió menos movimiento, no hace nada y devuelve false.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D;
  const Re = (PK.Regreso = {});
  const G = () => PK.Game, R = () => PK.Render;
  Re.MIN_SEG = 10 * 60; // menos de 10 minutos fuera: directo al informe

  Re.foto = function () {
    const g = G(), b = {};
    for (const x of g.buildings) if (x.owner === 'p') b[x.id] = { done: !!x.done, lvl: x.lvl, type: x.type };
    return { b, res: Object.assign({}, g.state.res), pop: g.pop(), era: g.state.era, arbol: PK.Arbol && PK.Arbol.plantado() ? PK.Arbol.puede() : null, mar: !!(g.enMar && g.enMar()) };
  };

  // los planos, a partir de la foto y del estado de ahora
  function planos(f, rep) {
    const g = G(), out = [], tc = g.buildings.find(b => b.owner === 'p' && b.type === 'tc'), ahora = g.buildings.filter(b => b.owner === 'p');
    const nuevos = ahora.filter(b => b.done && f.b[b.id] && !f.b[b.id].done && !b.def.local).slice(0, 3);
    const mejoras = ahora.filter(b => b.done && f.b[b.id] && f.b[b.id].done && b.lvl > f.b[b.id].lvl && b.type !== 'tc').sort((a, c) => (c.lvl - f.b[c.id].lvl) - (a.lvl - f.b[a.id].lvl)).slice(0, 3);
    const tcSube = tc && f.b[tc.id] && tc.lvl > f.b[tc.id].lvl;
    for (const b of nuevos) out.push({ k: 'obra', b, txt: 'Se terminó: ' + b.def.name, sfx: 'build' });
    const masObras = ahora.filter(b => b.done && f.b[b.id] && !f.b[b.id].done).length - nuevos.length;
    if (masObras > 0 && out.length) out[out.length - 1].txt += ' (y ' + masObras + (masObras === 1 ? ' obra más)' : ' obras más)');
    if (tcSube) mejoras.unshift(tc);
    for (const b of mejoras.slice(0, 3)) {
      const de = f.b[b.id].lvl;
      if (b.def.mina) out.push({ k: 'mejora', b, txt: 'La ' + b.def.name + ' bajó al piso ' + b.lvl + (b.lvl - de > 1 ? ' (cavó ' + (b.lvl - de) + ' pisos)' : ''), sfx: 'level' });
      else out.push({ k: 'mejora', b, txt: b.def.name + ': nivel ' + de + ' → ' + b.lvl, sfx: 'level' });
    }
    const tot = {}; // pk-92: lo que llegó al pueblo más lo que quedó en los campamentos
    for (const o of [rep && rep.gained, rep && rep.campos]) for (const r in o || {}) if (o[r] > 0) tot[r] = (tot[r] || 0) + o[r];
    const gan = Object.keys(tot).sort((a, c) => tot[c] - tot[a]).slice(0, 5);
    const masGente = g.pop() - f.pop;
    if (tc && (gan.length || masGente > 0)) out.push({ k: 'botin', b: tc, txt: 'Lo que juntaron tus aldeanos' + (masGente > 0 ? ' · +' + masGente + (masGente === 1 ? ' aldeano' : ' aldeanos') : ''), res: gan.map(r => [r, tot[r]]), sfx: 'coin' });
    if (g.state.era > f.era && tc) out.push({ k: 'era', b: tc, txt: '¡Tu reino llegó a la Era ' + U.roman(g.state.era) + '!', sfx: 'era' });
    // el árbol al final: es la invitación a hacer algo ahora
    const arb = PK.Arbol && PK.Arbol.plantado() && PK.Arbol.puede() ? PK.Arbol.edificio() : null;
    if (arb && out.length) out.push({ k: 'arbol', b: arb, txt: PK.Arbol.nombre() + ' te espera: hoy toca riego ' + (PK.Arbol.st().d + 1), sfx: 'gota' });
    return out;
  }

  Re.planos = planos; // (para las pruebas)

  // ---------- reproducción ----------
  let cur = null; // { planos, i, t, cam0, desde, hacia, el, alFinal, fin }
  Re.activo = () => !!cur;
  // para render.js: la obra que está subiendo desde el suelo (0 → 1) y el destello de una mejora
  Re.subiendo = b => (cur && cur.p && cur.p.b === b && cur.p.k === 'obra' ? U.clamp((cur.t - 0.7) / 1.1, 0, 1) : 1);
  Re.destello = b => (cur && cur.p && cur.p.b === b && (cur.p.k === 'mejora' || cur.p.k === 'era') && cur.t > 0.8 ? Math.max(0, Math.sin((cur.t - 0.8) * 5)) * Math.exp(-(cur.t - 0.8) * 1.2) : 0);

  const DUR = { titulo: 2.4, obra: 2.6, mejora: 2.4, botin: 3, era: 2.8, arbol: 2.6, fin: 1.2 };
  const suave = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  Re.correr = function (f, rep, alFinal) {
    const seg = rep ? rep.sec : 0;
    if (!f || !rep || seg < Re.MIN_SEG || PK.menosMov || f.mar !== !!(G().enMar && G().enMar()) || !R().cv) return false;
    const ps = planos(f, rep);
    if (!ps.length) return false;
    const r = R();
    ps.unshift({ k: 'titulo', txt: 'Mientras no estabas · ' + U.fmtTime(seg) });
    ps.push({ k: 'fin', txt: '' });
    const raiz = U.el('div', { class: 'rg-raiz', role: 'dialog', 'aria-label': 'Lo que cambió mientras no estabas' },
      U.el('div', { class: 'rg-barra arriba' }), U.el('div', { class: 'rg-barra abajo' }, U.el('div', { class: 'rg-rotulo', translate: 'no' }), U.el('div', { class: 'rg-res' }), U.el('div', { class: 'rg-puntos' })),
      U.el('button', { class: 'rg-saltar', onclick: e => { e.stopPropagation(); terminar(); } }, 'Saltar ▸▸'));
    raiz.addEventListener('pointerdown', e => { if (!e.target.closest('.rg-saltar')) siguiente(); });
    const tecla = e => { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); terminar(); } };
    window.addEventListener('keydown', tecla, true);
    document.body.append(raiz);
    const puntos = raiz.querySelector('.rg-puntos');
    ps.slice(1, -1).forEach(() => puntos.append(U.el('i')));
    cur = { planos: ps, i: -1, t: 0, cam0: { x: r.cam.x, y: r.cam.y, z: r.cam.z }, el: raiz, alFinal, tecla, last: performance.now() };
    requestAnimationFrame(() => { raiz.classList.add('on'); document.body.classList.add('rg-cine'); }); // la interfaz se esconde: en el celular tapaba la obra
    siguiente();
    requestAnimationFrame(paso);
    return true;
  };

  function siguiente() {
    if (!cur) return;
    cur.i++;
    if (cur.i >= cur.planos.length) { terminar(); return; }
    const p = cur.planos[cur.i], r = R();
    cur.p = p; cur.t = 0;
    cur.desde = { x: r.cam.x, y: r.cam.y, z: r.cam.z };
    const zCerca = Math.min(window.innerWidth, window.innerHeight) < 560 ? 2 : 3;
    if (p.k === 'titulo') { cur.hacia = { x: r.cam.x, y: r.cam.y - 20, z: Math.max(1, cur.cam0.z - 1) }; }
    else if (p.k === 'fin') cur.hacia = cur.cam0;
    else { const [x, y] = r.iso(p.b.cx, p.b.cy); cur.hacia = { x, y: y - 20, z: p.k === 'botin' || p.k === 'era' ? Math.max(2, zCerca - 1) : zCerca }; }
    const rot = cur.el.querySelector('.rg-rotulo'), res = cur.el.querySelector('.rg-res');
    rot.textContent = p.txt; rot.classList.remove('entra'); void rot.offsetWidth; rot.classList.add('entra');
    rot.classList.toggle('grande', p.k === 'titulo' || p.k === 'era');
    res.textContent = '';
    if (p.res) p.res.forEach(([k, n], j) => res.append(U.el('span', { class: 'rg-chip', style: 'animation-delay:' + (0.5 + j * 0.18) + 's' }, PK.UI.resIcon(k), '+' + U.fmt(n))));
    cur.el.querySelectorAll('.rg-puntos i').forEach((d, j) => d.classList.toggle('on', j < cur.i));
    cur.sfx = p.sfx;
  }

  function paso(now) {
    if (!cur) return;
    const dt = Math.min(0.1, (now - cur.last) / 1000);
    cur.last = now; cur.t += dt;
    const p = cur.p, r = R(), dur = DUR[p.k] || 2.4, k = suave(U.clamp(cur.t / Math.min(0.9, dur * 0.4), 0, 1));
    // la cámara viaja con suavidad; el zoom salta al nivel entero más cercano a mitad de camino (el mapa es pixel art)
    r.cam.x = cur.desde.x + (cur.hacia.x - cur.desde.x) * k;
    r.cam.y = cur.desde.y + (cur.hacia.y - cur.desde.y) * k;
    r.cam.z = k < 0.5 ? cur.desde.z : cur.hacia.z;
    if (r.clampCam) r.clampCam();
    if (cur.sfx && cur.t > 0.8) { if (PK.Sfx) PK.Sfx.play(cur.sfx); if (p.k === 'obra' && r.particles) polvo(p.b); cur.sfx = null; }
    if (p.k === 'mejora' && cur.t > 0.8 && cur.t < 1.6 && Math.random() < 0.5 && r.particles) chispa(p.b);
    if (cur.t >= dur) siguiente();
    if (cur) requestAnimationFrame(paso);
  }
  function polvo(b) {
    const r = R();
    for (let i = 0; i < 30; i++) {
      const u = Math.random(), [px, py] = i % 2 ? r.iso(b.x + u * b.w, b.y + b.h) : r.iso(b.x + b.w, b.y + u * b.h);
      r.particles.push({ x: px, y: py - 2, vx: (Math.random() - 0.5) * 30, vy: -6 - Math.random() * 12, life: 0, max: 1 + Math.random() * 0.8, s: 1, puff: [206, 186, 150] });
    }
  }
  function chispa(b) {
    const r = R(), [px, py] = r.iso(b.cx, b.cy);
    r.particles.push({ x: px + (Math.random() - 0.5) * b.w * 24, y: py - Math.random() * 50, vx: (Math.random() - 0.5) * 8, vy: -16 - Math.random() * 14, life: 0, max: 0.9 + Math.random() * 0.6, s: 1, grav: 0, rgb: Math.random() < 0.5 ? [255, 230, 140] : [255, 255, 220] });
  }

  function terminar() {
    if (!cur) return;
    const c = cur;
    cur = null;
    const r = R();
    r.cam.x = c.cam0.x; r.cam.y = c.cam0.y; r.cam.z = c.cam0.z;
    window.removeEventListener('keydown', c.tecla, true);
    c.el.classList.remove('on');
    document.body.classList.remove('rg-cine');
    setTimeout(() => c.el.remove(), 350);
    if (c.alFinal) c.alFinal();
  }
  Re.saltar = terminar;
})();
