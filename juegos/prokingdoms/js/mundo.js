// Mundo vivo (Fase 5, S2 a S5, pk-24): caravanas, jefe semanal del gremio, visitas a otros reinos y rankings con
// títulos. Todo lo decide server/sim.js; aquí se dibuja (carretas en el mapa, la vista de un reino visitado), se
// arman las piezas de las ventanas y se aplica lo que llega por el buzón. Sin servidor no hay nada de esto.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, Sp = PK.Sprites;
  const Mn = (PK.Mundo = { caravanas: [], titulo: null, off: 0, rkCat: 'era', rk: {} });
  const G = () => PK.Game;
  const S = () => PK.Game.state;
  const el = (...a) => U.el(...a);
  const UI = () => PK.UI;
  const toast = (t, k, act) => PK.UI && PK.UI.toast(t, k, act);
  const ahora = () => Date.now() + Mn.off;
  const online = () => !!(PK.Net && PK.Net.online);

  Mn.desdeSync = function (r) {
    Mn.off = (r.now || Date.now()) - Date.now();
    Mn.caravanas = r.caravanas || [];
    Mn.titulo = r.titulo || null;
    // G7 (pk-64): la Ciudadela y el diario de guerra del mundo (solo llegan cuando cambian)
    if (r.ciud) Mn.ciud = r.ciud;
    if (r.cv !== undefined) Mn.cv = r.cv;
    if (r.diario) Mn.diario = r.diario;
    if (r.dv2 !== undefined) Mn.dv2 = r.dv2;
  };
  Mn.cv = -1; Mn.dv2 = -1; Mn.ciud = null; Mn.diario = [];
  Mn.ciudMia = () => !!(online() && Mn.ciud && Mn.ciud.gid && S().guild && S().guild.id === Mn.ciud.gid);
  Mn.sitiarCiudadela = async function (units) {
    const st = S(), power = PK.Social.power(units);
    if (!power) { toast('Elige tropas para la campaña.', 'warn'); return false; }
    for (const k in units) if (units[k] > st.war.army[k]) { toast('No tienes tantas tropas.', 'warn'); return false; }
    try {
      const r = await PK.Net.api('POST', '/api/ciudadela', { units, power });
      for (const k in units) st.war.army[k] = Math.max(0, st.war.army[k] - Math.round(units[k] * (r.bajas || 0)));
      Mn.ciud = r.ciud; Mn.cv = r.cv; Mn.hoy = D.semana(Date.now()) + ':' + new Date().toISOString().slice(0, 10);
      G().stat('ciudadela', 1);
      toast('Tu campaña sumó ' + U.fmt(r.imp) + ' de ímpetu al asedio de ' + D.CIUDADELA.nombre + ' (perdiste un ' + Math.round((r.bajas || 0) * 100) + '% de esas tropas).', 'good');
      if (PK.Sfx) PK.Sfx.play('cuerno');
      return true;
    } catch (e) { toast((e && e.message) || 'No se pudo hablar con el servidor.', 'warn'); return false; }
  };
  // lo que el ranking lee de la foto (el servidor lo acota: no sube más rápido de lo posible)
  Mn.rkFoto = function () {
    const g = G(), st = S();
    let wonder = 0, floor = 0;
    for (const b of g.buildings) if (b.owner === 'p' && b.done && (b.type === 'wonder' || (D.MARAVILLAS || []).includes(b.type))) wonder = Math.max(wonder, b.lvl);
    for (const k in st.stats) if (k.startsWith('floor_')) floor = Math.max(floor, st.stats[k] || 0);
    return { wonder, floor, def: Math.floor(st.stats.defenses_won || 0), fort: Math.floor(st.stats.fortalezas || 0) };
  };

  // ---------- Buzón ----------
  Mn.recibir = function (it) {
    const g = G();
    if (it.res) g.give(it.res);
    if (it.type === 'caravana') { g.stat('caravanas', 1); toast(it.text, it.asalto ? 'warn' : 'good'); g.logNews(it.text, it.asalto ? 'bad' : 'good'); return; }
    if (it.type === 'jefe_gremio') {
      if (it.coins) PK.Platform.addCoins(it.coins, 'guild-boss');
      g.stat('jefe_gremio', 1);
      toast(it.text + ' Premio: ' + Object.keys(it.res || {}).map(k => '+' + U.fmt(it.res[k]) + ' ' + D.RES[k].name.toLowerCase()).join(', ') + (it.coins ? ', +' + it.coins + ' monedas' : '') + '.', 'epic');
      return;
    }
    if (it.type === 'titulo') { toast(it.text, 'epic'); g.logNews(it.text, 'good'); if (PK.Sfx) PK.Sfx.play('level'); return; }
    toast(it.text, 'info');
  };

  // ---------- S2. Caravanas ----------
  Mn.mandar = async function (slot, escolta) {
    try {
      const r = await PK.Net.api('POST', '/api/caravana', { slot, escolta: !!escolta });
      Mn.caravanas = r.caravanas || [];
      if (r.paga) G().pay(r.paga);
      toast('Salió tu caravana hacia ' + (PK.Diplo ? PK.Diplo.nombre(slot) : 'otro reino') + '.', 'good');
    } catch (e) { toast((e && e.message) || 'No se pudo hablar con el servidor.', 'warn'); }
    if (UI().modalKey() === 'realms') UI().rerender();
  };
  Mn.caravanaEl = function (slot) {
    const st = S(), dist = D.distReinos(D.MY_SLOT, slot), faro = G().countB && G().countB('faro');
    const oro = D.caravanaOro(st.era, dist), r0 = D.caravanaRiesgo(dist, false, faro), r1 = D.caravanaRiesgo(dist, true, faro), esc = D.caravanaEscolta(st.era);
    const enCamino = Mn.caravanas.length >= D.CARAVANA.max, ida = D.caravanaIda(dist);
    return el('div', { class: 'dp-acc' },
      UI().btn('Caravana · ' + U.fmt(oro) + ' oro', () => Mn.mandar(slot, false), { small: true, cls: 'gold', disabled: enCamino || st.era < D.CARAVANA.era, title: 'Ida y vuelta ' + U.fmtTime(2 * ida) + ' · riesgo de asalto ' + Math.round(r0 * 100) + '%' }),
      UI().btn(el('span', null, 'Con escolta (', UI().costEl(esc), ')'), () => Mn.mandar(slot, true), { small: true, disabled: enCamino || !G().canAfford(esc), title: 'Riesgo ' + Math.round(r1 * 100) + '%' }),
      el('span', { class: 'small muted' }, 'riesgo ' + Math.round(r0 * 100) + '% · ' + Math.round(r1 * 100) + '% con escolta'));
  };
  Mn.caravanasEl = function () {
    if (!Mn.caravanas.length) return '';
    return el('p', { class: 'small' }, 'Caravanas: ' + Mn.caravanas.map(c => {
      const t = ahora(), vuelta = t >= c.llega;
      return (PK.Diplo ? PK.Diplo.nombre(c.slot) : '?') + (vuelta ? ' (vuelve en ' + U.fmtTime((c.vuelve - t) / 1000) + ')' : ' (llega en ' + U.fmtTime((c.llega - t) / 1000) + ')') + (c.escolta ? ' con escolta' : '');
    }).join(' · ') + '.');
  };
  const tc = () => G().buildings.find(b => b.owner === 'p' && b.type === 'tc' && b.done);
  // posición de una caravana: del Centro Urbano al hogar del otro reino y de vuelta
  function donde(c, b) {
    const t = ahora(), [hx, hy] = D.REALM_SLOTS[c.slot].home, ida = t < c.llega;
    const f = ida ? U.clamp((t - c.sale) / Math.max(1, c.llega - c.sale), 0, 1) : 1 - U.clamp((t - c.llega) / Math.max(1, c.vuelve - c.llega), 0, 1);
    return { x: b.cx + (hx - b.cx) * f, y: b.cy + (hy - b.cy) * f, ida, dx: hx - b.cx, dy: hy - b.cy };
  }
  Mn.dibujar = function (ctx, R) {
    const b = tc();
    if (!b || !Mn.caravanas.length || (PK.Game.enMar && PK.Game.enMar())) return; // las caravanas son de la tierra
    const fr = Math.floor(performance.now() / 120) % 4;
    for (const c of Mn.caravanas) {
      const p = donde(c, b), sx = p.ida ? p.dx : -p.dx, sy = p.ida ? p.dy : -p.dy, flip = sx - sy < 0;
      if (!PK.World.explored(Math.floor(p.x), Math.floor(p.y))) continue;
      const spr = Sp.cart(D.PLAYER_COLOR, p.ida ? 'food' : 'gold', flip, fr, true), [px, py] = R.iso(p.x, p.y);
      ctx.drawImage(spr.c, Math.round(px - spr.ax), Math.round(py - spr.ay));
      if (c.escolta) {
        const L = Math.hypot(sx, sy) || 1;
        for (let i = 0; i < 2; i++) {
          const k = (i ? 0.9 : -0.9), ex = p.x - (sx / L) * 0.8 + (sy / L) * k * 0.5, ey = p.y - (sy / L) * 0.8 - (sx / L) * k * 0.5, [qx, qy] = R.iso(ex, ey);
          const t = Sp.troop('spear', D.PLAYER_COLOR, 'walk', (fr + i * 2) % 6, flip, sx + sy < 0, null, i);
          ctx.drawImage(t.c, Math.round(qx - t.ax), Math.round(qy - t.ay), t.k ? t.w : t.c.width, t.k ? t.h : t.c.height);
        }
      }
    }
  };
  Mn.minimapa = function (ctx, toMM) {
    const b = tc();
    if (!b || (PK.Game.enMar && PK.Game.enMar())) return;
    for (const c of Mn.caravanas) { const p = donde(c, b), [x, y] = toMM(p.x, p.y); ctx.fillStyle = '#f0c850'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
  };

  // ---------- S3. Jefe semanal del gremio ----------
  Mn.atacarJefe = async function () {
    const st = S(), army = {}, power = PK.Social.power(st.war.army);
    for (const k in st.war.army) if (st.war.army[k] > 0) army[k] = st.war.army[k];
    if (!Object.keys(army).length) { toast('No tienes soldados en casa.', 'warn'); return; }
    try {
      const r = await PK.Net.api('POST', '/api/guilds/boss', { units: army, power });
      for (const k in army) st.war.army[k] = Math.max(0, st.war.army[k] - Math.round(army[k] * (r.bajas || 0)));
      PK.Net.cache.guilds = r.guilds;
      G().stat('jefe_golpes', 1);
      toast('Tu ejército le hizo ' + U.fmt(r.dano) + ' de daño al jefe del gremio (perdiste un ' + Math.round((r.bajas || 0) * 100) + '% de las tropas).', 'good');
      if (PK.Sfx) PK.Sfx.play('cuerno');
    } catch (e) { toast((e && e.message) || 'No se pudo hablar con el servidor.', 'warn'); }
    if (UI().modalKey() === 'guild') UI().rerender();
  };
  Mn.jefeEl = function (j) {
    if (!j) return '';
    const pct = Math.max(0, j.hp / Math.max(1, j.max)), quedan = j.fin - ahora(), st = S(), fuerza = PK.Social.power(st.war.army);
    return el('div', { class: 'jefe-g' },
      el('h3', null, 'Jefe de la semana: ' + j.name),
      el('p', { class: 'small muted' }, j.desc + ' Se va en ' + U.fmtTime(Math.max(0, quedan / 1000)) + '.'),
      el('div', { class: 'bar jefe-bar' }, el('div', { class: 'fill' + (pct > 0 ? ' red' : ''), style: { width: pct * 100 + '%' } }), el('span', null, j.hp > 0 ? U.fmt(j.hp) + ' / ' + U.fmt(j.max) : '¡Derrotado!')),
      el('div', { class: 'jefe-tramos' }, D.JEFE_GREMIO.tramos.map((t, i) => el('span', { class: 'dp-chip' + (j.tramo > i ? ' alianza' : '') }, Math.round(t * 100) + '%'))),
      el('p', { class: 'small' }, 'Tu daño esta semana: ' + U.fmt(j.mio) + '. Cada tramo de daño total da un premio a todos los que pegaron, y el que más pegó se lleva un extra al final.'),
      j.top.length ? el('ol', { class: 'rank' }, j.top.map(m => el('li', { class: m.me ? 'me' : '' }, el('span', { translate: 'no' }, m.name), el('span', null, U.fmt(m.n))))) : '',
      el('div', { class: 'row' }, UI().btn('Atacar con el ejército en casa (' + j.hoy + '/' + D.JEFE_GREMIO.ataquesDia + ' hoy)', () => Mn.atacarJefe(), { small: true, cls: 'gold', disabled: j.hp <= 0 || j.hoy >= D.JEFE_GREMIO.ataquesDia || fuerza <= 0, title: 'Fuerza ' + U.fmt(fuerza) + ' · vuelven todos menos un ' + Math.round(D.JEFE_GREMIO.bajas * 100) + '%' })));
  };

  // ---------- S4. Visitas ----------
  let visto = null;
  async function pedirVisita(ruta, id) {
    try {
      const r = await PK.Net.api('POST', ruta, { id });
      visto = r;
      if (r.paga) G().pay(r.paga);
      return r;
    } catch (e) { toast((e && e.message) || 'No se pudo hablar con el servidor.', 'warn'); return null; }
  }
  // El reino visitado, dibujado con los mismos sprites del mapa sobre un pasto liso y tal como lo ve su dueño (pk-101): sus
  // aspectos, su Árbol del Reino, sus murallas, sus caminos y los árboles que dejó. Usa un dueño propio ('visita') porque el
  // visitado puede ser de otro mundo y ocupar la misma casilla que un vecino tuyo. Con un servidor de antes solo llegan
  // los edificios.
  function vista(r) {
    const bl = (r.buildings || []).filter(b => D.BUILD[b[0]] && b[3]), Vz = PK.Vecinos, W = PK.World;
    const c = el('canvas', { class: 'visita-c' });
    if (!bl.length) return el('p', { class: 'muted' }, 'Todavía no tiene edificios a la vista.');
    const owner = 'visita', iso = (x, y) => [(x - y) * 16, (x + y) * 8], asp = r.asp || {}, ar = r.vi && r.vi.ar && r.vi.ar.l ? r.vi.ar : null;
    const color = (D.REALM_SLOTS[r.slot] && D.REALM_SLOTS[r.slot].color) || [150, 150, 150];
    Sp.aspectosAjenos(owner, { b: asp.b, c: asp.c || color });
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const entra = (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); };
    for (const b of bl) entra(b[1], b[2], D.BUILD[b[0]].w, D.BUILD[b[0]].h);
    if (ar) entra(ar.x, ar.y, 3, 3);
    x0 -= 2; y0 -= 2; x1 += 2; y1 += 2;
    const pts = [iso(x0, y0), iso(x1, y0), iso(x0, y1), iso(x1, y1)], minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0])), minY = Math.min(...pts.map(p => p[1])) - 90, maxY = Math.max(...pts.map(p => p[1]));
    c.width = Math.min(2400, Math.ceil(maxX - minX)); c.height = Math.min(1600, Math.ceil(maxY - minY));
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#5f8a3a';
    ctx.beginPath(); const P = [iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)];
    P.forEach(([x, y], i) => (i ? ctx.lineTo(x - minX, y - minY) : ctx.moveTo(x - minX, y - minY))); ctx.closePath(); ctx.fill();
    const dentro = (x, y) => x >= x0 && y >= y0 && x < x1 && y < y1, ocupa = new Set(), planos = [], alto = [];
    for (const b of bl) { const d = D.BUILD[b[0]]; for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) ocupa.add((b[1] + i) + ',' + (b[2] + j)); }
    // caminos
    const cam = new Set(Vz && r.cm ? U.desempaca(r.cm, Vz.MAX.caminos) : []), va = (x, y) => cam.has(y * W.W + x) || ocupa.has(x + ',' + y);
    for (const k of cam) {
      const x = k % W.W, y = Math.floor(k / W.W);
      if (!dentro(x, y)) continue;
      const spr = Sp.road((va(x, y - 1) ? 1 : 0) | (va(x + 1, y) ? 2 : 0) | (va(x, y + 1) ? 4 : 0) | (va(x - 1, y) ? 8 : 0)), [px, py] = iso(x, y);
      ctx.drawImage(spr.c, Math.round(px - minX - spr.ox), Math.round(py - minY));
    }
    // edificios (los portones, con el material de su muralla), el Árbol, las murallas y los árboles, por profundidad
    const pon = (lista, d, spr, x, y, ox, oy) => { const [px, py] = iso(x, y); lista.push({ d, spr, x: Math.round(px - minX - ox), y: Math.round(py - minY - oy) }); };
    const intenta = f => { try { f(); } catch (e) { /* un tipo sin dibujo no frena la visita */ } };
    const muros = r.muros, espejo = new Set(asp.e || []);
    for (const b of bl) intenta(() => {
      const d = D.BUILD[b[0]], ov = (asp.o || {})[b[1] + ',' + b[2]], spr = d.porton ? Sp.porton(b[0], owner, muros ? muros.tier : 2, 0, ov) : Sp.building(b[0], owner, b[4] || 1, ov, espejo.has(b[1] + ',' + b[2]));
      pon(d.flat ? planos : alto, b[1] + b[2] + (spr.frente ? 0.5 : (d.w + d.h) / 2), spr, b[1], b[2], spr.ox, spr.oy);
      if (spr.frente) pon(alto, b[1] + b[2] + 3.4, spr.frente, b[1], b[2], spr.ox, spr.oy);
    });
    if (ar && PK.Arbol) intenta(() => { const spr = PK.Arbol.cuadro(PK.Arbol.ajeno(ar, Sp.colorBanderas(owner).slice()), 0, PK.Vida && PK.Vida.estacion ? PK.Vida.estacion() : 1); pon(alto, ar.x + ar.y + 3, spr, ar.x, ar.y, spr.ox, spr.oy); });
    if (muros) {
      const puertas = new Set(muros.g || []), todo = new Set((muros.t || []).concat(muros.g || [])), w = (x, y) => todo.has(y * W.W + x);
      for (const k of todo) intenta(() => {
        const x = k % W.W, y = Math.floor(k / W.W);
        if (!dentro(x, y)) return;
        const spr = Sp.wall((w(x, y - 1) ? 1 : 0) | (w(x + 1, y) ? 2 : 0) | (w(x, y + 1) ? 4 : 0) | (w(x - 1, y) ? 8 : 0), muros.tier, puertas.has(k), color);
        pon(alto, x + y + 1, spr, x, y, spr.ox, spr.oy);
      });
    }
    if (Vz && r.nd && W.ORIG && PK.Render.nodeSprite) for (const n of Vz.nodosDe(new Set(r.parc || []), r.nd, (r.hace || 0) > D.NODES.tree.regrow)) {
      if (!dentro(n.x, n.y) || ocupa.has(n.x + ',' + n.y)) continue;
      const spr = PK.Render.nodeSprite(n);
      if (spr) pon(alto, n.x + n.y + 1, spr, n.x + 0.5, n.y + 0.5, spr.ax, spr.ay);
    }
    const porFondo = (a, b) => a.d - b.d;
    for (const it of planos.sort(porFondo).concat(alto.sort(porFondo))) { if (it.spr.k) ctx.drawImage(it.spr.c, it.x, it.y, it.spr.w, it.spr.h); else ctx.drawImage(it.spr.c, it.x, it.y); }
    return c;
  }
  Mn.visitar = async function (id) {
    if (!online()) return;
    const r = await pedirVisita('/api/visita', id);
    if (!r) return;
    G().stat('visitas', 1);
    UI().modal('visita', 'De visita', body => {
      const v = visto || r;
      body.append(el('h3', null, el('span', { translate: 'no' }, 'Reino de ' + v.name), v.titulo ? ' · «' + v.titulo + '»' : ''),
        el('p', { class: 'small' }, (v.world ? v.world + ' · ' : '') + 'Era ' + U.roman(v.era) + ' · población ' + v.pop + ' · ' + v.visitas + ' visitas · ' + v.likes + ' «me gusta»'),
        el('div', { class: 'visita-box' }, vista(v)),
        el('div', { class: 'row' },
          UI().btn(v.yaLike ? '♥ Te gusta' : '♥ Me gusta', async () => { await pedirVisita('/api/visita/like', v.id); UI().rerender(); }, { small: true, cls: 'gold', disabled: v.yaLike }),
          UI().btn(el('span', null, 'Dejar un regalo (', UI().costEl(D.visitaRegalo(S().era)), ')'), async () => { const x = await pedirVisita('/api/visita/regalo', v.id); if (x) toast('Le dejaste un regalo a ' + v.name + '.', 'good'); UI().rerender(); }, { small: true, disabled: v.yaRegalo || !G().canAfford(D.visitaRegalo(S().era)) })),
        el('p', { class: 'small muted' }, 'Es una vista de solo lectura, tal como lo dejó su dueño la última vez que se conectó.'));
    }, { wide: true });
  };

  // ---------- S5. Rankings ----------
  Mn.refrescar = function (cat) {
    Mn.rkCat = cat || Mn.rkCat;
    return PK.Net.api('POST', '/api/ranking', { cat: Mn.rkCat }).then(r => { Mn.rk[Mn.rkCat] = r; if (UI().modalKey() === 'realms') UI().rerender(); }).catch(() => {});
  };
  Mn.rankingEl = function () {
    const cat = Mn.rkCat, lista = Mn.rk[cat];
    const tabs = el('div', { class: 'row rk-tabs' }, Object.keys(D.RANKINGS).map(k => UI().btn(D.RANKINGS[k].name, () => Mn.refrescar(k), { small: true, cls: k === cat ? 'gold' : '' })));
    const fmt = r => (cat === 'era' ? 'Era ' + U.roman(r.era) + ' · ' + U.fmt(r.total) : cat === 'maravilla' ? 'nivel ' + r.v : cat === 'piso' ? 'piso ' + r.v : cat === 'regata' ? (1e5 / r.v).toFixed(1).replace('.', ',') + ' s' : U.fmt(r.v));
    return el('div', null, el('h3', null, 'Ranking del servidor'), Mn.titulo ? el('p', { class: 'small good-t' }, 'Tu título esta semana: «' + Mn.titulo + '».') : '',
      el('p', { class: 'small muted' }, 'Cada lunes, el primero de cada categoría se lleva un título por una semana: ' + Object.values(D.RANKINGS).map(o => o.titulo).join(', ') + '.'),
      tabs,
      !lista ? el('p', { class: 'muted' }, 'Cargando…') : !lista.length ? el('p', { class: 'muted' }, 'Nadie todavía.') : el('ol', { class: 'rank' }, lista.map(r => el('li', { class: r.me ? 'me' : '' },
        el('span', { translate: 'no' }, r.name + (r.online ? ' ●' : '') + ' · ' + r.world), r.titulo ? el('span', { class: 'dp-chip comercio' }, r.titulo) : '',
        el('span', null, fmt(r), r.me ? '' : UI().btn('Visitar', () => Mn.visitar(r.id), { small: true }))))));
  };
})();
