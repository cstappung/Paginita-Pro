// pk-88: la ventana del Árbol del Reino. Arriba, el árbol en grande (animado, de día o de noche) y, al lado, su nombre,
// su etapa, el botón de regar y el calendario de 60 riegos con lo que abre cada uno. Abajo, cuatro pestañas para
// adornarlo: Adornos (un hueco a la vez, o todos de un golpe), Copa, Suelo y Extras. Las reglas viven en js/arbol.js.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, UI = PK.UI;
  const el = (...a) => U.el(...a);
  const G = () => PK.Game, A = () => PK.Arbol;
  let tab = 'adornos', hueco = 0, noche = false, raf = 0, elegido = null; // elegido: [tipo, color] del último adorno tocado

  const QUE = { etapa: '🌳', adorno: '🎀', hojas: '🍃', suelo: '🟫', extra: '🪑', hueco: '➕' };
  const listaAbre = ab => ab.map(x => (x.que === 'etapa' ? 'etapa «' + x.name + '»' : x.que === 'hueco' ? x.name : x.name)).join(', ');

  UI.regarArbol = function () {
    const r = A().regar();
    if (!r) return;
    A().efectoRiego();
    const e = A().ETAPAS[r.etapa], ab = r.abre.filter(x => x.que !== 'etapa');
    if (r.nueva) { if (PK.Sfx) PK.Sfx.play('level'); UI.toast('🌳 ¡Tu árbol ahora es un ' + e.name + '! ' + e.txt + (ab.length ? ' Se abre: ' + listaAbre(ab) + '.' : ''), 'epic'); }
    else UI.toast('💧 Riego ' + r.d + '. ' + (ab.length ? 'Se abre: ' + listaAbre(ab) + '.' : 'Vuelve mañana para el siguiente.'), ab.length ? 'epic' : 'good');
    G().save();
    UI.rerender();
    UI.refreshPanel(true);
  };

  // el árbol en grande, en un lienzo que se anima solo mientras está en la página
  function vista(a) {
    const Ar = A(), L = Ar.LIENZO, z = 2;
    const spr0 = Ar.cuadro(a, 0, PK.Vida ? PK.Vida.estacion() : 1);
    const y0 = Math.max(0, Math.min(spr0._techo - 14, L.CH - 96)), H = L.CH - y0;
    const c = el('canvas', { class: 'arb-lienzo', width: L.CW * z, height: H * z, title: 'Toca un adorno del árbol para elegir ese hueco' });
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const glow = document.createElement('canvas');
    glow.width = glow.height = 32;
    function dibujar() {
      const t = performance.now() / 1000, f = Math.floor(t / 0.45) % 4, spr = Ar.cuadro(a, f, PK.Vida ? PK.Vida.estacion() : 1);
      const cielo = ctx.createLinearGradient(0, 0, 0, H * z);
      if (noche) { cielo.addColorStop(0, '#0b1230'); cielo.addColorStop(1, '#1c2a44'); } else { cielo.addColorStop(0, '#a8d4f0'); cielo.addColorStop(1, '#e4f2d8'); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.fillStyle = cielo; ctx.fillRect(0, 0, c.width, c.height);
      if (noche) for (let i = 0; i < 26; i++) { const x = U.hash(i, 1, 7) * c.width, y = U.hash(i, 2, 7) * c.height * 0.6; ctx.fillStyle = 'rgba(255,255,240,' + (0.4 + 0.5 * Math.abs(Math.sin(t + i))) + ')'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
      ctx.drawImage(spr.c, 0, y0, L.CW, H, 0, 0, L.CW * z, H * z);
      if (noche) {
        ctx.fillStyle = 'rgba(6,10,36,0.5)'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.globalCompositeOperation = 'lighter';
        for (const [x, y, r, col] of spr.luces) {
          const g = ctx.createRadialGradient((x) * z, (y - y0) * z, 0, x * z, (y - y0) * z, r * z);
          g.addColorStop(0, 'rgba(' + col.map(Math.round).join(',') + ',' + (0.55 + 0.15 * Math.sin(t * 3 + x)) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect((x - r) * z, (y - y0 - r) * z, r * 2 * z, r * 2 * z);
        }
        if (a.extras && a.extras.luciernagas && a.d >= 25) for (let i = 0; i < 14; i++) {
          if (Math.sin(t * 2.5 + i * 1.3) <= 0.1) continue;
          const fx = L.GX + Math.sin(t * 0.6 + i * 1.7) * 40, fy = L.GY - 30 + Math.sin(t * 0.9 + i * 2.3) * 26 - (i % 3) * 8;
          ctx.fillStyle = 'rgba(232,255,144,0.9)'; ctx.fillRect(Math.round(fx * z), Math.round((fy - y0) * z), 2, 2);
          ctx.fillStyle = 'rgba(232,255,144,0.18)'; ctx.fillRect(Math.round(fx * z) - 3, Math.round((fy - y0) * z) - 3, 8, 8);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      // el hueco elegido, con un aro que late
      if (tab === 'adornos' && hueco < Ar.huecos(a.d)) {
        const p = Ar.posHueco(a, hueco);
        if (p) { ctx.strokeStyle = 'rgba(255,240,150,' + (0.55 + 0.45 * Math.sin(t * 6)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0] * z, (p[1] + 3 - y0) * z, 9, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
    function bucle() { if (!document.body.contains(c)) { raf = 0; return; } dibujar(); raf = requestAnimationFrame(bucle); }
    if (raf) cancelAnimationFrame(raf);
    dibujar();
    raf = requestAnimationFrame(bucle);
    c.addEventListener('pointerdown', ev => {
      const n = Ar.huecos(a.d);
      if (!n) return;
      const r = c.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * L.CW, y = ((ev.clientY - r.top) / r.height) * H + y0;
      let mejor = -1, md = 12;
      for (let i = 0; i < n; i++) { const p = Ar.posHueco(a, i); if (!p) continue; const d = Math.hypot(p[0] - x, p[1] + 3 - y); if (d < md) { md = d; mejor = i; } }
      if (mejor >= 0) { hueco = mejor; tab = 'adornos'; UI.rerender(); }
    });
    return el('div', { class: 'arb-vista' }, c,
      el('div', { class: 'row' }, UI.btn(noche ? '☀️ Ver de día' : '🌙 Ver de noche', () => { noche = !noche; UI.rerender(); }, { small: true })));
  }

  function calendario(a) {
    const Ar = A(), hoy = Ar.regadoHoy(), wrap = el('div', { class: 'arb-cal' });
    const fila = (desde, hasta, titulo) => {
      const g = el('div', { class: 'arb-dias' });
      for (let n = desde; n <= hasta; n++) {
        const ab = Ar.abreEn(n), hecho = a.d >= n, prox = n === a.d + 1, cosas = ab.filter(x => x.que !== 'hueco');
        const ico = cosas.length ? QUE[cosas[0].que] : '';
        g.append(el('span', { class: 'arb-dia' + (hecho ? ' ok' : '') + (prox ? (hoy ? ' manana' : ' hoy') : '') + (cosas.length ? ' premio' : ''), title: 'Riego ' + n + (ab.length ? ': ' + listaAbre(ab) : '') }, hecho ? '💧' : ico || String(n)));
      }
      wrap.append(el('div', { class: 'small muted' }, titulo), g);
    };
    fila(1, Ar.CRECE, 'Crecimiento: riegos 1 a ' + Ar.CRECE);
    if (a.d >= 20) fila(Ar.CRECE + 1, Ar.MAX, 'Edad de oro: riegos ' + (Ar.CRECE + 1) + ' a ' + Ar.MAX);
    return wrap;
  }

  function cabecera(body, a) {
    const Ar = A(), ei = Ar.etapaDe(a.d), e = Ar.ETAPAS[ei], sg = Ar.siguiente(a.d), ant = Ar.ETAPAS[ei].d;
    const nombre = el('input', { id: 'arb-nombre', type: 'text', maxlength: 28, value: a.nombre || '', placeholder: 'Ponle un nombre', translate: 'no', 'aria-label': 'Nombre del árbol' });
    nombre.addEventListener('change', () => { Ar.nombrar(nombre.value); G().save(); });
    const info = el('div', { class: 'arb-info' },
      nombre,
      el('div', null, el('b', null, e.name), el('span', { class: 'small muted' }, ' · ' + a.d + (a.d === 1 ? ' riego' : ' riegos'))),
      el('p', { class: 'small' }, e.txt),
      sg ? el('div', { class: 'arb-prog' }, el('div', { class: 'arb-prog-in', style: 'width:' + Math.round(((a.d - ant) / (sg.d - ant)) * 100) + '%' }), el('span', null, sg.name + ' en ' + (sg.d - a.d) + (sg.d - a.d === 1 ? ' riego' : ' riegos'))) : el('p', { class: 'small good-t' }, 'Llegó a lo más alto. Puedes seguir regándolo: lleva la cuenta de sus anillos.'),
      Ar.puede() ? UI.btn('💧 Regar hoy', () => UI.regarArbol(), { cls: 'gold' }) : el('p', { class: 'arb-ya' }, 'Ya lo regaste hoy. Vuelve mañana para el riego ' + (a.d + 1) + '.'),
      el('p', { class: 'small muted' }, 'Un riego por día. Nunca se marchita: si faltas, solo te espera.'));
    const px = Ar.proximo(a.d);
    if (px) info.append(el('p', { class: 'small' }, (px.d === a.d + 1 ? 'El próximo riego abre: ' : 'En el riego ' + px.d + ' se abre: ') + listaAbre(px.ab) + '.'));
    body.append(el('div', { class: 'arb-top' }, vista(a), info));
    body.append(calendario(a));
  }

  function pestanaAdornos(body, a) {
    const Ar = A(), n = Ar.huecos(a.d);
    if (!n) { body.append(el('p', { class: 'small muted' }, 'Cuando llegue a Arbolito (riego 6) le salen los primeros huecos para adornos, y cada riego después suma más (hasta ' + Ar.HUECOS_MAX + ').')); return; }
    if (hueco >= n) hueco = 0;
    const viv = Ar.adornosVivos(a), g = el('div', { class: 'arb-huecos' });
    for (let i = 0; i < n; i++) {
      const q = viv[i];
      g.append(el('button', { class: 'arb-hueco' + (i === hueco ? ' on' : ''), title: 'Hueco ' + (i + 1) + (q ? ': ' + Ar.ADORNOS[q[0]].name : ' (vacío)'), onclick: () => { hueco = i; UI.rerender(); } },
        q ? el('img', { src: Ar.icono(q[0], q[1]), alt: '' }) : el('span', null, String(i + 1))));
    }
    body.append(el('p', { class: 'small muted' }, n + ' huecos (' + viv.filter(Boolean).length + ' con adorno). Elige un hueco aquí o tocándolo en el árbol, y después el adorno y su color.'), g);
    const pal = el('div', { class: 'arb-paleta' });
    for (const id in Ar.ADORNOS) {
      const d = Ar.ADORNOS[id], abierto = a.d >= d.dia;
      pal.append(el('div', { class: 'arb-ad' + (abierto ? '' : ' cerrado') },
        el('span', { class: 'arb-ad-n' }, d.name, d.luz ? el('span', { class: 'small muted', title: 'Brilla de noche' }, ' ✦') : null),
        abierto ? el('div', { class: 'arb-cols' }, d.cols.map(col => el('button', {
          class: 'arb-col' + (viv[hueco] && viv[hueco][0] === id && viv[hueco][1] === col ? ' on' : ''), title: d.name + ' · ' + A().COLORES[col][0],
          onclick: () => { if (Ar.ponerAdorno(hueco, id, col)) { elegido = [id, col]; let s = hueco + 1; while (s < n && viv[s]) s++; if (s < n) hueco = s; G().save(); UI.rerender(); } },
        }, el('img', { src: Ar.icono(id, col), alt: A().COLORES[col][0] })))) : el('span', { class: 'small muted' }, '🔒 riego ' + d.dia)));
    }
    body.append(pal);
    const disp = Object.keys(Ar.ADORNOS).filter(k => a.d >= Ar.ADORNOS[k].dia);
    body.append(el('div', { class: 'row' },
      viv[hueco] ? UI.btn('Quitar de este hueco', () => { Ar.ponerAdorno(hueco, null); G().save(); UI.rerender(); }, { small: true }) : null,
      elegido ? UI.btn('Llenar los vacíos con ' + Ar.ADORNOS[elegido[0]].name.toLowerCase(), () => { for (let i = 0; i < n; i++) if (!viv[i]) Ar.ponerAdorno(i, elegido[0], elegido[1]); G().save(); UI.rerender(); }, { small: true }) : null,
      UI.btn('🎲 Al azar', () => { for (let i = 0; i < n; i++) { const t = disp[Math.floor(Math.random() * disp.length)], c = Ar.ADORNOS[t].cols; Ar.ponerAdorno(i, t, c[Math.floor(Math.random() * c.length)]); } G().save(); UI.rerender(); }, { small: true }),
      UI.btn('Vaciar todo', () => { a.adornos = []; G().save(); UI.rerender(); }, { small: true })));
  }

  function pestanaLista(body, a, que, tabla, muestra) {
    const Ar = A(), g = el('div', { class: 'arb-opc' });
    for (const id in tabla) {
      const d = tabla[id], abierto = a.d >= d.dia, on = a[que] === id;
      g.append(el('button', { class: 'arb-op' + (on ? ' on' : '') + (abierto ? '' : ' cerrado'), disabled: !abierto, onclick: () => { if (Ar.elegir(que, id)) { G().save(); UI.rerender(); } } },
        muestra ? muestra(id, d) : null, el('span', null, d.name), abierto ? null : el('span', { class: 'small muted' }, '🔒 riego ' + d.dia)));
    }
    body.append(g);
  }
  const muestraHojas = (id, d) => {
    const pal = d.pal || [[46, 100, 40], [216, 116, 40], [246, 250, 255], [130, 194, 84]];
    return el('span', { class: 'arb-sw' }, pal.map(c => el('i', { style: 'background:rgb(' + c.join(',') + ')' })));
  };

  function pestanaExtras(body, a) {
    const Ar = A(), g = el('div', { class: 'arb-opc' });
    for (const id in Ar.EXTRAS) {
      const d = Ar.EXTRAS[id], abierto = a.d >= d.dia, on = abierto && !!(a.extras && a.extras[id]);
      g.append(el('button', { class: 'arb-op' + (on ? ' on' : '') + (abierto ? '' : ' cerrado'), disabled: !abierto, 'aria-pressed': on ? 'true' : 'false', onclick: () => { if (Ar.extra(id, !on)) { G().save(); UI.rerender(); } } },
        el('span', null, (on ? '☑ ' : '☐ ') + d.name), d.luz ? el('span', { class: 'small muted' }, ' ✦') : null, abierto ? null : el('span', { class: 'small muted' }, '🔒 riego ' + d.dia)));
    }
    body.append(g);
  }

  function sinArbol(body) {
    const g = G(), b = A().edificio();
    if (g.enMar()) { body.append(el('p', null, 'El Árbol del Reino crece en tu tierra. Vuelve a tu reino para verlo.')); return; }
    if (b && !b.done) { body.append(el('p', null, 'Tus aldeanos lo están plantando (' + Math.round(b.progress * 100) + '%). Cuando terminen, ya se puede regar.')); return; }
    body.append(el('p', null, 'Un árbol que es solo tuyo. Lo plantas una vez y lo riegas una vez al día: con cada riego crece, y con 30 riegos se hace el Árbol del Reino. Después sigue su edad de oro, hasta el riego 60.'));
    body.append(el('p', null, 'Los riegos abren adornos (cintas, faroles, campanitas, pájaros, estrellas, cristales…) en los colores que elijas, copas de otros colores (otoño, cerezo, plata, oro, aurora), suelos y extras como un columpio, una casita en el árbol o luciérnagas de noche.'));
    body.append(el('p', { class: 'small muted' }, 'Nunca se marchita: si un día no vienes, te espera. Es solo para lucirlo: no da recursos.'));
    const costo = D.BUILD.arbol.cost;
    body.append(el('div', { class: 'row' }, UI.btn('🌱 Plantar el Árbol del Reino (' + Object.keys(costo).map(k => costo[k] + ' ' + (D.RES[k] ? D.RES[k].name.toLowerCase() : k)).join(', ') + ')', () => {
      if (!g.canAfford(costo)) { UI.toast('Te falta para la semilla.', 'bad'); return; }
      UI.closeModal();
      g.placing = { type: 'arbol', armed: false };
      UI.refreshPanel(true);
      UI.toast(UI.hint('Elige dónde plantarlo: necesita un lugar de 3×3.', 'Toca dónde plantarlo: necesita un lugar de 3×3.'), 'good');
    }, { cls: 'gold' })));
  }

  UI.openArbol = function (t) {
    if (t) tab = t;
    UI.modal('arbol', D.BUILD.arbol.name, body => {
      if (!A().plantado()) { sinArbol(body); return; }
      const a = A().st();
      body.closest('.modal').querySelector('#modal-title').textContent = A().nombre();
      cabecera(body, a);
      const tabs = [['adornos', 'Adornos'], ['hojas', 'Copa'], ['suelo', 'Suelo'], ['extras', 'Extras']];
      body.append(el('div', { class: 'book-tabs bar-tabs' }, tabs.map(([id, txt]) => el('button', { class: 'book-tab' + (tab === id ? ' on' : ''), onclick: () => { tab = id; UI.rerender(true); } }, txt))));
      if (tab === 'adornos') pestanaAdornos(body, a);
      else if (tab === 'hojas') { pestanaLista(body, a, 'hojas', A().HOJAS, muestraHojas); body.append(el('p', { class: 'small muted' }, '«Según la estación» cambia sola: verde claro en primavera, verde en verano, otoño en otoño y escarcha en invierno.')); }
      else if (tab === 'suelo') pestanaLista(body, a, 'suelo', A().SUELOS);
      else pestanaExtras(body, a);
    }, { wide: true, cls: 'arb-modal' });
  };
})();
