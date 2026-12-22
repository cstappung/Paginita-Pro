// Calzada Real (plan de logística L5, pk-47; en el código, «autopista»).
//
// Una franja de piedra de 2 casillas que cualquier jugador traza en tierra de nadie o en su territorio, y que ven y usan
// todos los del mundo: carromato ×3,2, carreta ×2,2, aldeano ×1,5 (L.factor). No va en tierra ajena, agua, zonas
// comunes ni sobre lugares (W.calzadaPuede, la misma regla que el servidor) ni sobre edificios (solo el cliente).
// - En línea, la capa es del servidor: POST /api/autopista agrega o quita y cada sync trae el mapa cuando cambia su
//   versión (apv). Lo que el servidor recorta (tope del día o del mundo) se devuelve.
// - Sin conexión, solo las tuyas, guardadas en la partida (st.calzada.t).
// - Debajo de una calzada no hay árboles ni arbustos: cada cliente los tapa (n.calzada) y los repone si se quita.
// - Quitar: las tuyas siempre; las de otro, solo dentro de tu territorio.
// pk-78 (pedidos del dueño): las losas toman el color del reino que la hizo; también va en las zonas comunes (no sobre
// el mineral) y sobre un campamento o una mazmorra que venciste (para los demás ese lugar se muda: W.ubicarLugares con
// la capa); y lleva decoraciones (D.AUTOPISTA.decos) que ven todos, sobre tus casillas.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World, Sp = PK.Sprites;
  const Cz = (PK.Calzada = {});
  const G = () => PK.Game, S = () => PK.Game.state, A = () => D.AUTOPISTA;
  const toast = (t, k) => PK.UI && PK.UI.toast(t, k);
  const online = () => !!(PK.Net && PK.Net.online);
  const yo = () => D.MY_SLOT + 1;
  const dia = () => Math.floor(G().ahora() / 864e5);
  let mapa = {};            // casilla -> reino + 1, como la manda el servidor
  let decos = {};           // pk-78: casilla -> tipo de decoración (índice de D.AUTOPISTA.decos + 1)
  Cz.decoVer = 0;
  const tapados = new Map(); // casilla -> id del árbol o arbusto tapado

  // ---------- La capa ----------
  function tapar(k) {
    const id = W.nodeAt[k];
    if (id < 0) return;
    const n = W.nodes[id];
    if (!n || !W.QUEDAN[n.kind]) return;
    W.nodeAt[k] = -1;
    if (W.block[k] === 1) W.block[k] = 0;
    W.unbucket(n);
    n.gone = true; n.calzada = true;
    tapados.set(k, id);
  }
  function destapar(k) {
    const id = tapados.get(k);
    tapados.delete(k);
    const n = id !== undefined ? W.nodes[id] : null;
    if (!n || !n.calzada || W.nodeAt[k] >= 0 || W.bAt[k] >= 0 || W.wall[k]) return;
    n.gone = false; n.calzada = false;
    W.nodeAt[k] = n.id;
    W.block[k] = n.dead && W.soft(n) ? 0 : 1;
    W.chunkNodes[W.chunkOf(n.x, n.y)].push(n);
  }
  // Pone la capa entera (t: { casilla: reino + 1 }; d: { casilla: tipo }) y repara lo que cambió.
  Cz.aplicar = function (t, d) {
    t = t || {};
    let cambio = false;
    for (const ks in mapa) if (!t[ks]) { const k = +ks; W.autopista[k] = 0; destapar(k); cambio = true; }
    for (const ks in t) {
      const k = +ks, o = Math.floor(+t[ks]) || 0;
      if (!(k >= 0 && k < W.autopista.length) || !o) continue;
      if (W.autopista[k] !== o) { W.autopista[k] = o; cambio = true; }
      if (!tapados.has(k)) tapar(k);
    }
    mapa = Object.assign({}, t);
    if (cambio) { W.apVer = (W.apVer || 0) + 1; if (G()) G().blockVer++; }
    if (d !== undefined) {
      const nd = {};
      for (const ks in d || {}) { const tp = Math.floor(+d[ks]) || 0; if (tp && W.autopista[+ks] && D.AUTOPISTA.decos[tp - 1]) nd[ks] = tp; }
      decos = nd; Cz.decoVer++;
    }
  };
  Cz.version = 0;
  Cz.desdeSync = function (r) { if (r && r.autopistas) { Cz.version = r.autopistas.v; Cz.aplicar(r.autopistas.t, r.autopistas.d || {}); ponerPeajes(r.autopistas.p); } };

  // ---------- Peaje (pk-98) ----------
  // Cada reino elige su tarifa (D.PEAJE) y el servidor cobra: aquí solo se cuentan las casillas ajenas con peaje que
  // pisan tus carromatos (Cz.paso) y se mandan por lotes en el sync. El lote lleva número: si la respuesta se pierde,
  // se repite el mismo y el servidor no lo cobra dos veces. Con «evitar peajes» esas casillas rinden como el pasto.
  let peajes = null, lote = null, cuenta = {}; // peajes: casilla de reino → nivel; null: un servidor que no los conoce
  function ponerPeajes(p) {
    const antes = JSON.stringify(peajes);
    peajes = p && typeof p === 'object' ? Object.assign({}, p) : null;
    if (JSON.stringify(peajes) !== antes) W.apVer = (W.apVer || 0) + 1; // los caminos guardados se rehacen
  }
  Cz.hayPeajes = () => online() && !!peajes;
  Cz.peajeDe = slot => (online() && peajes && peajes[slot]) || 0;
  Cz.peajeMio = () => Cz.peajeDe(D.MY_SLOT);
  // nivel de peaje de una casilla para ti (0: libre, tuya o sin Calzada)
  Cz.peajeEn = k => { const o = W.autopista[k]; return o && o !== yo() ? Cz.peajeDe(o - 1) : 0; };
  Cz.evita = () => !!(S() && S().calzada && S().calzada.sinPeaje);
  Cz.setEvita = function (v) { S().calzada.sinPeaje = !!v; W.apVer = (W.apVer || 0) + 1; };
  Cz.esquiva = k => peajes !== null && Cz.evita() && Cz.peajeEn(k) > 0;
  Cz.paso = function (u) {
    const k = W.idx(Math.floor(u.x), Math.floor(u.y));
    if (k === u.pjk) return;
    u.pjk = k;
    if (peajes === null || Cz.evita() || !Cz.peajeEn(k)) return;
    const s = W.autopista[k] - 1;
    cuenta[s] = (cuenta[s] || 0) + 1;
  };
  Cz.peajeLote = function () {
    if (!lote && Object.keys(cuenta).length) { lote = { n: Date.now(), t: cuenta }; cuenta = {}; }
    return lote || undefined;
  };
  const hoyPeaje = () => { const c = S().calzada; if (!c.pj || c.pj.d !== dia()) c.pj = { d: dia(), oro: 0, av: 0 }; return c.pj; };
  Cz.pagadoHoy = () => hoyPeaje().oro;
  Cz.peajePagado = function (r) {
    if (!lote) return;
    if (!r) { lote = null; return; } // un servidor que no cobra
    if (r.n !== lote.n) return;
    lote = null;
    const oro = Math.min(Math.floor(r.oro) || 0, Math.floor(S().res.gold || 0)), h = hoyPeaje();
    if (oro <= 0) return;
    S().res.gold -= oro;
    h.oro += oro;
    if (!h.av) { h.av = 1; toast('Tus carromatos pagan peaje por usar la Calzada Real de otro reino. Puedes evitarlo en Logística.', 'info', { label: 'Ver', fn: () => PK.UI.openLogistics() }); }
  };
  Cz.ponerPeaje = async function (nivel) {
    try {
      const r = await PK.Net.autopista([], [], { peaje: nivel });
      if (!r.autopistas || !r.autopistas.p) { toast('El servidor todavía no cobra peajes (falta actualizarlo).', 'warn'); return false; }
      Cz.desdeSync(r);
      toast(nivel ? 'Tu Calzada Real cobra peaje ' + D.PEAJE.tarifas[nivel].name.toLowerCase() + ' a los carromatos de otros reinos.' : 'Tu Calzada Real es gratis para todos.', 'good');
      return true;
    } catch (e) { toast((e && e.message) || 'No se pudo hablar con el servidor.', 'warn'); return false; }
  };
  // La sección de Logística (ui/reino.js)
  Cz.peajeEl = function () {
    const el = U.el, UI = PK.UI, box = el('div', { class: 'peaje' }), era = S().era;
    box.append(el('h3', null, 'Peaje de la Calzada Real'));
    if (!Cz.hayPeajes()) { box.append(el('p', { class: 'small muted' }, online() ? 'El servidor todavía no cobra peajes.' : 'Requiere conexión: el peaje se cobra entre jugadores.')); return box; }
    const mio = Cz.peajeMio();
    box.append(el('p', { class: 'small' }, 'Elige cuánto pagan los carromatos de otros jugadores por usar tu Calzada. El oro te llega junto, cada tanto. Las carretas y los aldeanos nunca pagan.'),
      el('div', { class: 'row wrap' }, D.PEAJE.tarifas.map((t, i) => UI.btn(t.name, () => { Cz.ponerPeaje(i).then(() => UI.rerender()); }, { small: true, cls: i === mio ? 'gold' : '', title: i ? 'Un carromato de tu era paga aprox. ' + U.fmt(Math.max(1, Math.round(D.peajeOro(i, 40, era)))) + ' de oro por 40 casillas' : 'Nadie paga' }))),
      el('p', { class: 'small muted' }, mio ? 'Un carromato de tu misma era paga aprox. ' + U.fmt(Math.max(1, Math.round(D.peajeOro(mio, 40, era)))) + ' de oro por cada 40 casillas tuyas.' : 'Ahora tu Calzada es gratis para todos.'),
      el('label', { class: 'chk small' }, el('input', { type: 'checkbox', checked: Cz.evita(), onchange: e => { Cz.setEvita(e.target.checked); UI.rerender(); } }), ' Mis carromatos no pagan peaje: por una Calzada ajena que cobra van lentos, como por el pasto'),
      el('p', { class: 'small muted' }, 'Hoy pagaste ' + U.fmt(Cz.pagadoHoy()) + ' de oro en peajes (como mucho ' + U.fmt(Math.round(D.PEAJE.dia * PK.Social.escala(era))) + ' por día).'));
    return box;
  };
  const local = () => { const t = {}; for (const k of S().calzada.t) t[k] = yo(); return t; };

  Cz.init = function (st) {
    st.calzada = Object.assign({ t: [], dia: { d: 0, n: 0 }, d: {} }, st.calzada);
    st.calzada.d = st.calzada.d || {};
    mapa = {}; decos = {}; tapados.clear(); Cz.version = 0; peajes = null; lote = null; cuenta = {};
    if (G().enMar && G().enMar()) return;
    if (!online()) Cz.aplicar(local(), st.calzada.d);
  };

  // ---------- Dónde se puede ----------
  // pk-78: dónde quedaron los lugares con la capa de hoy (W.ubicarLugares guarda la cuenta) y lo que venciste
  let ubMemo = null, ubKey = '';
  Cz.ub = function () { // se pide por cada casilla de un plan: guardado mientras no cambien el territorio ni la capa
    const key = (W.terrVer || 0) + ':' + (W.apVer || 0);
    if (!ubMemo || ubKey !== key) { ubMemo = W.ubicarLugares(W.terr, k => W.autopista[k] > 0, W.apVer || 0); ubKey = key; }
    return ubMemo;
  };
  let vencMemo = null, vencT = 0;
  Cz.vencidos = function () {
    const t = performance.now();
    if (!vencMemo || t - vencT > 500) { vencMemo = new Set(G().vencidos ? G().vencidos() : []); vencT = t; }
    return vencMemo;
  };
  // pk-79: los recursos que moviste con monedas: donde estaban ya no ocupan (reporte del dueño: después de mover el oro no
  // dejaba hacer la Calzada donde había estado)
  Cz.movidos = () => new Set(Object.keys((S().despeje && S().despeje.mover) || {}).map(Number));
  Cz.libre = function (x, y) {
    if (!W.inb(x, y)) return false;
    const k = W.idx(x, y);
    if (!W.fog[k] || W.autopista[k] || W.bAt[k] >= 0 || W.wall[k] || W.belt[k] >= 0 || W.wallOwner[k]) return false;
    if (W.block[k] === 1) { const n = W.nodes[W.nodeAt[k]]; if (!n || !W.QUEDAN[n.kind]) return false; } // árboles y arbustos se tapan
    else if (W.block[k] !== 0) return false;
    const F = PK.Fort, z = F && F.ciudadela && F.ciudadela();
    if (F && (F.en(x, y) || (z && x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h))) return false;
    return W.calzadaPuede(k, D.MY_SLOT, null, Cz.ub(), Cz.vencidos(), Cz.movidos());
  };
  // en palabras, para el aviso del primer toque
  Cz.porQue = function (x, y) {
    if (!W.inb(x, y)) return 'fuera del mapa';
    const k = W.idx(x, y);
    if (!W.fog[k]) return 'sin explorar';
    if (W.autopista[k]) return 'ya hay Calzada';
    if (W.terrain[k] === 4) return 'agua';
    const pc = W.parcel(x, y);
    if (W.terr[pc] && W.terr[pc] !== D.MY_SLOT + 1) return 'tierra de otro reino';
    if (W.bAt[k] >= 0 || W.wall[k] || W.wallOwner[k]) return 'hay un edificio o una muralla';
    if (W.belt[k] >= 0) return 'hay una cinta';
    const o = Cz.ub().ocupa[k];
    if ((o < 0 && !Cz.movidos().has(-o - 1)) || (W.block[k] === 1 && !(W.nodes[W.nodeAt[k]] && W.QUEDAN[W.nodes[W.nodeAt[k]].kind]))) return 'hay un recurso (rodéalo, o muévelo con monedas)';
    if (o > 0) return W.PISABLE(W.pois[o - 1].kind) ? 'hay un lugar que todavía no venciste' : 'hay un lugar';
    return 'no se puede';
  };
  // Escalonada como un camino (L.roadPlan) y de 2 de ancho: cada paso pinta un cuadrado de 2×2.
  Cz.plan = function (x0, y0, x1, y1) {
    const out = [], visto = new Set(), pon = (x, y) => { const k = W.idx(x, y); if (!W.inb(x, y) || visto.has(k)) return; visto.add(k); if (Cz.libre(x, y)) out.push([x, y]); };
    let x = x0, y = y0, guard = 0;
    for (;;) {
      pon(x, y); pon(x + 1, y); pon(x, y + 1); pon(x + 1, y + 1);
      if ((x === x1 && y === y1) || guard++ > 300) break;
      const dx = Math.sign(x1 - x), dy = Math.sign(y1 - y);
      if (dx && (!dy || Math.abs(x1 - x) >= Math.abs(y1 - y))) x += dx; else y += dy;
    }
    return out.slice(0, A().lote);
  };
  Cz.hoy = function () { const st = S().calzada; if (st.dia.d !== dia()) st.dia = { d: dia(), n: 0 }; return st.dia.n; };
  Cz.tope = () => A().porDia(S().era);
  Cz.costo = n => { const c = A().costo(S().era), o = {}; for (const r in c) o[r] = c[r] * n; return o; };

  // ---------- Construir y quitar ----------
  Cz.construir = async function (tiles) {
    if (!tiles.length) return 0;
    const quedan = Math.max(0, Cz.tope() - Cz.hoy());
    if (!quedan) { toast('Hoy ya hiciste ' + Cz.tope() + ' casillas de Calzada Real (el tope de tu era). Mañana puedes seguir.', 'warn'); return 0; }
    tiles = tiles.slice(0, quedan);
    const costo = Cz.costo(tiles.length);
    if (!G().pay(costo)) { toast('Faltan recursos para ' + tiles.length + ' casillas de Calzada Real.', 'warn'); return 0; }
    const ks = tiles.map(([x, y]) => W.idx(x, y));
    if (!online()) {
      const st = S().calzada;
      for (const k of ks) st.t.push(k);
      st.dia.n += ks.length;
      Cz.aplicar(local(), st.d);
      hecho(ks.length);
      return ks.length;
    }
    try {
      const r = await PK.Net.autopista(ks, [], { venc: Array.from(Cz.vencidos()), mov: Array.from(Cz.movidos()) });
      S().calzada.dia.n = r.hoy || S().calzada.dia.n + r.aceptadas.length;
      Cz.desdeSync(r);
      const fuera = ks.length - r.aceptadas.length;
      if (fuera > 0) { G().give(Cz.costo(fuera)); toast(fuera + (fuera === 1 ? ' casilla no se pudo' : ' casillas no se pudieron') + ' hacer (tope del día o del mundo, o el lugar cambió): te devolvimos su costo.', 'warn'); }
      if (r.aceptadas.length) hecho(r.aceptadas.length);
      return r.aceptadas.length;
    } catch (e) {
      G().give(costo);
      toast('No se pudo hacer la Calzada Real (sin conexión con el servidor). Te devolvimos el material.', 'warn');
      return 0;
    }
  };
  function hecho(n) {
    G().stat('calzada', n);
    if (PK.Sfx) PK.Sfx.play('build');
  }
  // Las que puedes quitar en una zona: las tuyas, o las de otro dentro de tu territorio.
  Cz.quitables = function (x0, y0, x1, y1) {
    const out = [];
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      if (!W.inb(x, y)) continue;
      const k = W.idx(x, y), o = W.autopista[k];
      if (o && (o === yo() || W.ownerAt(x, y) === 'p')) out.push([x, y]);
    }
    return out;
  };
  Cz.quitar = async function (tiles) {
    const ks = tiles.map(([x, y]) => W.idx(x, y)), mias = ks.filter(k => W.autopista[k] === yo()).length;
    if (!ks.length) return 0;
    const devDeco = {}; // pk-78: las decoraciones tuyas que se van con ella devuelven la mitad
    for (const k of ks) { const d = W.autopista[k] === yo() && decos[k] && Cz.decoDef(decos[k]); if (d) for (const r in d.cost) devDeco[r] = (devDeco[r] || 0) + d.cost[r]; }
    if (!online()) {
      const st = S().calzada, fuera = new Set(ks);
      st.t = st.t.filter(k => !fuera.has(k));
      Cz.hoy(); st.dia.n = Math.max(0, st.dia.n - mias); // pk-79: lo tuyo que quitas vuelve al cupo del día
      for (const k of ks) delete st.d[k];
      Cz.aplicar(local(), st.d);
    } else {
      try { const r = await PK.Net.autopista([], ks); Cz.desdeSync(r); if (typeof r.hoy === 'number') { Cz.hoy(); S().calzada.dia.n = r.hoy; } }
      catch (e) { toast('No se pudo quitar la Calzada Real (sin conexión con el servidor).', 'warn'); return 0; }
    }
    if (mias) G().give(Cz.costo(mias), 0.5); // la mitad de lo tuyo vuelve, como con los caminos
    if (Object.keys(devDeco).length) G().give(devDeco, 0.5);
    return ks.length;
  };

  // De quién es (para el cartel del mapa)
  Cz.dueño = function (k) {
    const o = W.autopista[k];
    if (!o) return null;
    if (o === yo()) return { tuya: true, name: 'tu reino' };
    const bot = D.BOTS.find(b => b.slot === o - 1);
    const pj = Cz.peajeEn(k);
    return { tuya: false, name: bot ? bot.name : 'otro reino', peaje: pj ? D.PEAJE.tarifas[pj].name.toLowerCase() : '' };
  };

  // ---------- Decoraciones (pk-78) ----------
  // Sobre una casilla de TU Calzada; las ven todos (en línea van en el mismo documento del servidor, `d`). No estorban
  // el paso: son dibujo. Cambiar una por otra devuelve la mitad de la anterior; quitarla, también la mitad.
  Cz.decoEn = k => decos[k] || 0;
  Cz.decoDef = tipo => D.AUTOPISTA.decos[tipo - 1] || null;
  Cz.misDecos = function () { let n = 0; for (const ks in decos) if (W.autopista[+ks] === yo()) n++; return n; };
  Cz.decoAbierta = tipo => { const d = Cz.decoDef(tipo); return !!d && (S().era || 1) >= d.era; };
  async function mandarDeco(k, tipo) { // true si quedó
    if (!online()) {
      const st = S().calzada;
      if (tipo) st.d[k] = tipo; else delete st.d[k];
      Cz.aplicar(local(), st.d);
      return true;
    }
    try {
      const r = await PK.Net.autopista([], [], { deco: { [k]: tipo } });
      if (!r.autopistas || r.autopistas.d === undefined) { toast('El servidor todavía no guarda decoraciones (falta actualizarlo).', 'warn'); return false; }
      Cz.desdeSync(r);
      return (decos[k] || 0) === tipo;
    } catch (e) { toast('No se pudo poner la decoración (sin conexión con el servidor).', 'warn'); return false; }
  }
  Cz.decorar = async function (x, y, tipo) {
    if (!W.inb(x, y)) return false;
    const k = W.idx(x, y), def = Cz.decoDef(tipo), antes = decos[k] || 0;
    if (!def) return false;
    if (W.autopista[k] !== yo()) { toast('Las decoraciones van sobre tu propia Calzada Real.', 'warn'); return false; }
    if (!Cz.decoAbierta(tipo)) { toast(def.name + ': se habilita en la Era ' + U.roman(def.era) + '.', 'warn'); return false; }
    if (antes === tipo) return false;
    if (!antes && Cz.misDecos() >= D.AUTOPISTA.decoMax) { toast('Llegaste al tope de ' + D.AUTOPISTA.decoMax + ' decoraciones.', 'warn'); return false; }
    if (!G().pay(def.cost)) { toast('Faltan recursos para ' + def.name.toLowerCase() + '.', 'warn'); return false; }
    const ok = await mandarDeco(k, tipo);
    if (!ok) { G().give(def.cost); if (online() && !antes && Cz.misDecos() >= D.AUTOPISTA.decoMax) toast('Llegaste al tope de decoraciones.', 'warn'); return false; }
    if (antes && Cz.decoDef(antes)) G().give(Cz.decoDef(antes).cost, 0.5);
    G().stat('decoraciones', 1);
    if (PK.Sfx) PK.Sfx.play('build');
    return true;
  };
  Cz.quitarDeco = async function (x, y) {
    if (!W.inb(x, y)) return false;
    const k = W.idx(x, y), antes = decos[k] || 0;
    if (!antes) return false;
    if (W.autopista[k] !== yo()) { toast('Esa decoración es de otro reino.', 'warn'); return false; }
    const ok = await mandarDeco(k, 0);
    if (ok && Cz.decoDef(antes)) G().give(Cz.decoDef(antes).cost, 0.5);
    return ok;
  };

  // ---------- Dibujo ----------
  // Losas con juntas, bordillo más oscuro donde termina (o donde empieza la de otro reino), un mojón cada 8 casillas con
  // una franja del color de quien la hizo. pk-78: la piedra misma va teñida del color de su reino.
  const CZC = {};
  const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  function tileUV(px, py) { const a = (px + 0.5 - 16) / 16, b = (py + 0.5) / 8; return [(a + b) / 2, (b - a) / 2]; }
  Sp.calzada = function (mask, hito, col) {
    col = col || [150, 150, 150];
    const key = mask + '|' + (hito ? 1 : 0) + '|' + col.join(',');
    if (CZC[key]) return CZC[key];
    const pb = new Sp.PB(32, 18), bord = 0.16;
    for (let py = 0; py < 16; py++) for (let px = 0; px < 32; px++) {
      const [u, v] = tileUV(px, py);
      if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      const borde = (v < bord && !(mask & 1)) || (v > 1 - bord && !(mask & 4)) || (u > 1 - bord && !(mask & 2)) || (u < bord && !(mask & 8));
      const lu = Math.floor(u * 3 + (Math.floor(v * 3) % 2) * 0.5), lv = Math.floor(v * 3);
      const junta = Math.abs(u * 3 + (Math.floor(v * 3) % 2) * 0.5 - Math.round(u * 3 + (Math.floor(v * 3) % 2) * 0.5)) < 0.07 || Math.abs(v * 3 - Math.round(v * 3)) < 0.07;
      const h = U.hash(lu, lv, 91), tono = 150 + Math.floor(h * 22);
      let c = mix([tono, tono - 4, tono - 12], col, 0.26);
      if (junta) c = mix([112, 106, 98], col, 0.3);
      if (borde) c = mix([90, 84, 78], col, 0.5);
      if (!borde && U.hash(px, py, 13) > 0.94) c = mix([184, 178, 166], col, 0.15);
      pb.set(px, py, c);
    }
    if (hito) { // mojón: piedra baja con la franja del reino
      for (let y = 6; y <= 11; y++) for (let x = 14; x <= 17; x++) pb.set(x, y, y < 8 ? mix(col, [255, 255, 255], 0.15) : x === 14 ? [128, 122, 112] : [176, 170, 158]);
      for (let x = 14; x <= 17; x++) pb.set(x, 12, [60, 54, 48]);
      pb.set(14, 5, [196, 190, 178]); pb.set(15, 5, [196, 190, 178]); pb.set(16, 5, [196, 190, 178]);
    }
    return (CZC[key] = { c: pb.canvas(), ox: 16, oy: 0 });
  };
  const colorDe = o => Sp.ownerColor(D.ownerOfSlot(o - 1)) || [150, 150, 150];
  Cz.dibujar = function (ctx, chunks) {
    if (!W.apVer && !Object.keys(mapa).length) return;
    for (const c of chunks) {
      if (!c.onScreen) continue;
      const x0 = c.cx * W.CH, y0 = c.cy * W.CH;
      for (let y = y0; y < y0 + W.CH; y++) for (let x = x0; x < x0 + W.CH; x++) {
        const k = W.idx(x, y), o = W.autopista[k];
        if (!o || !W.fog[k]) continue;
        const r = (dx, dy) => W.inb(x + dx, y + dy) && W.autopista[W.idx(x + dx, y + dy)] === o; // el bordillo marca también dónde empieza la de otro
        const mask = (r(0, -1) ? 1 : 0) | (r(1, 0) ? 2 : 0) | (r(0, 1) ? 4 : 0) | (r(-1, 0) ? 8 : 0);
        const hito = (x + y) % 8 === 0 && mask !== 15 && !decos[k]; // en el borde, cada 8
        const spr = Sp.calzada(mask, hito, colorDe(o)), p = PK.Render.iso(x, y);
        ctx.drawImage(spr.c, p[0] - spr.ox, p[1]);
      }
    }
  };

  // pk-90 (dueño: «los adornos que se ponen en los caminos… no se parecen al estilo del resto del juego»): eran dibujos
  // planos de frente con contorno negro; ahora se pintan con el mismo pintor isométrico de los edificios (S.pintar:
  // cajas con caras iluminadas, sin contorno) sobre una casilla de 52 px, con la sombra redonda de las decoraciones.
  // Las animadas (farol, estandarte, fuente) tienen 4 cuadros. El ancla (ox, oy) es el centro de la casilla.
  const DTOP = 40, DECOC = {};
  const ANIM = { farol: 1, estandarte: 1, fuente: 1 };
  const PT = () => Sp.pintar;
  const DIB = {
    farol(p, col, f) {
      const { rect } = PT();
      p.box(0.34, 0.34, 0.32, 0.32, 0, 3, 'stone', 'stone', 'paving');
      p.box(0.42, 0.42, 0.16, 0.16, 3, 6, 'stone', 'stone', 'stone');
      p.box(0.46, 0.46, 0.08, 0.08, 6, 23, [58, 56, 66], [38, 36, 44]);
      const b = { x: 0.37, y: 0.37, w: 0.26, h: 0.26 }, fl = [0, 0.06, 0.02, 0.09][f];
      p.box(b.x - 0.03, b.y - 0.03, b.w + 0.06, b.h + 0.06, 23, 24, [44, 40, 48], [32, 30, 36], [58, 54, 62]);
      p.box(b.x, b.y, b.w, b.h, 24, 31, [44, 40, 48], [32, 30, 36]);
      p.quad(b, 'L', 0.04, 0.22, 25, 30, [255, 206 + fl * 300, 110 + fl * 400].map(v => Math.min(255, v)));
      p.quad(b, 'R', 0.04, 0.22, 25, 30, [232, 160 + fl * 300, 64 + fl * 300].map(v => Math.min(255, v)));
      p.quad(b, 'L', 0.1, 0.16, 26, 29, [255, 246, 200]);
      p.roof(b.x - 0.04, b.y - 0.04, b.w + 0.08, b.h + 0.08, 31, 5, col, 0.01, 0.02, 'x');
      const t = p.P(0.5, 0.5, 36); rect(p, t[0], t[1] - 1, 1, 2, '#f0cc58');
    },
    estandarte(p, col, f) {
      const { cara, sc, rect } = PT();
      p.box(0.3, 0.3, 0.4, 0.4, 0, 3, 'stone', 'stone', 'paving');
      p.box(0.38, 0.38, 0.24, 0.24, 3, 6, 'stone', 'stone', 'paving');
      p.box(0.47, 0.47, 0.06, 0.06, 6, 37, [110, 74, 40], [80, 52, 28]);
      const tp = p.P(0.5, 0.5, 37); rect(p, tp[0], tp[1] - 3, 1, 3, '#f0cc58'); p.px(tp[0] - 1, tp[1] - 1, '#c89a3c'); p.px(tp[0] + 1, tp[1] - 1, '#c89a3c');
      const y = 0.56, x0 = 0.12, x1 = 0.88, zt = 34, zb = 13, ola = [0, 1, 0, -1][f];
      p.line(p.P(x0 - 0.04, y, zt + 1), p.P(x1 + 0.04, y, zt + 1), '#5a3a1e');
      cara(p, [[x0, y, zt], [x1, y, zt], [x1, y, zb + ola], [0.5, y, zb + 5 - ola], [x0, y, zb - ola]], col, 1);
      cara(p, [[x0, y, zt], [x0 + 0.06, y, zt], [x0 + 0.06, y, zb + 1], [x0, y, zb - ola]], sc(col, 1.25), 1);
      cara(p, [[x1 - 0.06, y, zt], [x1, y, zt], [x1, y, zb + ola], [x1 - 0.06, y, zb + 1]], sc(col, 0.7), 1);
      cara(p, [[x0, y, zt - 3], [x1, y, zt - 3], [x1, y, zt - 4], [x0, y, zt - 4]], [240, 204, 88], 1);
      const e = p.P(0.5, y, 23); rect(p, e[0] - 1, e[1] - 4, 3, 8, '#f0cc58'); rect(p, e[0] - 3, e[1] - 1, 7, 2, '#f0cc58'); p.px(e[0], e[1] - 4, '#fff4c0');
    },
    seto(p, col) {
      const { copa } = PT();
      p.box(0.3, 0.3, 0.4, 0.4, 0, 7, [168, 158, 142], [132, 124, 110], [96, 70, 44]);
      p.quad({ x: 0.3, y: 0.3, w: 0.4, h: 0.4 }, 'L', 0, 0.4, 3, 4, col); p.quad({ x: 0.3, y: 0.3, w: 0.4, h: 0.4 }, 'R', 0, 0.4, 3, 4, col);
      p.box(0.26, 0.26, 0.48, 0.48, 7, 8, [184, 176, 160], [150, 142, 128], [190, 182, 166]);
      copa(p, 0.5, 0.5, 17, 8, ['#264e22', '#3a6e2e', '#52903c', '#74b050', '#98c868'], 17, { manchas: 4 });
    },
    banco(p) {
      const H = [54, 52, 60], Hd = [38, 36, 44];
      for (const x of [0.2, 0.76]) { p.box(x, 0.4, 0.04, 0.04, 0, 5, H, Hd); p.box(x, 0.62, 0.04, 0.04, 0, 5, H, Hd); p.box(x, 0.38, 0.04, 0.04, 5, 12, H, Hd); }
      p.box(0.16, 0.38, 0.68, 0.3, 5, 6, 'plank', 'darkwood', 'plank');
      for (let k = 1; k < 4; k++) p.line(p.P(0.16, 0.38 + k * 0.075, 6), p.P(0.84, 0.38 + k * 0.075, 6), 'rgba(60,36,18,0.6)');
      p.box(0.16, 0.37, 0.68, 0.05, 7, 9, 'plank', 'darkwood', 'plank'); p.box(0.16, 0.37, 0.68, 0.05, 10, 12, 'plank', 'darkwood', 'plank');
    },
    estatua(p, col) {
      const { bola, rect } = PT(), P = [152, 150, 146], Pd = [116, 114, 110];
      p.box(0.24, 0.24, 0.52, 0.52, 0, 4, 'stone', 'stone', 'paving');
      p.box(0.3, 0.3, 0.4, 0.4, 4, 12, 'stone', 'stone', 'paving');
      p.quad({ x: 0.3, y: 0.3, w: 0.4, h: 0.4 }, 'L', 0.1, 0.3, 7, 10, [214, 170, 64]);
      p.box(0.4, 0.44, 0.08, 0.1, 12, 18, P, Pd); p.box(0.52, 0.44, 0.08, 0.1, 12, 18, P, Pd);
      p.box(0.38, 0.4, 0.24, 0.18, 18, 28, P, Pd, P);
      const h = p.P(0.5, 0.49, 31); bola(p, h[0], h[1], 2, [190, 188, 182]); rect(p, h[0] - 1, h[1] - 3, 3, 1, Pd); p.px(h[0], h[1] - 4, rgbStr(col));
      // escudo con el color del reino (en la cara de adelante) y espada en alto
      const s = p.P(0.42, 0.6, 24); rect(p, s[0] - 3, s[1] - 4, 5, 6, rgbStr(col)); rect(p, s[0] - 2, s[1] + 2, 3, 1, rgbStr(col)); rect(p, s[0] - 1, s[1] - 3, 1, 4, '#e8d8a0');
      const e = p.P(0.62, 0.5, 26); p.line(e, [e[0] + 2, e[1] - 12], '#d8dce4'); p.line([e[0] - 2, e[1] - 1], [e[0] + 2, e[1] - 1], '#8a6a30');
    },
    fuente(p, col, f) {
      const { cilindro, rect } = PT();
      cilindro(p, 0.5, 0.5, 0.4, 0, 6, [164, 158, 146], { bandas: [3], tapa: 'plana', tapaMat: [80, 140, 196] });
      const c = p.P(0.5, 0.5, 6);
      for (let a = 0; a < 36; a++) { const t = (a / 36) * Math.PI * 2; p.px(c[0] + Math.cos(t) * 8, c[1] + Math.sin(t) * 4, Math.sin(t) < 0 ? '#d8d0c0' : '#9a9488'); }
      p.box(0.45, 0.45, 0.1, 0.1, 6, 14, 'stone', 'stone');
      p.box(0.4, 0.45, 0.2, 0.1, 9, 10, col, col);
      cilindro(p, 0.5, 0.5, 0.16, 14, 15, [176, 170, 158], { tapa: 'plana', tapaMat: [120, 176, 228] });
      const t = p.P(0.5, 0.5, 15), AG = '#c4e4fc';
      for (let i = 0; i < 4; i++) p.px(t[0], t[1] - 2 - ((i * 2 + f) % 6), AG);
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const u = ((i + f * 0.75) % 3) / 3; p.px(t[0] + d * Math.round(2 + u * 5), t[1] + Math.round(u * u * 8), AG); }
      for (let k = 0; k < 3; k++) p.px(c[0] - 4 + ((k * 3 + f) % 8), c[1] + ((k + f) % 2), '#e0f4ff');
    },
  };
  const rgbStr = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
  Sp.calzadaDeco = function (tipo, col, f) {
    const def = D.AUTOPISTA.decos[tipo - 1];
    if (!def || !DIB[def.id]) return null;
    f = ANIM[def.id] ? f % 4 : 0;
    const key = def.id + '|' + col.join(',') + '|' + f;
    if (DECOC[key]) return DECOC[key];
    const W2 = 52, H2 = 16 + DTOP + 6, c = document.createElement('canvas');
    c.width = W2; c.height = H2;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const p = PT().painter(ctx, 26, DTOP, 0);
    DIB[def.id](p, col, f);
    const im = ctx.getImageData(0, 0, W2, H2), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    ctx.putImageData(im, 0, 0);
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = 'rgba(8,14,4,0.34)';
    ctx.beginPath(); ctx.ellipse(30, DTOP + 9, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    return (DECOC[key] = { c, ox: 26, oy: DTOP + 8 });
  };
  // Para el menú: el dibujo de cada tipo con tu color
  Cz.icono = tipo => {
    const s = Sp.calzadaDeco(tipo, Sp.ownerColor('p'), 0);
    if (!s) return '';
    // recortado a lo que tiene dibujo (sin la sombra): en la barra la imagen va a 32 px
    const W2 = s.c.width, H2 = s.c.height, d = s.c.getContext('2d').getImageData(0, 0, W2, H2).data;
    let x0 = W2, y0 = H2, x1 = 0, y1 = 0;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (d[(y * W2 + x) * 4 + 3] > 200) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    if (x1 < x0) return s.c.toDataURL();
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
    c.getContext('2d').drawImage(s.c, -x0, -y0);
    return c.toDataURL();
  };
  // En la lista que se ordena por profundidad (render.js), como los demás objetos del mapa
  Cz.collect = function (list, vis) {
    const R = PK.Render, f0 = Math.floor(performance.now() / 260);
    for (const ks in decos) {
      const k = +ks, x = k % W.W, y = (k / W.W) | 0;
      if (!W.fog[k] || !W.autopista[k]) continue;
      const [px, py] = R.iso(x + 0.5, y + 0.5), spr = Sp.calzadaDeco(decos[ks], colorDe(W.autopista[k]), f0 + (k % 4));
      if (!spr) continue;
      const sx = Math.round(px - spr.ox), sy = Math.round(py - spr.oy + 1);
      if (!vis(sx, sy, spr.c.width, spr.c.height)) continue;
      list.push({ d: x + y + 1.1, k: 'deco', o: { k }, spr, x: sx, y: sy });
    }
  };
  // De noche los faroles alumbran (render.js, en la pasada de luces de las ventanas)
  Cz.luces = function (ctx, vis, gl, noche, t) {
    const R = PK.Render;
    for (const ks in decos) {
      const k = +ks;
      if (!W.fog[k]) continue;
      const def = D.AUTOPISTA.decos[decos[ks] - 1];
      if (!def || def.id !== 'farol') continue;
      const x = k % W.W, y = (k / W.W) | 0, [px, py] = R.iso(x + 0.5, y + 0.5), wy = py - 28; // el farol está a z ≈ 27
      if (!vis(px - 20, wy - 20, 40, 40)) continue;
      ctx.globalAlpha = noche * (0.75 + 0.25 * Math.sin(t * 4 + k));
      ctx.drawImage(gl, px - 14, wy - 14, 28, 28);
    }
  };
})();
