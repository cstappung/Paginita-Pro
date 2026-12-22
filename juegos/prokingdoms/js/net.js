// Conexión con el servidor local. Si no hay servidor, el juego sigue funcionando solo (modo local).
// Cada pocos segundos se envía un paquete con lo recolectado en zonas comunes, operaciones de mercado y
// una foto del reino; se recibe el estado compartido. Nada se envía por cada paso de un aldeano.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World;
  const Net = (PK.Net = { online: false, me: null, world: null, cache: { offers: null, guilds: null, ranking: null }, incoming: [], asedios: [], ping: 0, wchat: [] });
  let wsince = 0;
  const G = () => PK.Game;
  const S = () => PK.Game.state;
  const toast = (t, k) => PK.UI && PK.UI.toast(t, k);
  const TOKEN_KEY = U.key('pk_token');
  // Con servidor propio (`PK.Platform.apiBase`, la Cloud Function de Paginita Pro) cada pedido es una
  // invocación que se paga: sync cada 15 s. La recolección se acumula entre syncs, así que no se nota.
  const API = String((PK.Platform && PK.Platform.apiBase) || '').replace(/\/+$/, '');
  const SYNC_MS = API ? 15000 : 4000, CLOUD_MS = API ? 120000 : 60000;

  let marketOps = [];
  let lastMv = null, mvk = {}; // L4: versión de las murallas que mandaste / que tienes de cada reino
  // pk-80: lo mismo para tus cintas (y lo que corre en ellas) y tus aspectos, que ahora ven los vecinos
  let lastCv = null, lastCfv = null, lastAv = null, ckk = {}, avk = {};
  const aspO = {}; // dueño → { 'x,y': aspecto } de cada edificio suyo con aspecto propio
  const espO = {}; // pk-91: dueño → { 'x,y': 1 } de cada edificio suyo en espejo
  let since = 0, kb = {}, lastBver = null, lastSentBuild = 0, seenIncoming = new Set(), syncing = false, tv = 0;

  async function api(method, url, body, timeout, extra) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout || 8000);
    try {
      const res = await fetch(API + url, {
        method, signal: ctl.signal,
        headers: Object.assign({ 'Content-Type': 'application/json' }, Net.me ? { 'X-PK-Token': Net.me.token } : {}, extra || {}),
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { const e = new Error(data.error || 'Error ' + res.status); e.status = res.status; throw e; }
      return data;
    } finally { clearTimeout(timer); }
  }
  Net.api = api;

  const playerName = () => {
    // dentro de Paginita Pro, ?perfil es el uid: el nombre es el de la cuenta (sitio.js)
    const n = (window.ProKingdomsPlatform && PK.Platform.getPlayer().name) || PK.PROFILE || PK.Platform.getPlayer().name;
    return n && n !== 'Tú' ? n : 'Jugador';
  };

  // Intenta entrar al servidor. Devuelve la casilla asignada, los jugadores del mundo y la partida en la nube.
  Net.connect = async function (localSave) {
    if (location.protocol === 'file:') return null;
    try {
      // Con la Cloud Function, la cuenta es la sesión de Firebase de la página (sitio.js la pide al padre);
      // el arranque en frío tarda unos segundos, así que se espera más que a un servidor local.
      const auth = API && PK.Platform.getAuthToken ? await PK.Platform.getAuthToken() : null;
      if (API && !auth) throw new Error('sin sesión de Firebase');
      const j = await api('POST', '/api/join', { proto: D.PROTO, token: U.store.get(TOKEN_KEY), name: playerName(), preferSlot: localSave ? (Number.isInteger(localSave.slot) ? localSave.slot : 0) : undefined }, API ? 15000 : 2500,
        auth ? { Authorization: 'Bearer ' + auth } : null);
      Net.me = j.player;
      Net.world = j.world;
      U.store.set(TOKEN_KEY, j.player.token);
      let cloud = null;
      if (j.hasSave) {
        const s = await api('GET', '/api/save', null, 5000);
        try { cloud = s.save ? JSON.parse(s.save) : null; } catch (e) { cloud = null; }
      }
      Net.online = true;
      return { slot: j.world.slot, humans: j.world.humans, cloud };
    } catch (e) {
      console.info('Pro Kingdoms: sin servidor, modo local.', e.message);
      if (e.status === 426) await versionDistinta(e.message);
      return null;
    }
  };
  // El servidor es de otra versión (D.PROTO): entrar vería otro mapa. Se avisa en la pantalla de carga y se
  // espera a que elija jugar sin conexión (o recargar).
  function versionDistinta(msg) {
    const box = document.querySelector('#loading .ld-box');
    if (!box) return Promise.resolve();
    const sub = box.querySelector('.ld-sub');
    if (sub) { sub.textContent = msg; sub.classList.add('ld-quieto'); }
    return new Promise(res => {
      box.append(U.el('div', { class: 'ld-btns' },
        U.el('button', { class: 'btn gold', onclick: () => res() }, 'Jugar sin conexión'),
        U.el('button', { class: 'btn', onclick: () => location.reload() }, 'Recargar')));
    });
  }

  // L5: agregar o quitar casillas de Calzada Real (el servidor valida, recorta y devuelve la capa entera)
  Net.autopista = (add, del, extra) => api('POST', '/api/autopista', Object.assign({ add, del }, extra || {}), 8000); // pk-78: extra = { venc, deco }
  Net.marketOp = function (op) { if (Net.online) marketOps.push(op); };

  // ---------- Foto del reino ----------
  const RAW = D.RES_RAW, TASKS = ['', 'gather', 'farm', 'build', 'move', 'explore', 'dig', 'mina'];
  // pk-43: lo de los campamentos y lo que va arriba de carretas y carromatos también cuenta (si no, descargar un
  // carromato parecería un salto y el servidor lo recortaría como trampa)
  function fotoRes(st) {
    const o = {};
    for (const r of ['food', 'wood', 'stone', 'gold']) o[r] = (st.res[r] || 0) + (PK.Libro ? PK.Libro.fuera(r) : 0);
    return o;
  }
  // pk-80: tus aspectos que ven los demás: el de cada tipo de edificio o decoración, el propio de cada edificio (b.asp)
  // y el color de tus banderas (tienda o estandarte del Pase). Solo visuales; el servidor solo revisa que existan.
  function fotoAsp() {
    const st = S(), b = {}, o = {}, e = [];
    for (const k in st.flags || {}) if (k.startsWith('asp_') && st.flags[k] && D.BUILD[k.slice(4)]) b[k.slice(4)] = st.flags[k];
    for (const bb of G().buildings) if (bb.owner === 'p' && bb.asp && Object.keys(o).length < 300) o[bb.x + ',' + bb.y] = bb.asp;
    for (const bb of G().buildings) if (bb.owner === 'p' && bb.esp && e.length < 300) e.push(bb.x + ',' + bb.y); // pk-91
    const col = PK.Sprites.ownerColor('p'), c = String(col) === String(D.PLAYER_COLOR) ? null : col.map(v => Math.round(v));
    const a = { b, o, c };
    if (e.length) a.e = e;
    a.v = String(U.strHash(JSON.stringify(a)));
    return a;
  }
  function ponerAspO(owner) {
    const m = aspO[owner], me = espO[owner];
    for (const b of G().buildings) if (b.owner === owner && b.remote) { b.asp = (m && m[b.x + ',' + b.y]) || undefined; b.esp = !!(me && me[b.x + ',' + b.y]) || undefined; }
  }
  function snapshot(force) {
    const st = S(), g = G();
    const blds = g.buildings.filter(b => b.owner === 'p' && !(D.BUILD[b.type] && D.BUILD[b.type].local)).map(b => [b.type, b.x, b.y, b.done ? 1 : 0, b.lvl]); // pk-88: el Árbol del Reino no viaja
    const bver = String(U.strHash(JSON.stringify(blds)));
    const snap = {
      era: st.era, pop: g.pop(), defense: PK.Social.defense(), truce: PK.Social.truce(),
      res: fotoRes(st), total: st.stats.g_total || 0,
      army: PK.Social.power(st.war.army), walls: g.lvl('walls'), score: PK.Terr.myInfo().score,
      walled: PK.Def.walledList(), wallMult: PK.Def.parcelMult(-1, true), terrMult: 1 + g.best('dragontower', 'terrDef'), rk: PK.Mundo ? PK.Mundo.rkFoto() : undefined,
      units: g.units.filter(u => u.owner === 'p' && !u.inside && u.kind !== 'barcaza').slice(0, 250).map(u => [ // la barcaza es del mar: nadie más lo ve
        Math.round(u.x * 10), Math.round(u.y * 10), u.mode === 'walk' ? 1 : u.mode === 'work' ? 2 : 0,
        u.task ? Math.max(0, TASKS.indexOf(u.task.t)) : 0, u.task && u.task.res ? RAW.indexOf(u.task.res) : -1,
        u.carry ? RAW.indexOf(u.carryRes) : -1, u.flip ? 1 : 0, u.hair, u.skin, u.kind === 'scout' ? 1 : u.kind === 'cart' ? 2 : u.kind === 'carromato' ? 3 : 0]),
    };
    if (force || bver !== lastBver || Date.now() - lastSentBuild > 60000) { snap.buildings = blds; snap.bver = bver; lastBver = bver; lastSentBuild = Date.now(); }
    // L4: tus murallas, solo cuando cambian (otros las ven y no las cruzan)
    const d = st.def || { walls: [], gates: [], tier: 1 }, mv = String(U.strHash(d.walls.join() + '|' + d.gates.join() + '|' + d.tier));
    if (force || mv !== lastMv) { snap.muros = { v: mv, t: d.walls.slice(0, 2000), g: d.gates.slice(0, 200), tier: d.tier }; lastMv = mv; }
    // pk-80: cintas (piezas con versión; lo que corre por ellas aparte, también solo cuando cambia) y aspectos
    const ci = PK.Cintas && PK.Cintas.foto ? PK.Cintas.foto() : null;
    if (ci && (force || ci.v !== lastCv)) { snap.cintas = { v: ci.v, t: ci.t }; lastCv = ci.v; }
    if (ci && (force || ci.cfv !== lastCfv)) { snap.cf = { v: ci.cfv, s: ci.cf }; lastCfv = ci.cfv; }
    const asp = fotoAsp();
    if (force || asp.v !== lastAv) { snap.asp = asp; lastAv = asp.v; }
    if (PK.Vecinos) PK.Vecinos.foto(snap, force); // pk-99: el Árbol del Reino, los caminos, los árboles talados o plantados, las obras y la guardia
    return snap;
  }

  // ---------- Sincronización ----------
  Net.sync = async function (first) {
    if (!Net.online || syncing) return;
    syncing = true;
    const ops = [];
    // El servidor acepta hasta LIM.marketSync × escala de oro por sync y recorta (y anota como sospecha) lo demás:
    // lo que no cabe en esta vuelta (una compra de 10.000, o lo que el Tesorero hizo sin conexión) espera a la siguiente.
    const Soc = PK.Social, lim = Soc.MERCADO.sync * Soc.escala(S().era) * 0.9, resto = [];
    let usado = 0;
    for (const op of marketOps) {
      const v1 = Soc.valor(op.res, 1), cabe = v1 > 0 ? Math.floor((lim - usado) / v1) : op.n;
      if (cabe <= 0) { resto.push(op); continue; }
      const n = Math.min(op.n, cabe);
      ops.push(n === op.n ? op : Object.assign({}, op, { n }));
      usado += n * v1;
      if (n < op.n) resto.push(Object.assign({}, op, { n: op.n - n }));
    }
    marketOps = resto;
    const t0 = performance.now();
    try {
      // Pase del Reino: las estadísticas que el servidor convierte en puntos (D.PASE_STATS, js/pase.js)
      const pase = {};
      for (const k of PK.D.PASE_STATS || []) pase[k] = Math.floor(S().stats[k] || 0);
      // Fase 9: en el archipiélago el servidor sigue viendo la última foto de tu reino de la tierra (que en ese momento
      // está «sin conexión»: nadie lo saquea). No se manda foto, recolección ni pase, y lo de la tierra no se aplica.
      const mar = PK.Game.enMar && PK.Game.enMar(), peaje = !mar && PK.Calzada && PK.Calzada.peajeLote ? PK.Calzada.peajeLote() : undefined; // pk-98
      const r = await api('POST', '/api/sync', mar ? { since, ack: S().inboxAck, name: playerName(), wsince, mundo: 'mar', dv: PK.Diplo ? PK.Diplo.v : 0 }
        : { since, peaje, market: ops, snap: snapshot(first), ack: S().inboxAck, kb, mv: mvk, ck: ckk, av: avk, vv: PK.Vecinos ? PK.Vecinos.vv : undefined, apv: PK.Calzada ? PK.Calzada.version : 0, asv, cv: PK.Mundo ? PK.Mundo.cv : 0, dv2: PK.Mundo ? PK.Mundo.dv2 : 0, name: playerName(), tv, wsince, pase, dv: PK.Diplo ? PK.Diplo.v : 0 });
      if (r.pase && PK.Pase) PK.Pase.info = r.pase;
      if (PK.Saqueos) PK.Saqueos.desdeSync(r); // C6 (pk-22)
      if (PK.Diplo) PK.Diplo.desdeSync(r); // S1 (pk-23): solo llega cuando cambió
      if (PK.Mundo) PK.Mundo.desdeSync(r); // S2-S5 (pk-24): caravanas y título
      Net.ping = Math.round(performance.now() - t0);
      Net.lastOk = Date.now();
      if (Net.lost) { Net.lost = false; toast('Conexión recuperada.', 'good'); }
      if (!mar) {
        since = r.ver;
        if (r.terr) applyTerr(r.terr);
        if (PK.Calzada && PK.Calzada.peajePagado) PK.Calzada.peajePagado(r.peaje);
        if (PK.Calzada) PK.Calzada.desdeSync(r); // L5: solo llega cuando cambió (apv)
        tv = r.tv || 0;
        if (r.asedios) applyAsedios(r.asedios, r.now); // G3: solo llega cuando cambió (asv)
        asv = r.asv || 0;
        applyPlayers(r.players || []);
      }
      if (r.prices) Object.assign(S().market.p, r.prices);
      applyGuild(r.guild);
      applyInbox(r.inbox || []);
      applyIncoming(r.incoming || []);
      if (r.wchat && r.wchat.length) {
        for (const m of r.wchat) Net.wchat.push({ who: m.who, slot: m.slot, text: m.text, at: Date.now() - Math.max(0, r.now - m.at), me: m.pid === Net.me.id });
        wsince = r.wchat[r.wchat.length - 1].at;
        if (Net.wchat.length > 60) Net.wchat.splice(0, Net.wchat.length - 60);
        if (PK.UI.modalKey() === 'realms') PK.UI.rerender();
      }
    } catch (e) {
      // se reintenta en la siguiente vuelta sin perder lo recolectado
      marketOps = ops.concat(marketOps);
      lastMv = null; lastCv = null; lastCfv = null; lastAv = null; if (PK.Vecinos) PK.Vecinos.olvida(); // murallas, cintas y aspectos se vuelven a mandar en el próximo
      if (e.status === 401) { U.store.del(TOKEN_KEY); toast('Tu sesión expiró. Recarga la página.', 'bad'); Net.online = false; }
      else if (!Net.lost && Date.now() - (Net.lastOk || 0) > SYNC_MS * 2 + 5000) { Net.lost = true; toast('Sin conexión con el servidor. Reintentando…', 'warn'); }
    } finally { syncing = false; }
  };

  function applyPlayers(list) {
    const g = G();
    for (const pl of list) {
      const owner = 'b' + pl.slot, bot = D.BOTS.find(b => b.slot === pl.slot);
      if (!bot) continue;
      if (!bot.human) {
        bot.human = true; bot.pid = pl.id;
        g.clearOwner(owner);
        toast(pl.name + ' llegó a tu mundo: ahora es tu vecino real.', 'epic');
      }
      if (bot.name !== pl.name) {
        bot.name = pl.name; bot.realm = 'Reino de ' + pl.name;
        const z = W.zones.find(o => o.owner === owner);
        if (z) z.name = 'Tierras de ' + pl.name;
      }
      Object.assign(bot, { online: pl.online, era: pl.era, defense: pl.defense, truce: pl.truce, score: pl.score, army: pl.army, newbie: pl.newbie, tshield: pl.tshield });
      if (pl.buildings !== undefined) {
        kb[pl.id] = pl.bver;
        g.clearOwner(owner, true);
        (pl.buildings || []).forEach((b, i) => g.addRemoteBuilding(b[0], owner, b[1], b[2], !!b[3], 400000 + pl.slot * 5000 + i, b[4] || 1));
        if (g.aplicarDesalojo) g.aplicarDesalojo(owner); // pk-55: los que escondiste de tu tierra
        ponerAspO(owner);
      }
      if (pl.muros !== undefined) { mvk[pl.id] = pl.mv; PK.Def.ponerAjenas(pl.slot, pl.muros, { v: pl.mv, terr: parcelas(pl.slot) }); }
      // pk-80: sus aspectos y sus cintas (los paquetes corren solo mientras está conectado)
      if (pl.asp !== undefined) { avk[pl.id] = pl.av; aspO[owner] = (pl.asp && pl.asp.o) || {}; espO[owner] = {}; for (const k of (pl.asp && Array.isArray(pl.asp.e) ? pl.asp.e : [])) espO[owner][k] = 1; PK.Sprites.aspectosAjenos(owner, pl.asp); ponerAspO(owner); }
      if (PK.Vecinos) PK.Vecinos.recibir(pl, owner, pl.buildings !== undefined || pl.asp !== undefined); // pk-99
      if (PK.Cintas && PK.Cintas.ponerAjenas) {
        if (pl.cintas !== undefined) ckk[pl.id] = pl.ck;
        PK.Cintas.ponerAjenas(pl.slot, pl.cintas !== undefined ? pl.cintas || [] : null, { online: pl.online, v: pl.ck, cf: pl.cf !== undefined ? pl.cf : undefined });
        if (pl.cf !== undefined) ckk[pl.id + ':f'] = pl.cfv;
      }
      applyUnits(owner, pl.slot, pl.units || []);
    }
  }

  const parcelas = slot => { const o = []; for (let k = 0; k < W.terr.length; k++) if (W.terr[k] === slot + 1) o.push(k); return o.join(); };
  // Territorio con autoridad del servidor. Si perdiste una parcela, lo que tenías ahí se desarma y se devuelve.
  function applyTerr(arr) {
    if (!Array.isArray(arr) || arr.length !== W.terr.length) return;
    const me = D.MY_SLOT + 1;
    for (let k = 0; k < arr.length; k++) if (W.terr[k] === me && arr[k] !== me) PK.Terr.transfer(k, D.MY_SLOT, arr[k] - 1);
    for (let k = 0; k < arr.length; k++) W.terr[k] = arr[k];
    W.terrVer++;
  }

  function applyUnits(owner, slot, arr) {
    const g = G();
    const mine = g.units.filter(u => u.owner === owner && u.remote);
    for (let i = arr.length; i < mine.length; i++) g.removeUnit(mine[i]);
    arr.forEach((a, i) => {
      let u = mine[i];
      const x = a[0] / 10, y = a[1] / 10;
      if (!u) { u = g.addUnit({ id: 500000 + slot * 1000 + i, owner, x, y, hair: a[7], skin: a[8] }); u.remote = true; }
      u.tx = x; u.ty = y;
      u.rmode = ['idle', 'walk', 'work'][a[2]] || 'idle';
      u.rflip = !!a[6];
      u.task = a[3] ? { t: TASKS[a[3]], res: RAW[a[4]] } : null;
      u.carry = a[5] >= 0 ? 1 : 0; u.carryRes = a[5] >= 0 ? RAW[a[5]] : null;
      if (a[7] !== undefined) { u.hair = a[7]; u.skin = a[8]; }
      u.kind = a[9] === 1 ? 'scout' : a[9] === 2 ? 'cart' : a[9] === 3 ? 'carromato' : 'v';
    });
  }

  function applyGuild(sum) {
    const gs = S().guild;
    gs.joined = !!sum;
    gs.stage = sum ? sum.stage : 0;
    gs.name = sum ? sum.name : null;
    gs.id = sum ? sum.id : null; // G7: para saber si la Ciudadela es de tu gremio
    if (sum) S().flags.guildJoined = true;
  }

  // pk-98 (reporte de un jugador): el buzón es del reino de la tierra. En el archipiélago, lo que llegaba (una oferta
  // aceptada, una caravana, un saqueo) entraba en la isla: 400 mil de madera se volvían 400 mil de teca. Ahora queda
  // guardado en el estado de la tierra (S.otro.buzon) y se aplica al volver. Las monedas son de la cuenta: entran ya.
  const soloMonedas = it => it.type === 'titulo' || (it.type === 'res' && Object.keys(it.res || {}).every(r => r === 'coins'));
  Net.applyInbox = items => applyInbox(items);
  function applyInbox(items) {
    const st = S(), tierra = G().enMar && G().enMar() ? st.otro : null;
    Net.vaciarBuzon();
    for (const it of items) {
      if (it.id <= st.inboxAck) continue;
      st.inboxAck = it.id;
      if (!tierra || soloMonedas(it)) { aplicarItem(it); continue; }
      (tierra.buzon = tierra.buzon || []).push(it);
      if (it.text) toast('En tu reino: ' + it.text + (it.res && typeof it.res === 'object' || it.type === 'pase' || it.type === 'guild_event' ? ' Queda allá: lo recibes al volver.' : ''), 'info');
    }
  }
  // De vuelta en la tierra: lo que llegó mientras navegabas (también desde main.js, por si no hay conexión).
  Net.vaciarBuzon = function () {
    const st = S();
    if ((G().enMar && G().enMar()) || !st.buzon || !st.buzon.length) return;
    const l = st.buzon;
    delete st.buzon;
    for (const it of l) aplicarItem(it);
  };
  function aplicarItem(it) {
    const st = S(), g = G();
    switch (it.type) {
      case 'res': g.give(it.res); toast(it.text, 'info'); break;
      case 'pase': if (PK.Pase) PK.Pase.recibir(it); break;
      case 'saqueo': if (PK.Saqueos) PK.Saqueos.aviso(it); break;
      case 'saqueo_fin': if (PK.Saqueos) PK.Saqueos.fin(it); break;
      case 'diplo': if (PK.Diplo) PK.Diplo.recibir(it); break;
      case 'caravana': case 'jefe_gremio': case 'visita': case 'titulo': if (PK.Mundo) PK.Mundo.recibir(it); break;
      case 'offer_filled':
        g.give(it.res); g.stat('offers_filled', 1); g.stat('gold_volume', it.value || 0);
        toast(it.text, 'good');
        break;
      case 'guild_event':
        if (it.reward.coins) PK.Platform.addCoins(it.reward.coins, 'guild-event');
        if (it.reward.gems) g.give({ gems: it.reward.gems });
        g.stat('guild_events', 1);
        toast(it.text, 'epic');
        break;
      case 'guild_help': PK.Social.applyHelp(it.bid, it.from); break;
      case 'guild_stage':
        PK.Platform.addCoins(it.coins, 'guild-stage'); g.stat('guild_stages', 1);
        toast(it.text, 'epic');
        break;
      case 'guild_gift': // un compañero te mandó lo que pediste en el tablón "Necesito…"
        g.give(it.res);
        g.logNews(it.text, 'good');
        toast(it.text, 'good');
        break;
      case 'conquest_result':
        PK.Terr.finishRemote(it.rid, it.won, it.ratio, null, it.parts ? { atk: it.atk, def: it.def, parts: it.parts } : null, it.plan ? { plan: it.plan, ini: aLocal(it.ini), lado: it.lado, units: it.units, vuelve: !!it.vuelve } : null);
        break;
      // G3: las tropas de un jugador llegaron a tu parcela y empieza el asedio (la batalla llega por `asedios`)
      case 'siege_start': {
        const sigue = aLocal(it.fin) > Date.now();
        PK.Social.log(it.text, 'bad');
        g.logNews(it.text, 'bad');
        if (sigue) { toast(it.text, 'bad', { label: 'Ver', fn: () => PK.Terr.verFrente('r' + it.cid) }); PK.Notify.now('¡Asedio en tu frontera!', it.text); }
        break;
      }
      // un jugador real lanzó una campaña contra tu parcela (llega también si no estabas)
      case 'under_attack': {
        seenIncoming.add(it.cid);
        const left = (aLocal(it.arrive) - Date.now()) / 1000; // pk-77: la hora de llegada es del servidor
        const text = '¡' + it.from + ' (jugador) marcha contra una parcela de tu frontera con una fuerza de aprox. ' + U.fmt(it.power) + '!' + (left > 0 ? ' Llega en ' + U.fmtTime(left) + '.' : '');
        PK.Social.log(text, 'bad');
        g.logNews(text, 'bad');
        if (left > 0) { toast(text + ' Refuerza tus torres o trae tropas a casa.', 'bad'); PK.Notify.now('¡Te atacan!', text); }
        break;
      }
      case 'parcel_lost': {
        const cause = PK.Terr.onLost(it), text = it.text + (cause ? ' ' + cause : '') + (it.revenge ? '' : ' Tienes 48 h de revancha contra ' + it.from + ' a mitad de precio.');
        PK.Social.log(text, 'bad');
        g.logNews(text, 'bad');
        toast(text, 'bad');
        PK.Notify.now('Perdiste una parcela', text);
        break;
      }
      case 'parcel_defended': {
        const cause = PK.Terr.onDefended(it), text = it.text + ' Ganaste ' + (it.gold || 0) + ' de oro.' + (cause ? ' ' + cause : '');
        st.res.gold += it.gold || 0;
        g.stat('defenses_won', 1);
        PK.Social.log(text, 'good');
        g.logNews(text, 'good');
        toast(it.text + (cause ? ' ' + cause : ''), 'good');
        PK.Notify.now('¡Tu frontera resistió!', text);
        break;
      }
      case 'peaje': g.give(it.res); g.stat('peajes', (it.res && it.res.gold) || 0); toast(it.text, 'good'); g.logNews(it.text, 'good'); break; // pk-98
      default: if (it.text) toast(it.text, 'info');
    }
  }

  // G3: los asedios del mundo. Las horas vienen con el reloj del servidor: se pasan al de este navegador.
  let asv = 0, desfase = 0;
  const aLocal = t => (t || 0) - desfase;
  function applyAsedios(list, ahora) {
    desfase = (ahora || Date.now()) - Date.now();
    const antes = Net.asedios || [];
    Net.asedios = list.map(a => Object.assign({}, a, { ini: aLocal(a.ini) }));
    // el que desaparece de la lista terminó: los que miran (ni atacante ni defensor) ven el final en el mapa
    if (PK.Frente && PK.Frente.final) for (const a of antes) {
      if (Net.asedios.some(o => o.id === a.id) || a.plan.parcial || a.de === D.MY_SLOT || a.a === D.MY_SLOT) continue;
      PK.Frente.final({ id: 'r' + a.id, k: a.k, de: a.de, a: a.a, lado: a.lado, ini: a.ini, plan: a.plan, units: a.units, mio: 'ver' }, a.plan.gano);
    }
    PK.Terr.asediosRemotos(Net.asedios);
  }
  Net.aLocal = aLocal;

  function applyIncoming(list) {

    Net.incoming = list;
    for (const r of list) {
      if (seenIncoming.has(r.id)) continue;
      seenIncoming.add(r.id);
      const text = '¡' + r.from + ' marcha contra tu frontera con una fuerza de aprox. ' + r.power + '! Llega en ' + U.fmtTime((r.arrive - Date.now()) / 1000) + '.';
      toast(text, 'bad');
      PK.Notify.now('¡Te atacan!', text);
      PK.Social.log(r.from + ' (jugador) viene a atacarte con una fuerza de aprox. ' + r.power + '.', 'bad');
    }
  }

  // ---------- Partida en la nube ----------
  Net.saveCloud = function (beacon) {
    if (!Net.online) return;
    const body = JSON.stringify({ save: JSON.parse(G().serialize()) });
    // text/plain: sendBeacon a otro origen (la Cloud Function) sin preflight; el servidor lo lee igual como JSON
    if (beacon && navigator.sendBeacon) navigator.sendBeacon(API + '/api/save?t=' + encodeURIComponent(Net.me.token), new Blob([body], { type: API ? 'text/plain' : 'application/json' }));
    else api('POST', '/api/save', JSON.parse(body)).catch(() => {});
  };
  // la travesía (js/mar.js) sube la partida con los dos mundos ya cambiados antes de recargar
  Net.saveCloudObj = o => api('POST', '/api/save', { save: o }, 15000).catch(() => {});
  Net.deleteCloudSave = function () { return api('DELETE', '/api/save').catch(() => {}); };

  Net.start = function () {
    if (!Net.online) return;
    setInterval(() => Net.sync(false), SYNC_MS);
    setInterval(() => Net.saveCloud(false), CLOUD_MS);
    setInterval(() => {
      const k = PK.UI.modalKey();
      if (k === 'market') Net.refreshOffers();
      if (k === 'guild') Net.refreshGuilds();
    }, 4000);
  };

  // ---------- Mercado, gremio, territorio, ranking ----------
  const done = () => PK.UI.rerender();
  const fail = e => { toast(e.message, 'warn'); done(); };
  // pk-61: el refresco de cada 4 s no redibuja mientras escribes una oferta (se perdía el foco a mitad del número)
  const quieto = () => { if (!(PK.UI.modalOcupado && PK.UI.modalOcupado())) done(); };
  Net.refreshOffers = () => api('GET', '/api/offers').then(r => { Net.cache.offers = r; Object.assign(S().market.p, r.prices); quieto(); }).catch(() => {});
  Net.acceptOffer = o => api('POST', '/api/offers/accept', { id: o.id }).then(r => {
    const st = S();
    if ((st.res[r.want] || 0) < r.wn) toast('Ya no tenías suficiente; el trato se cerró igual.', 'warn');
    st.res[r.want] = Math.max(0, st.res[r.want] - r.wn); st.res[r.give] += r.gn;
    G().stat('trades_accepted', 1); G().stat('gold_volume', r.value);
    toast('Trato cerrado con ' + r.by + '.', 'good');
    return Net.refreshOffers();
  }).catch(fail);
  Net.postOffer = (give, gn, want, wn) => {
    const st = S();
    if ((st.res[give] || 0) < gn) { toast('No tienes suficiente para ofrecer.', 'warn'); return; }
    st.res[give] -= gn;
    api('POST', '/api/offers', { give, gn, want, wn }).then(() => { toast('Oferta publicada: cualquier jugador puede aceptarla.', 'good'); return Net.refreshOffers(); })
      .catch(e => { st.res[give] += gn; fail(e); });
  };
  Net.cancelOffer = o => api('POST', '/api/offers/cancel', { id: o.id }).then(r => { S().res[r.give] += r.gn; return Net.refreshOffers(); }).catch(fail);

  Net.refreshGuilds = () => api('GET', '/api/guilds').then(r => { Net.cache.guilds = r; applyGuild(r.mine ? { id: r.mine.id, name: r.mine.name, stage: r.mine.stage } : null); quieto(); }).catch(() => {});
  const guildCall = (path, body) => api('POST', path, body).then(r => { Net.cache.guilds = r.guilds || r; applyGuild(Net.cache.guilds.mine ? { stage: Net.cache.guilds.mine.stage, name: Net.cache.guilds.mine.name } : null); done(); return r; });
  Net.createGuild = name => guildCall('/api/guilds/create', { name }).then(() => toast('Gremio fundado.', 'good')).catch(fail);
  Net.joinGuild = id => guildCall('/api/guilds/join', { id }).then(() => toast('Te uniste al gremio.', 'good')).catch(fail);
  Net.leaveGuild = () => guildCall('/api/guilds/leave', {}).catch(fail);
  Net.guildChat = text => guildCall('/api/guilds/chat', { text }).catch(fail);
  Net.contribute = (res, n) => {
    const st = S();
    n = Math.min(Math.floor(n), Math.floor(st.res[res] || 0));
    if (n <= 0) { toast('Nada que aportar de ese recurso.', 'warn'); return; }
    st.res[res] -= n; // se reserva y se devuelve lo que el gremio no necesitó
    guildCall('/api/guilds/contribute', { res, n }).then(r => {
      st.res[res] += n - r.accepted;
      G().stat('contrib', r.accepted);
    }).catch(e => { st.res[res] += n; fail(e); });
  };

  Net.eventContribute = n => {
    const st = S(), ev = Net.cache.guilds && Net.cache.guilds.mine && Net.cache.guilds.mine.ev;
    if (!ev) return;
    n = Math.min(Math.floor(n), Math.floor(st.res[ev.res] || 0));
    if (n <= 0) { toast('Nada que aportar de ese recurso.', 'warn'); return; }
    st.res[ev.res] -= n;
    guildCall('/api/guilds/event', { n }).then(r => { st.res[r.res] += n - r.accepted; G().stat('guild_event', r.accepted); })
      .catch(e => { st.res[ev.res] += n; fail(e); });
  };
  Net.askHelp = (bid, what) => guildCall('/api/guilds/ask', { bid, what }).then(() => toast('Pediste ayuda al gremio.', 'good')).catch(fail);
  Net.giveHelp = id => guildCall('/api/guilds/help', { id }).then(r => { G().stat('guild_helps', 1); toast('¡Ayudaste a tu compañero!' + PK.Social.helpPay(r.coins), 'good'); }).catch(fail);
  // Tablón "Necesito…": pedir (uno a la vez), retirar y mandar desde tu bodega (se reserva y se devuelve lo que sobró).
  Net.askNeed = res => guildCall('/api/guilds/need', { res, era: S().era }).then(() => toast('Tu pedido quedó en el tablón del gremio.', 'good')).catch(fail);
  Net.cancelNeed = () => guildCall('/api/guilds/need', { cancel: true }).catch(fail);
  Net.sendNeed = (id, n) => {
    const st = S(), h = ((Net.cache.guilds && Net.cache.guilds.mine && Net.cache.guilds.mine.needs) || []).find(o => o.id === id);
    if (!h) return;
    n = Math.min(Math.floor(n), Math.max(0, h.n - h.got), Math.floor(st.res[h.res] || 0));
    if (n <= 0) { toast('No tienes de eso en tu bodega.', 'warn'); return; }
    st.res[h.res] -= n;
    guildCall('/api/guilds/need/send', { id, n }).then(r => {
      st.res[h.res] += n - r.accepted;
      G().stat('guild_gifts', 1);
      toast('Le mandaste ' + U.fmt(r.accepted) + ' de ' + D.RES[h.res].name.toLowerCase() + ' a ' + h.name + '.' + PK.Social.needPay(r.coins, r.eligible), 'good');
    }).catch(e => { st.res[h.res] += n; fail(e); });
  };

  Net.worldChat = text => api('POST', '/api/world/chat', { text }).then(() => Net.sync && Net.sync()).catch(fail);
  Net.claim = k => api('POST', '/api/claim', { k }).then(r => { tv = 0; return r; });
  Net.conquer = (k, units, power, tactica) => api('POST', '/api/conquer', { k, units, power, tactica });
  Net.asedio = (id, accion, extra) => api('POST', '/api/asedio', Object.assign({ id, accion }, extra || {})); // G4
  Net.conquerBot = k => api('POST', '/api/conquer-bot', { k }).then(r => { tv = 0; return r; });
  Net.refreshRanking = () => (PK.Mundo ? PK.Mundo.refrescar() : api('GET', '/api/ranking').then(r => { Net.cache.ranking = r; done(); }).catch(() => {}));
})();
