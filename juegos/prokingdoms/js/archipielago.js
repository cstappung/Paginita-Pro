// El Archipiélago de Bruma en juego (Fase 9, entrega «b», pk-28): colonias en las otras islas, la Casa de comercio y
// la marea en la barra de arriba. Solo hace algo en el mar (G.enMar()); en la tierra sus funciones no se llaman.
//
// Colonias: el Embarcadero de colonos arma un barco que lleva colonos (aldeanos que dejan tu isla) y materiales a
// una isla con rasgo. La travesía tarda según la distancia y se cuenta por la hora real (S.colonias[].llega), así que
// también termina sin conexión. Al llegar: la isla se descubre, pasa a ser tu territorio (sus parcelas, que se
// reponen en cada carga desde S.colonias porque el mapa se rearma) y aparece el Muelle de la colonia, el acopio de
// esa isla. Los aldeanos de cada isla dejan lo que juntan en un acopio de su misma isla (G.findDrop usa islaDe).
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World, Sp = PK.Sprites;
  const A = (PK.Arch = {});
  const G = () => PK.Game;
  const S = () => PK.Game.state;
  const el = (...a) => U.el(...a);
  const toast = (t, k, act) => PK.UI && PK.UI.toast(t, k, act);

  // ---------- Islas ----------
  // índice de la isla (en W.islas) que contiene ese punto, o -1 en el agua lejos de todo
  A.islaDe = function (x, y) {
    const L = W.islas;
    if (!L) return -1;
    let best = -1, bd = 1e9;
    for (let i = 0; i < L.length; i++) {
      const I = L[i], d = Math.hypot(x - I.x, y - I.y);
      if (d < I.r * 1.6 + 2 && d < bd) { bd = d; best = i; }
    }
    return best;
  };
  A.islas = () => (W.islas || []).map((I, i) => ({ i, I, def: D.ISLAS[I.k] || null })).filter(o => o.def);
  A.colonia = i => (S().colonias || []).find(c => c.isla === i);
  A.coloniasHechas = () => (S().colonias || []).filter(c => c.ok).length;
  A.maxColonias = () => G().best('embarcadero', 'colonias') || 0;
  const embarcadero = () => G().buildings.find(b => b.owner === 'p' && b.type === 'embarcadero' && b.done);

  A.init = function (st) {
    if (!G().enMar()) return;
    st.colonias = st.colonias || [];
    // el Capataz reparte entre los recursos del mar (con sus nombres de acá)
    const Au = PK.Auto;
    Au.RES = D.RAW_MAR.slice();
    for (const k of ['ore', 'marble', 'gems', 'dig']) delete Au.JOBS[k];
    for (const r of Au.RES) Au.JOBS[r] = Object.assign({}, Au.JOBS[r], { name: D.RES[r].name, icon: r });
    Au.JOBS.food.hint = 'cabañas de pescadores libres o almejas';
    Au.JOBS.salitre.hint = 'salinas libres o salitrales';
    // pk-100: lo de los edificios propios de cada isla
    for (const k in D.ISLA_B || {}) { const def = D.BUILD[D.ISLA_B[k]]; if (def.farmRes && !['gold', 'especias'].includes(def.farmRes)) Au.JOBS[def.farmRes].hint = def.name + ' (' + D.ISLAS[k].name + ')'; }
    const w = st.auto.w;
    if (w.fibra === undefined) Object.assign(w, { fibra: 2, salitre: 1, especias: 0, ore: 0, marble: 0, gems: 0 });
    for (const r of D.RAW_MAR) if (w[r] === undefined) w[r] = 1;
    for (const c of st.colonias) if (c.ok) territorio(c.isla);
    A.repatriar();
  };
  // pk-96: hasta pk-95 el rescate de aldeanos «atrapados» mandaba a la isla de casa a los colonos que esperaban la
  // marea baja junto al arrecife (o su muelle con lugar). Quedaban ahí con el trabajo de su colonia, sin poder cruzar,
  // y ocupando sus puestos: la colonia no juntaba nada. Al cargar, cada uno vuelve junto al edificio para el que trabaja.
  A.repatriar = function () {
    const g = G();
    let n = 0;
    for (const u of g.units) {
      if (u.owner !== 'p' || u.kind !== 'v' || u.inside || !u.task) continue;
      const id = u.task.base || u.task.b, b = id && g.bById.get(id);
      if (!b) continue;
      const ib = A.islaDe(b.cx, b.cy), iu = A.islaDe(u.x, u.y);
      if (ib < 0 || iu < 0 || ib === iu) continue;
      const p = W.freeAround(b.x, b.y, b.x + b.w - 1, b.y + b.h - 1, b.cx, b.cy);
      if (!p || A.islaDe(p[0] + 0.5, p[1] + 0.5) !== ib) continue;
      u.x = p[0] + 0.5; u.y = p[1] + 0.5; u.path = []; u.fails = 0; u.wait = 0; u.mareaWait = false; u.hugId = null;
      u.stX = u.x; u.stY = u.y; u.stS = 0;
      if (u.task.t === 'gather') u.task.node = -1;
      n++;
    }
    if (n) { g.baseSucia(); setTimeout(() => toast(n + (n === 1 ? ' colono que había quedado en la isla equivocada volvió' : ' colonos que habían quedado en la isla equivocada volvieron') + ' a su colonia.', 'info'), 1500); }
    return n;
  };
  function territorio(i) {
    const I = W.islas && W.islas[i];
    if (!I || !W.terr) return;
    const P = W.PW, R = I.r + 3;
    for (let py = 0; py < P; py++) for (let px = 0; px < P; px++) {
      const cx = (px + 0.5) * D.PARCEL, cy = (py + 0.5) * D.PARCEL;
      if (Math.hypot(cx - I.x, cy - I.y) <= R + D.PARCEL * 0.5) W.terr[py * P + px] = D.MY_SLOT + 1;
    }
    W.terrVer++;
  }

  // ---------- Fundar ----------
  A.porQueNo = function (i) {
    const st = S(), I = W.islas[i], e = embarcadero();
    if (!e) return 'Construye el Embarcadero de colonos.';
    if (A.colonia(i)) return A.colonia(i).ok ? 'Ya es tu colonia.' : 'El barco ya va en camino.';
    const lejos = PK.Oceano && PK.Oceano.porQueNoIsla(I && I.k); // pk-100: Calavera se conquista y las Ruinas se descubren
    if (lejos) return lejos;
    if ((st.colonias || []).length >= A.maxColonias()) return 'Tu Embarcadero admite ' + A.maxColonias() + (A.maxColonias() === 1 ? ' colonia' : ' colonias') + ': súbelo de nivel para fundar más.';
    if (A.colonos().length < D.colonia.colonos + 2) return 'Necesitas al menos ' + (D.colonia.colonos + 2) + ' colonos en tu isla (se van ' + D.colonia.colonos + ').';
    if (!G().canAfford(A.costo())) return 'Te faltan materiales para el barco.';
    return I ? null : 'Esa isla no existe.';
  };
  A.costo = () => D.colonia.costo((S().colonias || []).length);
  A.viaje = i => { const I = W.islas[i], [hx, hy] = D.PLAYER_HOME; return D.colonia.viaje(Math.hypot(I.x - hx, I.y - hy)); };
  // los colonos salen de tu isla (la de casa): primero los que no hacen nada
  A.colonos = () => G().units.filter(u => u.owner === 'p' && u.kind === 'v' && !u.inside && A.islaDe(u.x, u.y) === 0)
    .sort((a, b) => (a.task ? 1 : 0) - (b.task ? 1 : 0));
  A.fundar = function (i) {
    const why = A.porQueNo(i);
    if (why) { toast(why, 'warn'); return false; }
    const g = G(), st = S(), costo = A.costo();
    if (!g.pay(costo)) return false;
    const van = A.colonos().slice(0, D.colonia.colonos);
    for (const u of van) g.removeUnit(u);
    const ahora = Date.now();
    st.colonias.push({ isla: i, k: W.islas[i].k, n: van.length, sale: ahora, llega: ahora + A.viaje(i) * 1000, ok: false });
    toast('Zarpó el barco de colonos hacia la ' + D.ISLAS[W.islas[i].k].name + '. Llega en ' + U.fmtTime(A.viaje(i)) + '.', 'good');
    return true;
  };
  function llegar(c) {
    const g = G(), I = W.islas[c.isla];
    c.ok = true;
    g.revealAt(I.x, I.y, I.r + 6);
    territorio(c.isla);
    // el muelle de la colonia va en la playa, mirando hacia tu isla
    const [hx, hy] = D.PLAYER_HOME, ang = Math.atan2(hy - I.y, hx - I.x);
    let p = null;
    for (let d = I.r * 0.75; d >= 0 && !p; d -= 1) p = W.findFreeRect(I.x + Math.cos(ang) * d - 1, I.y + Math.sin(ang) * d - 1, 2, 2, 3, true);
    const b = p ? g.addBuilding('colonia', 'p', p[0], p[1], true) : null;
    if (b) for (let k = 0; k < c.n; k++) g.spawnVillager(b);
    g.stat('colonias', 1);
    toast('¡Fundaste una colonia en la ' + D.ISLAS[c.k].name + '! Tus colonos ya trabajan ahí (' + D.ISLAS[c.k].rasgo + ').', 'epic', b ? { label: 'Ver', fn: () => PK.Render.centerOn(b.cx, b.cy) } : null);
  }
  // Más colonos para una colonia que ya existe: dos por viaje, por comida.
  A.REFUERZO = { n: 2, costo: { food: 150, wood: 60 } };
  A.reforzar = function (i) {
    const c = A.colonia(i), g = G();
    if (!c || !c.ok) return false;
    if (c.refuerzo && c.refuerzo > Date.now()) { toast('Ya va un barco con colonos a esa isla.', 'info'); return false; }
    if (A.colonos().length < A.REFUERZO.n + 2) { toast('Te quedan pocos colonos en tu isla.', 'warn'); return false; }
    if (!g.pay(A.REFUERZO.costo)) { toast('Te falta comida o teca para el viaje.', 'warn'); return false; }
    for (const u of A.colonos().slice(0, A.REFUERZO.n)) g.removeUnit(u);
    c.refuerzo = Date.now() + A.viaje(i) * 1000;
    c.refN = A.REFUERZO.n;
    toast('Zarpó un barco con ' + A.REFUERZO.n + ' colonos más.', 'good');
    return true;
  };

  // ---------- Cada cuadro (solo en el mar) ----------
  let tUI = 0;
  A.tick = function (dt) {
    const st = S(), ahora = Date.now();
    for (const c of st.colonias || []) {
      if (!c.ok && ahora >= c.llega) llegar(c);
      if (c.refuerzo && ahora >= c.refuerzo) {
        const b = G().buildings.find(o => o.owner === 'p' && o.type === 'colonia' && A.islaDe(o.cx, o.cy) === c.isla);
        if (b) for (let k = 0; k < (c.refN || 0); k++) G().spawnVillager(b);
        c.refuerzo = 0; c.refN = 0;
      }
    }
    if ((tUI -= dt) <= 0) {
      tUI = 1; pintarMarea();
      const ce = document.getElementById('mar-cartel-era');
      if (ce) ce.textContent = ' · ' + D.eraName(S().era);
    }
  };

  // ---------- La marea en la barra ----------
  let mareaEl = null;
  function pintarMarea() {
    if (!mareaEl) {
      const bar = document.getElementById('topbar');
      if (!bar) return;
      mareaEl = el('button', { class: 'marea', title: 'La marea', onclick: () => A.abrirMarea() });
      const era = bar.querySelector('.era');
      if (era && era.nextSibling) bar.insertBefore(mareaEl, era.nextSibling); else bar.append(mareaEl);
    }
    const m = D.marea(), baja = D.mareaBaja(), falta = D.mareaCambia();
    mareaEl.className = 'marea ' + (baja ? 'baja' : 'alta');
    mareaEl.innerHTML = '';
    mareaEl.append(el('span', { class: 'ola', style: { '--m': m.toFixed(2) } }), el('span', null, baja ? 'Bajamar' : m > 0.75 ? 'Pleamar' : 'Marea alta'), el('small', null, (baja ? 'sube en ' : 'baja en ') + U.fmtTime(falta)));
  }
  A.abrirMarea = function () {
    PK.UI.modal('marea', 'La marea', body => {
      const m = D.marea(), baja = D.mareaBaja();
      body.append(el('p', null, 'Ahora: ', el('b', null, baja ? 'bajamar' : 'marea alta'), ' (' + Math.round(m * 100) + '%). ', (baja ? 'Sube' : 'Baja') + ' en ' + U.fmtTime(D.mareaCambia()) + '.'),
        el('ul', { class: 'small' },
          el('li', null, 'Con la marea baja asoman los arrecifes: tus colonos sacan coral. Con la alta lo esperan al lado.'),
          el('li', null, 'La pesca sigue al agua: con pleamar rinde hasta un 25% más y con bajamar, un 25% menos.'),
          el('li', null, 'Un ciclo dura ' + U.fmtTime(D.MAREA_MS / 1000) + ' y sale del reloj real: es igual en vivo, sin conexión y para todos.')));
      const c = el('canvas', { class: 'marea-curva', width: 300, height: 70 }), x = c.getContext('2d'), t0 = Date.now();
      x.fillStyle = '#0e2a3a'; x.fillRect(0, 0, 300, 70);
      x.fillStyle = 'rgba(232,184,74,0.18)'; x.fillRect(0, 70 - D.MAREA_BAJA * 60 - 5, 300, D.MAREA_BAJA * 60 + 5);
      x.strokeStyle = '#7ac8f0'; x.lineWidth = 2; x.beginPath();
      for (let i = 0; i <= 300; i++) { const v = D.marea(t0 + (i / 300) * D.MAREA_MS * 1.5); const y = 65 - v * 60; if (i) x.lineTo(i, y); else x.moveTo(i, y); }
      x.stroke();
      x.fillStyle = '#fff'; x.fillRect(0, 65 - m * 60 - 2, 4, 4);
      body.append(c, el('p', { class: 'small muted' }, 'Las próximas ' + U.fmtTime(D.MAREA_MS * 1.5 / 1000) + '. La franja dorada es la bajamar.'));
    });
  };

  // ---------- Ventanas ----------
  A.abrirEmbarcadero = function () {
    PK.UI.modal('embarcadero', 'Embarcadero de colonos', body => {
      const e = embarcadero(), st = S(), costo = A.costo();
      body.append(el('p', null, 'Cada colonia es una isla nueva para tu reino: llevan ' + D.colonia.colonos + ' colonos de tu isla y fundan su propio muelle. Colonias: ',
        el('b', null, A.coloniasHechas() + ' de ' + A.maxColonias()), (e ? '' : ' (construye el Embarcadero).')));
      body.append(el('div', { class: 'row small' }, el('b', null, 'El próximo barco: '), PK.UI.costEl(costo)));
      const lista = el('div', { class: 'islas-lista' });
      for (const { i, I, def } of A.islas()) {
        const c = A.colonia(i), why = A.porQueNo(i), [hx, hy] = D.PLAYER_HOME;
        const estado = c ? (c.ok ? el('span', { class: 'ok small' }, '✓ Tu colonia') : el('span', { class: 'small' }, '⛵ Llega en ' + U.fmtTime(Math.max(0, (c.llega - Date.now()) / 1000)))) : '';
        lista.append(el('div', { class: 'isla-fila' + (c && c.ok ? ' tuya' : '') },
          el('img', { class: 'ico', src: Sp.icon(def.icon), alt: '' }),
          el('div', null, el('b', null, def.name), el('div', { class: 'small muted' }, 'Rasgo: ' + def.rasgo + ' · a ' + Math.round(Math.hypot(I.x - hx, I.y - hy)) + ' casillas · viaje ' + U.fmtTime(A.viaje(i)))),
          estado || PK.UI.btn('Fundar', () => { A.fundar(i); PK.UI.rerender(); }, { small: true, cls: 'gold', disabled: !!why, title: why || 'Zarpar con los colonos' }),
          c && c.ok ? PK.UI.btn('+' + A.REFUERZO.n + ' colonos', () => { A.reforzar(i); PK.UI.rerender(); }, { small: true, title: 'Cuesta ' + A.REFUERZO.costo.food + ' de pescado y ' + A.REFUERZO.costo.wood + ' de teca', disabled: !!(c.refuerzo && c.refuerzo > Date.now()) }) : '',
          c && c.ok ? PK.UI.btn('Ver', () => { PK.UI.closeModal(); PK.Render.centerOn(I.x, I.y); }, { small: true }) : ''));
        if (!c && why) lista.lastChild.append(el('div', { class: 'small warn-t isla-por' }, why));
      }
      body.append(lista);
    }, { wide: true });
  };

  // La Casa de comercio. pk-98 (sugerencia de un jugador): cantidades como las del Mercado (antes, siempre de a 10) y
  // trueque de un producto por otro. El trueque cobra solo la comisión de venta, así que rinde más que vender y comprar,
  // y nunca da más valor del que se entrega (sell ≤ 0,85). El precio es fijo: un lote grande vale lo mismo por unidad.
  const CANT = [10, 100, 1000, 10000, 'todo'];
  const casa = () => G().buildings.find(o => o.owner === 'p' && o.type === 'comercio' && o.done);
  const tasas = () => { const b = casa(); return b ? G().bst(b) : null; };
  A.precio = function (r, n) { // oro que cuesta comprar n (n > 0) o que paga vender -n (n < 0)
    const s = tasas(), base = D.COMERCIO_MAR[r];
    if (!s || !base) return 0;
    return n > 0 ? Math.max(1, Math.round(base * s.buy * n - 1e-6)) : Math.max(1, Math.floor(base * s.sell * -n + 1e-6));
  };
  // cuánto se puede comprar con todo el oro
  A.maxCompra = function (r) {
    const s = tasas(), oro = Math.floor(S().res.gold || 0);
    if (!s || !D.COMERCIO_MAR[r]) return 0;
    let n = Math.floor(oro / (D.COMERCIO_MAR[r] * s.buy));
    while (n > 0 && A.precio(r, n) > oro) n--;
    return n;
  };
  // cuánto de `a` dan por n de `de`
  A.trueque = function (de, a, n) {
    const s = tasas(), x = D.COMERCIO_MAR[de], y = D.COMERCIO_MAR[a];
    return !s || !x || !y || de === a || !(n > 0) ? 0 : Math.floor((n * x * s.sell) / y + 1e-6);
  };
  // n > 0 compra, n < 0 vende. Todo entra entero, aunque pase la bodega (la regla de los tratos).
  A.tratar = function (r, n) {
    const st = S();
    n = Math.trunc(n);
    if (!casa() || !D.COMERCIO_MAR[r] || !n) return false;
    const p = A.precio(r, n);
    if (n > 0) {
      if ((st.res.gold || 0) < p) return false;
      st.res.gold -= p; st.res[r] = (st.res[r] || 0) + n;
    } else {
      if ((st.res[r] || 0) < -n) return false;
      st.res[r] += n; st.res.gold = (st.res.gold || 0) + p;
    }
    G().stat('comercio_mar', 1);
    return true;
  };
  A.cambiar = function (de, a, n) {
    const st = S();
    n = Math.floor(n);
    const da = A.trueque(de, a, n);
    if (!da || (st.res[de] || 0) < n) return 0;
    st.res[de] -= n; st.res[a] = (st.res[a] || 0) + da;
    G().stat('comercio_mar', 1);
    return da;
  };
  A.abrirComercio = function () {
    PK.UI.modal('comercio', 'Casa de comercio', body => {
      const st = S(), s = tasas(), UI = PK.UI;
      if (!s) { body.append(el('p', null, 'Construye la Casa de comercio (Era III).')); return; }
      const cant = CANT.includes(st.flags.cmCant) ? st.flags.cmCant : 10, tengo = r => Math.floor(st.res[r] || 0);
      body.append(el('p', null, 'Compra y vende lo de las islas por oro. Comprar cuesta ' + Math.round(s.buy * 100) + '% del precio y vender paga ' + Math.round(s.sell * 100) + '% (mejora con el nivel). Las especias valen mucho.'),
        el('div', { class: 'row mk-cant' }, el('span', { class: 'small' }, 'De a: '),
          CANT.map(c => UI.btn(c === 'todo' ? 'Todo' : U.fmt(c), () => { st.flags.cmCant = c; UI.rerender(); }, { small: true, cls: c === cant ? 'gold' : '' }))));
      const t = el('div', { class: 'comercio-mar' });
      for (const r in D.COMERCIO_MAR) {
        const nv = cant === 'todo' ? tengo(r) : cant, nc = cant === 'todo' ? A.maxCompra(r) : cant;
        t.append(el('div', { class: 'cm-fila' }, el('img', { class: 'ico', src: Sp.icon(r), alt: '' }), el('b', null, D.RES[r].name), el('span', { class: 'small muted' }, 'tienes ' + U.fmt(tengo(r))),
          UI.btn('Vender ' + U.fmt(nv) + (nv ? ' (+' + U.fmt(A.precio(r, -nv)) + ' oro)' : ''), () => { A.tratar(r, -nv); UI.rerender(); }, { small: true, disabled: !nv || tengo(r) < nv }),
          UI.btn('Comprar ' + U.fmt(nc) + (nc ? ' (−' + U.fmt(A.precio(r, nc)) + ' oro)' : ''), () => { A.tratar(r, nc); UI.rerender(); }, { small: true, disabled: !nc || (st.res.gold || 0) < A.precio(r, nc) })));
      }
      body.append(t);
      // trueque: los campos conservan lo escrito al redibujar (UI.rerender repone los que tienen id), así que el texto se
      // calcula después
      const sel = (id, def) => el('select', { id, 'aria-label': id === 'cm-de' ? 'Qué das' : 'Qué recibes' }, Object.keys(D.COMERCIO_MAR).map(r => el('option', { value: r, selected: r === def }, D.RES[r].name)));
      const num = el('input', { id: 'cm-n', type: 'number', value: 100, min: 1, step: 10, 'aria-label': 'Cuánto das' }), de = sel('cm-de', 'wood'), a = sel('cm-a', 'fibra');
      const txt = el('p', { class: 'small of-ayuda' });
      const n = () => Math.max(0, Math.floor(+num.value) || 0);
      const boton = UI.btn('Cambiar', () => {
        const da = A.cambiar(de.value, a.value, n());
        if (da) PK.UI.toast('Cambiaste ' + U.fmt(n()) + ' de ' + D.RES[de.value].name.toLowerCase() + ' por ' + U.fmt(da) + ' de ' + D.RES[a.value].name.toLowerCase() + '.', 'good');
        UI.rerender();
      }, { small: true, cls: 'gold' });
      const pinta = () => {
        const da = A.trueque(de.value, a.value, n()), falta = n() > tengo(de.value);
        boton.disabled = !da || falta;
        txt.className = 'small of-ayuda ' + (boton.disabled ? 'warn-t' : 'good-t');
        txt.textContent = de.value === a.value ? 'Elige dos productos distintos.' : falta ? 'Tienes ' + U.fmt(tengo(de.value)) + ' de ' + D.RES[de.value].name.toLowerCase() + '.' : !da ? 'Es muy poco para cambiar.'
          : 'Das ' + U.fmt(n()) + ' de ' + D.RES[de.value].name.toLowerCase() + ' y recibes ' + U.fmt(da) + ' de ' + D.RES[a.value].name.toLowerCase() + '.';
      };
      for (const i of [num, de, a]) { i.addEventListener('input', pinta); i.addEventListener('change', pinta); i.addEventListener('keydown', e => e.stopPropagation()); }
      body.append(el('h3', null, 'Cambiar un producto por otro'),
        el('p', { class: 'small muted' }, 'Sin pasar por el oro: recibes el ' + Math.round(s.sell * 100) + '% del valor de lo que das. Rinde más que vender y después comprar.'),
        el('div', { class: 'offer-form' }, 'Doy ', num, de, UI.btn('Todo', () => { num.value = tengo(de.value); pinta(); }, { small: true }), ' por ', a, boton), txt);
      pinta();
      setTimeout(pinta, 0);
    }, { wide: true });
  };

  // ---------- Dibujo: barcos de colonos en camino ----------
  A.items = function (R, seen) {
    if (!G().enMar()) return [];
    const out = [], ahora = Date.now(), [hx, hy] = D.PLAYER_HOME, col = Sp.ownerColor('p');
    for (const c of S().colonias || []) {
      const I = W.islas[c.isla];
      for (const [a, z] of [[c.ok ? 0 : c.sale, c.ok ? 0 : c.llega], [c.refuerzo ? c.refuerzo - A.viaje(c.isla) * 1000 : 0, c.refuerzo || 0]]) {
        if (!z || ahora >= z) continue;
        const f = U.clamp((ahora - a) / (z - a), 0, 1), x = hx + (I.x - hx) * f, y = hy + (I.y - hy) * f;
        if (!seen(x, y)) continue;
        const spr = Sp.barcoColonos(col, I.x < hx), [px, py] = R.iso(x, y), bob = Math.round(Math.sin(ahora / 600 + c.isla) * 1.5);
        out.push({ d: x + y + 1, k: 'barco', o: {}, spr, x: Math.round(px - spr.ax), y: Math.round(py - spr.ay + bob) });
      }
    }
    return out;
  };
})();
