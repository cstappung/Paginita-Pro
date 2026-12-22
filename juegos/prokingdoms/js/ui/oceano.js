// Las ventanas de «Mareas Profundas» (pk-100): la Carta náutica (con sus pestañas Carta, Islas, Rutas, Reliquias y
// Almirantazgo), la ficha de cada lugar del mar, el buceo y los encuentros. La lógica está en js/oceano.js.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World, Sp = PK.Sprites, Oc = PK.Oceano, UI = PK.UI;
  const G = () => PK.Game;
  const S = () => PK.Game.state;
  const el = (...a) => U.el(...a);
  const t = s => U.fmtTime(s);
  const barra = (pct, txt, cls) => el('div', { class: 'bar thin' }, el('div', { class: 'fill ' + (cls || 'blue'), style: { width: U.clamp(pct, 0, 1) * 100 + '%' } }), el('span', null, txt));
  const viaje = v => { const a = Date.now(); return barra((a - v.sale) / (v.vuelve - v.sale), (a < v.llega ? 'de ida' : 'de vuelta') + ' · vuelve en ' + t((v.vuelve - a) / 1000)); };
  const ico = (src, cls) => el('img', { class: cls || 'oc-ico', src, alt: '' });
  const re = () => UI.rerender();

  // ---------- La ventana ----------
  let tab = 'carta', sel = null;
  Oc.abrir = function (cual) {
    if (cual) tab = cual;
    UI.modal('oceano', 'Carta náutica', body => {
      const listos = Oc.pedidosListos(), tabs = el('div', { class: 'book-tabs bar-tabs' });
      for (const [id, name, icon] of [['carta', 'Carta', 'carta'], ['islas', 'Islas', 'ancla'], ['rutas', 'Rutas', 'gold'], ['reliquias', 'Reliquias', 'reliquia'], ['almirante', 'Almirantazgo', 'crown']]) tabs.append(el('button', { class: 'book-tab' + (tab === id ? ' on' : ''), onclick: () => { tab = id; UI.rerender(true); } }, ico(Sp.icon(icon), 'ico'), name, id === 'islas' && listos ? el('span', { class: 'dot' }) : null));
      body.append(tabs);
      setTimeout(() => { const on = tabs.querySelector('.on'); if (on && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2; }); // en el celular no caben las cinco
      const e = Oc.encuentro();
      if (e) body.append(el('div', { class: 'oc-aviso' }, el('span', null, el('b', null, '✉ ' + e.name), ' · quedan ' + t(e.falta)), UI.btn('Decidir', () => Oc.abrirEncuentro(), { small: true, cls: 'gold' })));
      if (Oc.suerte()) body.append(el('p', { class: 'small good-t' }, 'Suerte de las ballenas: ' + D.BALLENAS.txt.split(' por ')[0] + ', ' + t(Oc.suerte()) + ' más.'));
      ({ carta: tabCarta, islas: tabIslas, rutas: tabRutas, reliquias: tabReliquias, almirante: tabAlmirante })[tab](body);
    }, { wide: true });
  };

  // ---------- Carta ----------
  let fondo = null, fondoV = -1;
  function dibujoCarta() { // el mapa entero en pergamino, un punto por casilla; lo que falta explorar queda en blanco con olas
    if (fondo && fondoV === W.fogVer) return fondo;
    const n = 256, c = fondo || el('canvas', { width: n, height: n, class: 'oc-mapa' }), x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
    const o = S().oce, tierra = (a, b) => W.inb(a, b) && W.terrain[W.idx(a, b)] !== 4 && W.fog[W.idx(a, b)];
    for (let y = 0; y < n; y++) for (let xx = 0; xx < n; xx++) {
      const i = (y * n + xx) * 4, visto = o.vistos[Oc.sector(xx, y)] || W.fog[W.idx(xx, y)], T = W.terrain[W.idx(xx, y)], g = (U.hash(xx >> 1, y >> 1, 5) - 0.5) * 10;
      let p = visto ? [168, 200, 196] : [218, 198, 152];
      if (visto && T !== 4 && W.fog[W.idx(xx, y)]) p = T === 1 || T === 3 ? [226, 204, 140] : [142, 164, 92];
      else if (visto && (tierra(xx + 1, y) || tierra(xx - 1, y) || tierra(xx, y + 1) || tierra(xx, y - 1))) p = [70, 92, 96];
      else if (visto && (tierra(xx + 3, y) || tierra(xx - 3, y) || tierra(xx, y + 3) || tierra(xx, y - 3))) p = [136, 176, 178];
      if (!visto && (y + ((xx >> 3) % 2) * 6) % 12 === 0 && xx % 8 > 1 && xx % 8 < 6 && U.hash(xx >> 3, y, 2) > 0.7) p = [190, 166, 118];
      d[i] = p[0] + g; d[i + 1] = p[1] + g; d[i + 2] = p[2] + g; d[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    fondo = c; fondoV = W.fogVer;
    return c;
  }
  const pos = (x, y) => ({ left: (x / 256) * 100 + '%', top: (y / 256) * 100 + '%' });
  function tabCarta(body) {
    const o = S().oce, n = D.CARTA.n, casa = Oc.casa(), total = n * n - 1, hechos = Object.keys(o.vistos).length - 1;
    body.append(el('p', { class: 'small' }, 'La Carabela explora un sector por viaje: despeja la bruma y encuentra pecios, guaridas y lugares raros. Toca un sector o un dibujo. Explorado: ', el('b', null, hechos + ' de ' + total), '.'));
    if (!o.carabela) body.append(el('div', { class: 'oc-aviso' }, el('span', null, el('b', null, 'Te falta un barco explorador. '), UI.costEl(D.CARTA.carabela)),
      UI.btn('Armar la Carabela', () => { Oc.armar(); re(); }, { small: true, cls: 'gold', disabled: S().era < D.CARTA.era || !G().canAfford(D.CARTA.carabela), title: S().era < D.CARTA.era ? 'Desde la Era ' + U.roman(D.CARTA.era) : '' })));
    const mapa = el('div', { class: 'oc-carta' }, dibujoCarta());
    if (sel === null) sel = [...Array(n * n).keys()].filter(c => !o.vistos[c]).sort((a, b) => Oc.viaje(a) - Oc.viaje(b))[0] ?? casa;
    for (let c = 0; c < n * n; c++) mapa.append(el('button', { class: 'oc-sector' + (c === sel ? ' on' : '') + (o.vistos[c] ? ' visto' : ''), style: { left: (c % n) * (100 / n) + '%', top: Math.floor(c / n) * (100 / n) + '%', width: 100 / n + '%', height: 100 / n + '%' }, 'aria-label': 'Sector ' + Oc.nombreSector(c) + (o.vistos[c] ? ', explorado' : ', sin explorar'), onclick: () => { sel = c; re(); } }, el('span', null, Oc.nombreSector(c)), o.vistos[c] ? null : el('i', null, '?')));
    for (const l of Oc.enMapa()) if (o.vistos[Oc.sector(l.x, l.y)]) mapa.append(el('button', { class: 'oc-lugar', style: pos(l.x, l.y), title: nombreDe(l.id), 'aria-label': nombreDe(l.id), onclick: () => Oc.abrirLugar(l.id) }, ico(Sp.lugarIcono(l.id), '')));
    mapa.append(el('span', { class: 'oc-casa', style: pos(...D.PLAYER_HOME), title: 'Tu isla' }, '⚑'));
    for (const e of o.ex) { const a = Date.now(), f = a < e.llega ? (a - e.sale) / (e.llega - e.sale) : 1 - (a - e.llega) / (e.vuelve - e.llega), [hx, hy] = D.PLAYER_HOME, [cx, cy] = Oc.centro(e.c); mapa.append(el('img', { class: 'oc-nave', src: naveIcono(), alt: 'La Carabela', style: pos(hx + (cx - hx) * f, hy + (cy - hy) * f) })); }
    body.append(el('div', { class: 'oc-dos' }, mapa, fichaSector(sel)));
  }
  let naveSrc = null;
  const naveIcono = () => (naveSrc = naveSrc || Sp.barcoMar('carabela', Sp.ownerColor('p'), false).c.toDataURL());
  const nombreDe = id => { const l = Oc.lugar(id); return l ? l.name : D.ISLAS[id] ? D.ISLAS[id].name : id; };
  function fichaSector(c) {
    const o = S().oce, visto = o.vistos[c], aq = Oc.enSector(c), e = o.ex[0], why = Oc.porQueNoZarpar(c), box = el('div', { class: 'oc-ficha' });
    box.append(el('h3', null, 'Sector ' + Oc.nombreSector(c)));
    if (c === Oc.casa()) box.append(el('p', { class: 'small' }, 'Aquí está tu isla.'));
    else if (!visto) box.append(el('p', { class: 'small' }, 'Nadie de tu isla ha estado ahí.'));
    if (visto) {
      for (const I of aq.islas) box.append(el('p', { class: 'small' }, el('b', null, D.ISLAS[I.k].name), ': ' + D.ISLAS[I.k].rasgo + '.'));
      for (const l of aq.lugares) box.append(el('div', { class: 'oc-fila' }, ico(Sp.lugarIcono(l.id)), el('div', null, el('b', null, l.name), el('div', { class: 'small muted' }, estado(l.id))), UI.btn('Abrir', () => Oc.abrirLugar(l.id), { small: true })));
      if (!aq.islas.length && !aq.lugares.length && c !== Oc.casa()) box.append(el('p', { class: 'small muted' }, 'Mar abierto.'));
    }
    if (e) box.append(el('p', { class: 'small' }, el('b', null, 'La Carabela'), ' va al sector ' + Oc.nombreSector(e.c) + '.'), viaje(e));
    else if (c !== Oc.casa()) box.append(el('p', { class: 'small muted' }, 'Viaje: ' + t(Oc.viaje(c)) + ' ida y vuelta' + (D.tormenta() ? ', un 40% más por la tormenta' : '') + '. ' + (visto ? 'Una patrulla trae algo de oro y teca.' : 'Siempre trae algo.')),
      UI.btn(visto ? 'Patrullar' : 'Explorar', () => { Oc.zarpar(c); re(); }, { cls: 'gold', disabled: !!why, title: why || '' }), why ? el('span', { class: 'small warn-t' }, why) : '');
    return box;
  }
  function estado(id) {
    const l = Oc.lugar(id), u = S().oce.lug[id] || {}, d = Oc.libre(id) ? '' : t(Oc.falta(id));
    if (l.tipo === 'pecio') return (d ? 'Agua revuelta: ' + d : l.baja && !D.mareaBaja() ? 'Con la marea baja, en ' + t(D.mareaCambia()) : 'Se puede bucear') + ' · récord ' + (u.h || 0) + '/' + l.fondo;
    if (l.tipo === 'guarida') return d ? 'Vencida: vuelven en ' + d : 'Fuerza aprox. ' + U.fmt(Oc.guaridaPv(id).power);
    if (l.tipo === 'tortuga') return Oc.tratos().filter(x => !x.hecho).length + ' trueques hoy';
    return d ? 'Otra vez en ' + d : l.tipo === 'ballenas' ? 'Hay ballenas a la vista' : 'Espera una ofrenda';
  }

  // ---------- Un lugar del mar ----------
  const volver = () => UI.btn('Volver a la carta', () => Oc.abrir('carta'), { small: true });
  Oc.abrirLugar = function (id) {
    if (D.ISLAS[id]) return abrirIsla(id);
    const l = Oc.lugar(id);
    if (!l || !Oc.hallado(id)) return;
    if (S().oce.buceo && S().oce.buceo.id === id) { Oc.abrirBuceo(); return; }
    UI.modal('lugarmar', l.name, body => {
      const cv = Sp.lugarMar(id, Math.floor(performance.now() / 260), D.mareaBaja()).c, m = el('canvas', { width: cv.width, height: cv.height, class: 'oc-retrato' });
      m.getContext('2d').drawImage(cv, 0, 0);
      const pie = el('div', { class: 'row oc-pie' }, volver(), UI.btn('Ver en el mapa', () => { UI.closeModal(); PK.Render.centerOn(l.x, l.y); }, { small: true }));
      body.append(el('div', { class: 'oc-cab' }, m, el('div', null, el('p', null, l.desc), el('p', { class: 'small muted' }, 'Sector ' + Oc.nombreSector(l.c) + ' · ' + estado(id)))));
      ({ pecio: lugPecio, guarida: lugGuarida, ballenas: lugBallenas, remolino: lugRemolino, tortuga: lugTortuga })[l.tipo](body, l);
      body.append(pie);
    }, { wide: true });
  };
  function abrirIsla(k) {
    const I = Oc.islaK(k), def = D.ISLAS[k];
    UI.modal('lugarmar', def.name, body => {
      const why = Oc.porQueNoIsla(k), i = W.islas.indexOf(I), c = PK.Arch.colonia(i);
      body.append(el('div', { class: 'oc-cab' }, ico(Sp.lugarIcono(k), 'oc-retrato'), el('div', null, el('p', null, 'Rasgo: ' + def.rasgo + '.'), el('p', { class: 'small' }, 'Su edificio propio: ', el('b', null, D.BUILD[D.ISLA_B[k]].name), '. ' + D.BUILD[D.ISLA_B[k]].desc))));
      if (def.guarida && !S().oce.calavera) guaridaEl(body, def.guarida);
      else body.append(el('p', null, c && c.ok ? 'Es tu colonia.' : why || 'Puedes fundar una colonia aquí.'), el('div', { class: 'row' }, c && c.ok ? UI.btn('Pedidos y rango', () => Oc.abrir('islas'), { cls: 'gold' }) : UI.btn('Embarcadero', () => PK.Arch.abrirEmbarcadero(), { cls: 'gold' })));
      body.append(el('div', { class: 'row oc-pie' }, volver(), UI.btn('Ver en el mapa', () => { UI.closeModal(); PK.Render.centerOn(I.x, I.y); }, { small: true })));
    }, { wide: true });
  }
  function lugPecio(body, l) {
    const why = Oc.porQueNoBucear(l.id), u = S().oce.lug[l.id] || {};
    body.append(el('p', { class: 'small' }, 'Tu buzo lleva ' + Oc.aireMax() + ' de aire. Cada paso gasta uno: bajar abre un nivel con mejor botín, registrar saca más del mismo. Cuanto más hondo, más riesgo. Si algo sale mal pierde la mitad; si sube a tiempo, guarda todo.'),
      barra((u.h || 0) / l.fondo, 'Lo más hondo: ' + (u.h || 0) + ' de ' + l.fondo + (u.fondo ? ' ✔' : '')),
      el('div', { class: 'row' }, UI.btn('Bucear', () => { if (Oc.bucear(l.id)) Oc.abrirBuceo(); }, { cls: 'gold', disabled: !!why }), why ? el('span', { class: 'small warn-t' }, why) : ''));
  }
  function guaridaEl(body, id) {
    const pv = Oc.guaridaPv(id), why = PK.Exp.canSend({ guarida: id }), n = (S().oce.lug[id] || {}).n || 0;
    body.append(el('p', null, UI.enemyText(pv.enemy) + ' · fuerza aprox. ', el('b', null, U.fmt(pv.power)), n ? ' · vencida ' + n + (n === 1 ? ' vez' : ' veces') : ''),
      el('div', { class: 'row small' }, 'Botín: ', UI.costEl(pv.loot, 1, true)), el('p', { class: 'small muted' }, 'Viaje ' + t(pv.travel) + '.' + (D.GUARIDAS[id].unica ? '' : ' Cada victoria la vuelve más fuerte y paga más.')),
      el('div', { class: 'row' }, UI.btn('Preparar la flota', () => UI.openBarracks('exp', { guarida: id }), { cls: 'gold', disabled: !!why }), why ? el('span', { class: 'small warn-t' }, why) : ''));
  }
  const lugGuarida = (body, l) => guaridaEl(body, l.id);
  function lugBallenas(body) {
    body.append(el('p', null, 'Verlas da ', el('b', null, D.BALLENAS.txt), '.'), Oc.libre('ballenas') ? UI.btn('Salir a verlas', () => { Oc.verBallenas(); re(); }, { cls: 'gold' }) : el('p', { class: 'small muted' }, 'Se fueron. Vuelven en ' + t(Oc.falta('ballenas')) + '.'));
  }
  let ofr = null;
  function lugRemolino(body) {
    if (ofr) body.append(el('p', { class: 'oc-res' }, ofr.txt + ' ', Object.keys(ofr.loot).length ? UI.costEl(ofr.loot, 1, true) : ''));
    if (!Oc.libre('remolino')) { body.append(el('p', { class: 'small muted' }, 'Acepta otra ofrenda en ' + t(Oc.falta('remolino')) + '.')); return; }
    ofr = null;
    body.append(el('p', { class: 'small' }, 'Casi siempre devuelve algo que vale más. A veces, el triple; a veces, una reliquia; a veces, nada.'), el('div', { class: 'row' }, Object.keys(D.REMOLINO.ofrendas).map(r => { const c = { [r]: Oc.ofrenda(r) }; return UI.btn(el('span', null, 'Ofrecer ', UI.costEl(c)), () => { ofr = Oc.ofrecer(r); re(); }, { disabled: !G().canAfford(c) }); })));
  }
  function lugTortuga(body) {
    body.append(el('p', { class: 'small' }, 'Tres trueques nuevos cada día. Todos valen más de lo que entregas.'));
    for (const x of Oc.tratos()) body.append(el('div', { class: 'oc-fila' + (x.hecho ? ' hecho' : '') }, el('div', { class: 'row' }, 'Das ', UI.costEl(x.da), ' y recibes ', UI.costEl(x.por, 1, true)), x.hecho ? el('span', { class: 'small good-t' }, '✔ Hecho') : UI.btn('Trocar', () => { Oc.trocar(x.i); re(); }, { small: true, cls: 'gold', disabled: !G().canAfford(x.da) })));
  }

  // ---------- Buceo ----------
  Oc.abrirBuceo = function () {
    const b0 = S().oce.buceo;
    if (!b0) return;
    UI.modal('buceo', Oc.lugar(b0.id).name, body => {
      const b = S().oce.buceo;
      if (!b) { body.append(el('p', null, 'El buzo ya está en cubierta.'), volver()); return; }
      const l = Oc.lugar(b.id), hay = Object.keys(b.botin).some(r => b.botin[r] > 0), rg = q => Math.round(Oc.riesgo(q) * 100) + '%';
      body.append(el('div', { class: 'oc-buceo' }, corte(b, l), el('div', { class: 'oc-panel' },
        el('div', { class: 'row' }, el('b', null, 'Nivel ' + b.h + ' de ' + l.fondo), el('span', { class: 'oc-aire', title: 'Aire' }, '●'.repeat(b.aire) + '○'.repeat(Math.max(0, Oc.aireMax() - b.aire)), el('span', { class: 'small' }, ' aire'))),
        el('p', { class: 'oc-res' + (b.fin === 'mal' ? ' mal' : '') }, b.txt),
        el('div', { class: 'row' }, el('b', null, 'Lleva: '), hay ? UI.costEl(b.botin, 1, true) : el('span', { class: 'small muted' }, 'nada todavía'), b.rel ? el('span', { class: 'oc-rel' }, ico(Sp.icon('reliquia'), 'ico'), b.fin && D.RELIQUIAS[b.rel] ? D.RELIQUIAS[b.rel].name : 'una reliquia') : ''),
        b.fin ? el('div', { class: 'row' }, UI.btn('Listo', () => { const id = b.id; Oc.cerrarBuceo(); Oc.abrirLugar(id); }, { cls: 'gold' })) : el('div', { class: 'oc-acc' },
          UI.btn(el('span', null, 'Bajar más', el('small', null, b.h >= l.fondo ? 'ya es el fondo' : 'riesgo ' + rg('bajar'))), () => { Oc.accion('bajar'); re(); }, { disabled: b.aire <= 0 || b.h >= l.fondo }),
          UI.btn(el('span', null, 'Registrar', el('small', null, b.h ? 'riesgo ' + rg('registrar') : 'primero baja')), () => { Oc.accion('registrar'); re(); }, { disabled: b.aire <= 0 || !b.h }),
          UI.btn(el('span', null, 'Subir', el('small', null, b.h ? 'guarda todo' : 'sin bucear')), () => { Oc.subir(); if (!S().oce.buceo) Oc.abrirLugar(l.id); else re(); }, { cls: 'gold' })))));
    }, { wide: true });
  };
  let cayendo = 0;
  function corte(b, l) { // el corte del agua: el barco arriba, el pecio al fondo y el buzo a su altura
    const w = 150, h = 210, c = el('canvas', { width: w, height: h, class: 'oc-corte' }), x = c.getContext('2d'), y0 = 34, yf = h - 30, r = (a, q, p, z, k) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(q), p, z); };
    const prof = n => y0 + 12 + (n / l.fondo) * (yf - y0 - 18), meta = b.fin ? y0 + 4 : prof(b.h || 0.1);
    let y = cayendo || y0;
    const nave = Sp.barcoMar('carabela', Sp.ownerColor('p'), false).c, pec = Sp.lugarMar(b.id, 0, true).c, R = U.rng(U.strHash(b.id));
    const peces = Array.from({ length: 7 }, () => [R() * w, y0 + 20 + R() * (yf - y0 - 30), (R() < 0.5 ? -1 : 1) * (4 + R() * 9), Math.floor(R() * 3)]);
    const pinta = () => {
      const T = performance.now() / 1000;
      r(0, 0, w, y0, '#a8d4e4'); r(0, y0 - 9, w, 9, '#8cc4da');
      for (let k = y0; k < h; k++) { const f = (k - y0) / (h - y0); r(0, k, w, 1, 'rgb(' + [Math.round(48 - f * 42), Math.round(136 - f * 112), Math.round(170 - f * 118)].join(',') + ')'); }
      for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(200,240,250,0.07)'; x.beginPath(); x.moveTo(20 + k * 34, y0); x.lineTo(32 + k * 34, y0); x.lineTo(6 + k * 34 + Math.sin(T + k) * 5, h); x.lineTo(-18 + k * 34, h); x.fill(); }
      for (let k = 0; k < w; k += 3) r(k, y0 + Math.round(Math.sin(k / 9 + T * 2)), 3, 1, '#e2f4fa');
      for (let n = 1; n <= l.fondo; n++) { r(0, prof(n), n % 2 ? 4 : 6, 1, n <= b.h ? '#f0c850' : 'rgba(220,240,250,0.5)'); }
      r(0, yf + 8, w, h, '#5a4c34'); for (let k = 0; k < 26; k++) r((k * 37) % w, yf + 8 + ((k * 13) % 16), 2, 1, '#7a6a48');
      x.imageSmoothingEnabled = false; x.globalAlpha = 0.75; x.drawImage(pec, w - 100, yf - 48, 96, Math.round(96 * pec.height / pec.width)); x.globalAlpha = 1;
      x.drawImage(nave, 6, y0 - 38 + Math.round(Math.sin(T * 1.6)), 62, Math.round(62 * nave.height / nave.width));
      for (const p of peces) { const a = (((p[0] + p[2] * T) % (w + 20)) + w + 20) % (w + 20) - 10, k = ['#f0a050', '#e8d060', '#90c0d8'][p[3]], s = Math.sign(p[2]); r(a, p[1], 4, 2, k); r(a - (s > 0 ? 2 : -4), p[1] - 1, 2, 4, k); }
      y += (meta - y) * 0.09; cayendo = Math.abs(meta - y) < 0.4 ? meta : y;
      const bx = 52 + Math.round(Math.sin(T) * 2), by = Math.round(y);
      r(bx + 3, y0 - 4, 1, by - y0 + 4, '#d8c090'); // la manguera
      r(bx, by, 7, 6, '#c89038'); r(bx + 1, by + 1, 5, 4, '#e8bc60'); r(bx + 2, by + 2, 3, 2, '#22424e'); r(bx - 1, by + 6, 9, 7, '#8a6a44'); r(bx - 1, by + 6, 9, 1, '#a8845a'); r(bx, by + 13, 3, 3, '#5a4430'); r(bx + 4, by + 13, 3, 3, '#5a4430');
      if (b.rel) { r(bx + 9, by + 7 + Math.round(Math.sin(T * 4)), 3, 4, '#ffe070'); }
      for (let k = 0; k < 4; k++) { const q = (T * 14 + k * 9) % 34; r(bx + 8 + Math.sin(T * 3 + k) * 2, by - q, 1 + (k % 2), 1 + (k % 2), 'rgba(226,244,250,' + (0.8 - q / 50) + ')'); }
      x.fillStyle = 'rgba(4,10,24,' + Math.min(0.42, (b.h / 12) * 0.45) + ')'; x.fillRect(0, y0 + 30, w, h);
    };
    if (!b.h && !b.fin) { cayendo = 0; y = y0; }
    pinta();
    const paso = () => { if (!c.isConnected) return; pinta(); requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
    return c;
  }

  // ---------- Islas ----------
  function tabIslas(body) {
    body.append(el('p', { class: 'small' }, 'Tus colonias piden cosas. Cada entrega paga oro y las hace crecer: Campamento, Aldea, Villa y Ciudad portuaria. Cada rango suma su bono para siempre. Lo que piden sale de la bodega de tu isla.'));
    const box = el('div', { class: 'oc-islas' });
    for (const k of D.ISLAS_ORDEN.concat(D.ISLAS_LEJOS)) {
      const I = Oc.islaK(k);
      if (!I) continue;
      const i = W.islas.indexOf(I), c = PK.Arch.colonia(i), def = D.ISLAS[k], ed = D.BUILD[D.ISLA_B[k]], hay = G().countB(D.ISLA_B[k]) > 0, why = Oc.porQueNoIsla(k);
      const card = el('div', { class: 'oc-isla' + (c && c.ok ? ' tuya' : '') }, el('div', { class: 'row oc-tit' }, ico(Sp.icon(def.icon), 'ico'), el('b', null, def.name), c && c.ok ? el('span', { class: 'oc-rango' }, D.RANGOS_COL[Oc.rango(k)]) : ''));
      if (!c || !c.ok) card.append(el('p', { class: 'small muted' }, c ? 'El barco de colonos va en camino.' : 'Rasgo: ' + def.rasgo + '. ' + (why || 'Funda una colonia desde el Embarcadero.')), !c && !why ? UI.btn('Embarcadero', () => PK.Arch.abrirEmbarcadero(), { small: true }) : !c && D.ISLAS[k].guarida && Oc.guaridaHallada('calavera') ? UI.btn('Ver a los piratas', () => abrirIsla(k), { small: true }) : '');
      else {
        const o = Oc.colonia(k), base = o.rango ? D.RANGO_META[o.rango - 1] : 0;
        card.append(barra(o.meta ? (o.p - base) / (o.meta - base) : 1, o.meta ? (o.meta - o.p) + (o.meta - o.p === 1 ? ' pedido' : ' pedidos') + ' para ' + D.RANGOS_COL[o.rango + 1] : 'Rango máximo', 'gold'),
          el('div', { class: 'small muted' }, D.ISLA_BONO[k].txt + ' por rango' + (o.rango ? ' (tienes ' + o.rango + ')' : '')));
        if (o.espera > 0) card.append(el('p', { class: 'small' }, 'Próximo pedido en ' + t(o.espera) + '.'));
        else card.append(el('div', { class: 'row' }, 'Pide ', UI.costEl(o.pide)), el('div', { class: 'row small' }, 'Paga ', UI.costEl(o.pago, 1, true)), el('div', { class: 'row' }, UI.btn('Entregar', () => { Oc.entregar(k); re(); }, { small: true, cls: 'gold', disabled: !G().canAfford(o.pide) }), UI.btn('Pedir otra cosa', () => { Oc.cambiarPedido(k); re(); }, { small: true, title: 'El próximo pedido llega en ' + t(D.PEDIDO_COL.cambiar) })));
        card.append(el('div', { class: 'oc-propio small' }, ico(Sp.buildingIcon(D.ISLA_B[k]), 'ico'), hay ? el('span', { class: 'good-t' }, '✔ ' + ed.name) : S().era < ed.era ? el('span', { class: 'muted' }, ed.name + ': Era ' + U.roman(ed.era)) : UI.btn('Construir ' + ed.name, () => { UI.closeModal(); PK.Render.centerOn(I.x, I.y); PK.Input.startPlacing(D.ISLA_B[k]); }, { small: true, title: ed.desc, disabled: G().countAll(D.ISLA_B[k]) > 0 })));
      }
      box.append(card);
    }
    body.append(box);
  }

  // ---------- Rutas ----------
  const elegido = {}, escolta = {};
  function tabRutas(body) {
    const o = S().oce, max = Oc.barcosMax(), libres = o.barcos - o.rutas.length;
    body.append(el('p', { class: 'small' }, 'Manda un mercante cargado a un puerto lejano y vuelve con oro. Cada puerto paga más por dos cosas al día (en dorado). El riesgo es de asalto: si pasa, vuelve con la mitad.'));
    if (!max) { body.append(el('p', null, 'Necesitas la Casa de comercio (Era III).')); return; }
    body.append(el('div', { class: 'oc-aviso' }, el('span', null, el('b', null, 'Mercantes: ' + o.barcos + ' de ' + max), o.barcos ? ' · ' + libres + (libres === 1 ? ' libre' : ' libres') : '', ' · carga ' + Oc.rutaCarga() + ' (menos si es valiosa)'),
      o.barcos < max ? UI.btn(el('span', null, o.barcos ? 'Armar otro ' : 'Armar uno ', UI.costEl(D.RUTAS.barco(o.barcos))), () => { Oc.comprarBarco(); re(); }, { small: true, cls: 'gold', disabled: !G().canAfford(D.RUTAS.barco(o.barcos)) }) : max < D.RUTAS.max ? el('span', { class: 'small muted' }, 'Otro más con la Casa de comercio en nivel ' + (max * 4)) : ''));
    for (const v of o.rutas) body.append(el('div', { class: 'oc-fila' }, UI.resIcon(v.r), el('div', { class: 'oc-crece' }, el('b', null, D.PUERTOS[v.p].name), el('span', { class: 'small muted' }, ' · ' + U.fmt(v.n) + ' de ' + D.RES[v.r].name.toLowerCase() + ' · trae ' + U.fmt(v.pago) + ' de oro'), viaje(v))));
    const box = el('div', { class: 'oc-puertos' });
    for (const id in D.PUERTOS) {
      const P = D.PUERTOS[id], dem = D.rutaDemanda(id), fama = o.fama[id] || 0, nf = D.rutaFama(fama), sig = D.RUTAS.fama[nf];
      const r = elegido[id] || P.pide.slice().sort((a, b) => Oc.rutaLleva(b) * D.COMERCIO_MAR[b] * dem[b] - Oc.rutaLleva(a) * D.COMERCIO_MAR[a] * dem[a])[0], n = Oc.rutaLleva(r);
      box.append(el('div', { class: 'oc-puerto' }, el('b', null, P.name), el('span', { class: 'small' }, P.desc),
        el('div', { class: 'small muted' }, 'Viaje ' + t(Oc.rutaTiempo(id)) + ' · riesgo ' + Math.round(Oc.rutaRiesgo(id, escolta[id]) * 100) + '% · fama ' + nf + '/4' + (sig ? ' (a ' + (sig - fama) + (sig - fama === 1 ? ' viaje' : ' viajes') + ' de subir)' : '')),
        el('div', { class: 'oc-carga', role: 'group', 'aria-label': 'Carga' }, P.pide.map(x => el('button', { class: 'oc-res-b' + (x === r ? ' on' : '') + (dem[x] >= 1.25 ? ' alta' : ''), title: D.RES[x].name + ': pagan ×' + dem[x].toFixed(2).replace('.', ',') + ' · tienes ' + U.fmt(S().res[x] || 0), 'aria-pressed': x === r ? 'true' : 'false', onclick: () => { elegido[id] = x; re(); } }, UI.resIcon(x), el('span', null, '×' + dem[x].toFixed(2).replace('.', ','))))),
        el('div', { class: 'small' }, n >= 10 ? 'Llevas ' + U.fmt(n) + ' de ' + D.RES[r].name.toLowerCase() + ' y te pagan ' : 'Te falta ' + D.RES[r].name.toLowerCase() + ' (al menos 10).', n >= 10 ? el('b', null, U.fmt(Oc.rutaPago(id, r, n)) + ' de oro') : ''),
        el('div', { class: 'row' }, UI.btn('Zarpar', () => { Oc.despachar(id, r, escolta[id]); re(); }, { small: true, cls: 'gold', disabled: libres < 1 || n < 10, title: libres < 1 ? 'No hay mercantes libres' : '' }),
          el('label', { class: 'small' }, el('input', { type: 'checkbox', checked: !!escolta[id], onchange: e => { escolta[id] = e.target.checked; re(); } }), ' Escolta ', UI.costEl(D.RUTAS.escolta)))));
    }
    body.append(box);
  }

  // ---------- Reliquias ----------
  function tabReliquias(body) {
    const o = S().oce, n = Object.keys(o.rel).length;
    body.append(el('p', { class: 'small' }, 'Aparecen al bucear desde el tercer nivel, y casi seguro la primera vez que tocas el fondo de un pecio. Cada una suma un poco para siempre. Tienes ', el('b', null, n + ' de ' + Object.keys(D.RELIQUIAS).length), '.'));
    for (const s in D.RELIQUIA_SETS) {
      const ks = Object.keys(D.RELIQUIAS).filter(k => D.RELIQUIAS[k].set === s), k0 = ks.filter(k => o.rel[k]).length;
      body.append(el('h3', null, D.RELIQUIA_SETS[s].name + ' · ' + k0 + '/' + ks.length), el('p', { class: 'small ' + (k0 === ks.length ? 'good-t' : 'muted') }, (k0 === ks.length ? '✔ ' : 'Completa: ') + D.RELIQUIA_SETS[s].txt),
        el('div', { class: 'oc-rels' }, ks.map(k => el('div', { class: 'oc-reli' + (o.rel[k] ? ' si' : '') }, ico(reliquiaIco(k), 'oc-ico'), el('b', null, o.rel[k] ? D.RELIQUIAS[k].name : '???'), el('span', { class: 'small' }, o.rel[k] ? D.RELIQUIAS[k].txt : 'En el fondo del mar')))));
    }
    const sitios = Oc.lugares().filter(l => l.tipo === 'pecio' && Oc.hallado(l.id));
    body.append(el('h3', null, 'Dónde bucear'), sitios.length ? sitios.map(l => el('div', { class: 'oc-fila' }, ico(Sp.lugarIcono(l.id)), el('div', { class: 'oc-crece' }, el('b', null, l.name), el('div', { class: 'small muted' }, estado(l.id))), UI.btn('Abrir', () => Oc.abrirLugar(l.id), { small: true }))) : el('p', { class: 'small muted' }, 'Todavía no encuentras ningún pecio: explora con la Carabela.'));
  }
  // Un dibujo de 12 × 12 por reliquia
  const RM = {
    brujula: ['..kkkkkk', '.kwwwwwwk', 'kwwwrwwwwk', 'kwwrrrwwwk', 'kwwwrwwwwk', 'kwwwbwwwwk', 'kwwbbbwwwk', 'kwwwbwwwwk', '.kwwwwwwk', '..kkkkkk'],
    astrolabio: ['...kyk', '..kkkkk', '.kyyyyyk', 'kyokokoyk', 'kykoooky', 'kyooroyyk', 'kykoookyk', 'kyokokoyk', '.kyyyyyk', '..kkkkk'],
    catalejo: ['.......kkk', '......kyyk', '.....kyok', '....koyk', '...koyk', '..kyok', '.kooyk', 'kwwok', 'kwwk', '.kk'],
    campana: ['...kk', '...kyk', '..kgggk', '.kgGgggk', '.kgGgggk', '.kgggggk', 'kgggggggk', 'kGGGGGGGk', '.kkkokkk', '...kook'],
    tridente: ['k..k..k', 'y..y..y', 'y..y..y', 'yk.y.ky', 'kyyyyyk', '...y', '...o', '...y', '...o', '...y'],
    mascara: ['.kkkkkkk', 'krrrrrrrk', 'krRrrrRrk', 'krkkrkkrk', 'krkwrwkrk', 'krrrRrrrk', '.krrkrrk', '.krkkkrk', '..krrrk', '...kkk'],
    anillo: ['....kk', '...kbbk', '...kbLk', '..kykkyk', '.kyk..kyk', 'kyk....kyk', 'kyk....kyk', '.kyk..kyk', '..kyyyyk', '...kkkk'],
    corona: ['', 'k..k..k..k', 'yk.yk.ky.y', 'yyyyyyyyyy', 'ygyyryygyy', 'yyyyyyyyyy', 'oooooooooo', '.g..g...g', '.g......g', ''],
    ancla: ['...kyk', '...yky', '...kyk', '.yyyyyyy', '....y', 'y...y...y', 'yy..y..yy', '.yy.y.yy', '..yyyyy', '....y'],
    jarra: ['..kkkk', '..kook', '.kooook', 'koooookkk', 'koOoook.k', 'koOoook.k', 'koOoookk', 'kooooook', '.kooook', '..kkkk'],
    caracola: ['....kk', '...krrk', '..krwrrk', '.krwrwrrk', 'krwrkrwrrk', 'krrwrrwrk', '.krrwwrrk', '..krrrrk', '...krrk', '....kk'],
    cofre: ['.kkkkkkkk', 'kooooooook', 'kyyyyyyyyk', 'kooooooook', 'kkkkyykkkk', 'kooykkyook', 'koooyyoook', 'kooooooook', 'kyyyyyyyyk', 'kkkkkkkkkk'],
  }, RP = { k: '#2a1a10', y: '#f0c850', o: '#a8703a', O: '#e0b070', w: '#f4eedc', r: '#e07a80', R: '#a84050', b: '#4a90c0', L: '#d0f0ff', g: '#5a9a80', G: '#a8d8c0' }, RC = {};
  function reliquiaIco(k) {
    if (RC[k]) return RC[k];
    const c = el('canvas', { width: 12, height: 12 }), x = c.getContext('2d');
    RM[k].forEach((f, y) => { for (let i = 0; i < f.length; i++) { const col = RP[f[i]]; if (col) { x.fillStyle = col; x.fillRect(i + 1, y + 1, 1, 1); } } });
    return (RC[k] = c.toDataURL());
  }

  // ---------- Almirantazgo ----------
  function tabAlmirante(body) {
    const o = S().oce;
    body.append(el('p', { class: 'small' }, 'Mejoras permanentes, de hasta ' + D.ALMIRANTE_MAX + ' niveles. Se pagan con perlas, ron y obsidiana: los dan los edificios propios de cada isla, el buceo y las guaridas.'),
      el('div', { class: 'row' }, ['perla', 'ron', 'obsidiana', 'especias'].map(r => el('span', { class: 'amt' }, UI.resIcon(r), U.fmt(S().res[r] || 0)))));
    const box = el('div', { class: 'oc-mej' });
    for (const id in D.ALMIRANTE) {
      const A = D.ALMIRANTE[id], l = o.mej[id] || 0, c = D.almiranteCosto(id, l), max = l >= D.ALMIRANTE_MAX;
      box.append(el('div', { class: 'oc-mejora' + (max ? ' max' : '') }, ico(Sp.icon(A.icon)), el('div', { class: 'oc-crece' }, el('b', null, A.name), el('div', { class: 'small' }, A.txt + ' por nivel'), el('div', { class: 'oc-niv', 'aria-label': 'Nivel ' + l + ' de ' + D.ALMIRANTE_MAX }, Array.from({ length: D.ALMIRANTE_MAX }, (_, i) => el('i', { class: i < l ? 'on' : '' })))),
        max ? el('span', { class: 'small good-t' }, 'Al máximo') : el('div', { class: 'oc-compra' }, UI.costEl(c), UI.btn('Mejorar', () => { Oc.mejorar(id); re(); }, { small: true, cls: 'gold', disabled: !G().canAfford(c) }))));
    }
    body.append(box);
  }

  // ---------- Encuentros ----------
  Oc.abrirEncuentro = function () {
    let fin = null;
    if (!Oc.encuentro()) return;
    UI.modal('encuentro', Oc.encuentro().name, body => {
      if (fin) { body.append(el('p', { class: 'oc-res' + (fin.bien ? '' : ' mal') }, fin.txt), Object.keys(fin.loot).length ? el('div', { class: 'row' }, el('b', null, 'Recibes: '), UI.costEl(fin.loot, 1, true)) : '', fin.buff ? el('p', { class: 'good-t' }, D.BALLENAS.txt + '.') : '', UI.btn('Listo', () => UI.closeModal(), { cls: 'gold' })); return; }
      const e = Oc.encuentro(), era = Math.max(2, S().era);
      if (!e) { body.append(el('p', null, 'Ya pasó.')); return; }
      body.append(el('p', null, e.txt), el('div', { class: 'oc-ops' }, e.ops.map((op, i) => {
        const c = op.costo && op.costo(era);
        return el('div', { class: 'oc-op' }, UI.btn(op.label, () => { fin = Oc.elegir(i); re(); }, { cls: i ? '' : 'gold', disabled: !!c && !G().canAfford(c) }),
          el('div', { class: 'small' }, c ? el('span', null, 'Cuesta ', UI.costEl(c)) : 'Gratis', op.premio ? el('span', null, ' · da ', UI.costEl(op.premio(era), 1, true)) : '', op.colonos ? ' · llegan ' + op.colonos + ' colonos' : '', op.buff ? ' · ' + D.BALLENAS.txt : '', op.azar ? ' · sale bien ' + Math.round(op.azar * 100) + '% de las veces' : ''));
      })), el('p', { class: 'small muted' }, 'Quedan ' + t(e.falta) + '. No elegir no cuesta nada.'));
    });
  };

  // Guaridas en la pestaña «Atacar» de la Dársena (ui/cuartel.js)
  Oc.guaridasEl = function (preparar) {
    const box = el('div', null, el('h3', null, 'Guaridas'));
    const ids = Object.keys(D.GUARIDAS).filter(id => Oc.guaridaHallada(id) && !(D.GUARIDAS[id].unica && S().oce.calavera));
    if (!ids.length) box.append(el('p', { class: 'small muted' }, 'Todavía no encuentras ninguna. La Carabela las descubre (Mundo → Carta náutica).'));
    for (const id of ids) {
      const pv = Oc.guaridaPv(id), why = Oc.guaridaPorQueNo(id);
      box.append(el('div', { class: 'raid-row dungeon' }, ico(Sp.lugarIcono(id), 'dg-ico'), el('div', { class: 'dg-info' }, el('b', null, pv.name), el('div', { class: 'small muted' }, UI.enemyText(pv.enemy) + ' · fuerza aprox. ' + U.fmt(pv.power)), el('div', { class: 'small' }, UI.costEl(pv.loot, 1, true))),
        why ? el('span', { class: 'muted small' }, why) : UI.btn('Preparar', () => preparar({ guarida: id }), { small: true, cls: 'gold' })));
    }
    return box;
  };
})();
