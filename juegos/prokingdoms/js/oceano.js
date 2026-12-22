// «Mareas Profundas» (pk-102): la carta náutica y sus lugares, las guaridas, el buceo y las reliquias, el rango de las
// colonias, las rutas mercantes, el Almirantazgo y los encuentros. Solo hace algo en el mar. Las tablas están en
// datos-oceano.js, las ventanas en ui/oceano.js y los dibujos en sprites-oceano.js.
//
// Todo lo que viaja (la Carabela, los mercantes) y todo lo que descansa se cuenta por la hora real, como las colonias
// (S.colonias[].llega): termina también con el juego cerrado y se resuelve en el primer A.tick al volver. Lo que se
// suma a la partida vive en S.oce; los lugares no se guardan: salen de la semilla del mapa y siempre dan lo mismo.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World;
  const Oc = (PK.Oceano = {});
  const G = () => PK.Game;
  const S = () => PK.Game.state;
  const toast = (t, k, act) => PK.UI && !G().offline && PK.UI.toast(t, k, act);
  const suena = n => PK.Sfx && !G().offline && PK.Sfx.play(n);
  const bono = k => (PK.Vida ? PK.Vida.bono(k) : 0);
  const ver = tab => ({ label: 'Ver', fn: () => Oc.abrir(tab) });
  const lista = o => Object.keys(o).map(r => U.fmt(o[r]) + ' ' + (r === 'coins' ? 'monedas del reino' : D.RES[r].name.toLowerCase())).join(', ');
  Oc.texto = lista;

  Oc.init = function (st) {
    if (!G().enMar()) return;
    const o = (st.oce = Object.assign({ carabela: 0, ex: [], vistos: {}, lug: {}, col: {}, barcos: 0, rutas: [], fama: {}, mej: {}, rel: {}, buceo: null, buff: 0, ev: null, evT: D.ENCUENTRO.primero, trato: null }, st.oce));
    o.vistos[Oc.sector(...D.PLAYER_HOME)] = 1;
    lugMemo = null;
    if (PK.Vida) PK.Vida.invalidar();
  };
  const O = () => S().oce;
  const E2 = () => Math.max(2, S().era);

  // ---------- Sectores y lugares ----------
  const N = D.CARTA.n, LADO = D.CARTA.lado;
  Oc.sector = (x, y) => U.clamp(Math.floor(y / LADO), 0, N - 1) * N + U.clamp(Math.floor(x / LADO), 0, N - 1);
  Oc.nombreSector = c => D.CARTA_LETRAS[c % N] + (Math.floor(c / N) + 1);
  Oc.centro = c => [(c % N + 0.5) * LADO, (Math.floor(c / N) + 0.5) * LADO];
  Oc.casa = () => Oc.sector(...D.PLAYER_HOME);
  let lugMemo = null, lugDe = null;
  // Uno por sector, los más fáciles cerca de tu isla. Siempre en agua abierta, lejos de las orillas.
  Oc.lugares = function () {
    const clave = D.MY_SLOT + ':' + D.SEED;
    if (lugMemo && lugDe === clave) return lugMemo;
    const [hx, hy] = D.PLAYER_HOME, r = U.rng(D.SEED + 4441 + D.MY_SLOT * 17), casa = Oc.casa();
    const cs = [...Array(N * N).keys()].filter(c => c !== casa).sort((a, b) => dCasa(a) - dCasa(b));
    lugMemo = D.LUGARES_MAR.map((L, i) => {
      const c = cs[Math.floor((i * cs.length) / D.LUGARES_MAR.length)], x0 = (c % N) * LADO, y0 = Math.floor(c / N) * LADO;
      let x = 0, y = 0;
      for (let t = 0; t < 600; t++) {
        x = Math.round(x0 + 9 + r() * (LADO - 18)); y = Math.round(y0 + 9 + r() * (LADO - 18));
        const aire = t < 400 ? 8 : 4;
        if (W.terrain[W.idx(x, y)] === 4 && U.dist(x, y, hx, hy) > 24 && !W.islas.some(I => U.dist(I.x, I.y, x, y) < I.r * 1.4 + aire)) break;
      }
      return Object.assign({ x, y, c }, L);
    });
    lugDe = clave;
    return lugMemo;
  };
  const dCasa = c => { const [x, y] = Oc.centro(c); return U.dist(x, y, ...D.PLAYER_HOME); };
  Oc.lugar = id => Oc.lugares().find(l => l.id === id);
  Oc.islaK = k => (W.islas || []).find(I => I.k === k);
  Oc.hallado = id => !!(O().lug[id] && O().lug[id].f);
  const lug = id => (O().lug[id] = O().lug[id] || {});
  Oc.enSector = c => ({ lugares: Oc.lugares().filter(l => l.c === c), islas: (W.islas || []).filter((I, i) => i && Oc.sector(I.x, I.y) === c) });
  Oc.libre = id => !(lug(id).rest > Date.now());
  Oc.falta = id => Math.max(0, (lug(id).rest - Date.now()) / 1000) || 0;
  // por qué no se puede fundar en una isla lejana (archipielago.js)
  Oc.porQueNoIsla = function (k) {
    const def = D.ISLAS[k];
    if (!def || !D.ISLAS_LEJOS.includes(k) || !O()) return null;
    const I = Oc.islaK(k);
    if (I && !O().vistos[Oc.sector(I.x, I.y)]) return 'Todavía no sabes dónde queda: explora con la Carabela (Carta náutica).';
    if (def.guarida && !O().calavera) return 'Está en manos de piratas: véncelos primero (Armada → Atacar).';
    return null;
  };

  // ---------- La Carabela ----------
  Oc.carabelas = () => (O().carabela ? 1 : 0);
  const cartog = k => G().best('cartografo', k) || 0;
  const vela = () => 1 - Math.min(0.6, bono('oce_vela'));
  Oc.viaje = c => Math.round(D.cartaViaje(dCasa(c)) * vela() * (1 - cartog('velamen')));
  Oc.armar = function () {
    if (O().carabela || S().era < D.CARTA.era) return false;
    if (!G().pay(D.CARTA.carabela)) { toast('Te faltan materiales para la Carabela.', 'warn'); return false; }
    O().carabela = 1; suena('build');
    toast('La Carabela está lista. Elige un sector de la carta para explorar.', 'epic', ver('carta'));
    return true;
  };
  Oc.porQueNoZarpar = function (c) {
    if (S().era < D.CARTA.era) return 'Desde la Era ' + U.roman(D.CARTA.era) + '.';
    if (!O().carabela) return 'Arma primero la Carabela.';
    if (O().ex.length >= Oc.carabelas()) return 'La Carabela está navegando.';
    if (c === Oc.casa()) return 'Ese es el sector de tu isla.';
    return null;
  };
  Oc.zarpar = function (c) {
    const why = Oc.porQueNoZarpar(c);
    if (why) { toast(why, 'warn'); return false; }
    const t = Oc.viaje(c) * (D.tormenta() ? D.TORMENTA.viaje : 1), a = Date.now();
    O().ex.push({ c, sale: a, llega: a + t * 500, vuelve: a + t * 1000 });
    G().stat('carta_viajes', 1);
    toast('La Carabela zarpó hacia el sector ' + Oc.nombreSector(c) + '. Vuelve en ' + U.fmtTime(t) + '.', 'good');
    suena('gota');
    return true;
  };
  function llega(e) {
    const o = O(), nuevo = !o.vistos[e.c], [cx, cy] = Oc.centro(e.c), aq = Oc.enSector(e.c), nom = Oc.nombreSector(e.c);
    e.ok = true;
    const h = D.cartaHallazgo(E2()), k = (nuevo ? 1 : D.CARTA.patrulla) * (1 + cartog('hallazgo')) * (0.8 + Math.random() * 0.4), loot = {};
    for (const r in h) loot[r] = Math.round(h[r] * k);
    if (Math.random() < (nuevo ? 0.5 : 0.2)) loot.perla = 1 + Math.floor(E2() / 2);
    e.loot = loot;
    if (!nuevo) return;
    o.vistos[e.c] = 1;
    S().stats.carta_sectores = Object.keys(o.vistos).length - 1;
    G().revealAt(cx, cy, LADO * 0.72, (x, y) => Oc.sector(x, y) === e.c); // justo el cuadrado del sector
    const que = aq.islas.map(I => 'la ' + D.ISLAS[I.k].name);
    for (const l of aq.lugares) { lug(l.id).f = 1; que.push('«' + l.name + '»'); }
    G().stat('lugares_mar', aq.lugares.length);
    const p = aq.lugares[0];
    toast('Sector ' + nom + ' explorado' + (que.length ? ': ' + que.join(', ') + '.' : '. Solo agua y viento.'), p ? 'epic' : 'good', p ? { label: 'Ver', fn: () => { PK.UI.closeModal(); PK.Render.centerOn(p.x, p.y); } } : ver('carta'));
  }

  // ---------- Guaridas (se pelean como un jefe: expeditions.js, target.guarida) ----------
  Oc.guaridaNombre = id => D.GUARIDAS[id].name || Oc.lugar(id).name;
  Oc.guaridaHallada = function (id) {
    if (id !== 'calavera') return Oc.hallado(id);
    const I = Oc.islaK('calavera');
    return !!(I && O().vistos[Oc.sector(I.x, I.y)]);
  };
  Oc.lugarGuarida = id => (id === 'calavera' ? Oc.islaK('calavera') : Oc.lugar(id));
  Oc.guaridaPv = function (id) {
    const Q = D.GUARIDAS[id];
    if (!Q || !O()) return null;
    const m = D.guaridaMult(lug(id).n), loot = {};
    for (const r in Q.loot) loot[r] = r === 'coins' ? Q.loot[r] : Math.round(Q.loot[r] * (1 + (m - 1) * 0.6));
    return { name: Oc.guaridaNombre(id), enemy: Q.enemy, power: Math.round(Q.power * m), loot, travel: Math.round(Q.travel * PK.Exp.velViaje()) };
  };
  Oc.guaridaPorQueNo = function (id) {
    const Q = D.GUARIDAS[id];
    if (!Oc.guaridaHallada(id)) return 'Todavía no la encuentras: explora con la Carabela.';
    if (S().era < Q.era) return 'Requiere la Era ' + U.roman(Q.era) + '.';
    if (Q.unica && O().calavera) return 'Los piratas ya se fueron de ahí.';
    if (!Oc.libre(id)) return 'Los piratas vuelven en ' + U.fmtTime(Oc.falta(id)) + '.';
    if (S().exp.runs.some(r => r.guarida === id)) return 'Tu flota ya va hacia allá.';
    return null;
  };
  Oc.finGuarida = function (r, ahora) {
    if (!r.won) return;
    const Q = D.GUARIDAS[r.guarida], l = lug(r.guarida);
    l.n = (l.n || 0) + 1;
    l.rest = ahora + Q.descanso * 1000;
    G().stat('guaridas', 1);
    if (Q.unica && !O().calavera) {
      O().calavera = 1;
      S().stats.calavera_libre = 1;
      toast('¡La Isla Calavera es libre! Ya puedes fundar una colonia allí desde el Embarcadero.', 'epic', { label: 'Embarcadero', fn: () => PK.Arch.abrirEmbarcadero() });
    }
  };

  // ---------- Remolino, ballenas y tortuga ----------
  Oc.ofrenda = r => Math.round(D.REMOLINO.ofrendas[r] * (1 + 0.3 * (E2() - 2)));
  Oc.ofrecer = function (r) {
    const n = Oc.ofrenda(r), oro = n * (r === 'gold' ? 1 : D.COMERCIO_MAR[r]);
    if (!Oc.hallado('remolino') || !Oc.libre('remolino') || !G().pay({ [r]: n })) return null;
    lug('remolino').rest = Date.now() + D.REMOLINO.descanso * 1000;
    const t = Math.random(), op = ['perla', 'especias', 'obsidiana', 'ron'].filter(x => x !== r), x = U.pick(op);
    let out;
    if (t < 0.12) out = { txt: 'El remolino se tragó la ofrenda y se calmó. Hoy no devolvió nada.', loot: {} };
    else if (t < 0.24 && relFalta().length) { out = { txt: 'Del fondo subió algo muy viejo.', loot: {}, rel: darReliquia() }; }
    else { const m = t > 0.9 ? 3 : 1.1 + Math.random() * 0.7; out = { txt: t > 0.9 ? '¡El remolino rugió y devolvió el triple!' : 'El agua giró al revés y devolvió algo mejor.', loot: { [x]: Math.max(1, Math.round((oro * m) / D.COMERCIO_MAR[x])) } }; }
    G().give(out.loot);
    G().stat('ofrendas_mar', 1);
    suena(out.txt.includes('triple') || out.rel ? 'event' : 'gota');
    return out;
  };
  Oc.suerte = () => (O() && O().buff > G().ahora() ? (O().buff - G().ahora()) / 1000 : 0);
  function darSuerte() { O().buff = Date.now() + D.BALLENAS.dura * 1000; if (PK.Vida) PK.Vida.invalidar(); }
  Oc.verBallenas = function () {
    if (!Oc.hallado('ballenas') || !Oc.libre('ballenas')) return false;
    lug('ballenas').rest = Date.now() + D.BALLENAS.descanso * 1000;
    darSuerte();
    G().stat('ballenas_mar', 1);
    toast('Las ballenas saltaron junto al barco: ' + D.BALLENAS.txt + '.', 'epic');
    return true;
  };
  const hoy = () => Math.floor(Date.now() / 86400000);
  Oc.tratos = function () { // los tres de hoy; la era queda fija al verlos para que no cambien de precio a mitad del día
    const o = O();
    if (!o.trato || o.trato.dia !== hoy()) o.trato = { dia: hoy(), era: E2(), hechos: {} };
    return D.tortugaTratos(o.trato.dia, o.trato.era).map((t, i) => Object.assign({ i, hecho: !!o.trato.hechos[i] }, t));
  };
  Oc.trocar = function (i) {
    const t = Oc.tratos()[i];
    if (!Oc.hallado('tortuga') || !t || t.hecho || !G().pay(t.da)) return false;
    G().give(t.por); O().trato.hechos[i] = 1;
    G().stat('trueques_mar', 1); suena('coin');
    return true;
  };

  // ---------- Buceo ----------
  const relFalta = () => Object.keys(D.RELIQUIAS).filter(k => !O().rel[k]);
  function darReliquia() {
    const k = U.pick(relFalta());
    if (!k) return null;
    O().rel[k] = 1;
    S().stats.reliquias_mar = Object.keys(O().rel).length;
    if (PK.Vida) PK.Vida.invalidar();
    const s = D.RELIQUIAS[k].set, llena = Object.keys(D.RELIQUIAS).every(x => D.RELIQUIAS[x].set !== s || O().rel[x]);
    toast('Reliquia: ' + D.RELIQUIAS[k].name + ' (' + D.RELIQUIAS[k].txt + ').' + (llena ? ' ¡Completaste «' + D.RELIQUIA_SETS[s].name + '»: ' + D.RELIQUIA_SETS[s].txt + '!' : ''), 'epic', ver('reliquias'));
    return k;
  }
  Oc.aireMax = () => D.BUCEO.aire + Math.round(bono('oce_aire'));
  Oc.porQueNoBucear = function (id) {
    const l = Oc.lugar(id);
    if (O().buceo) return O().buceo.id === id ? null : 'Tu buzo está en otro pecio.';
    if (!Oc.hallado(id)) return 'Todavía no lo encuentras.';
    if (!Oc.libre(id)) return 'El agua está revuelta: vuelve en ' + U.fmtTime(Oc.falta(id)) + '.';
    if (l.baja && !D.mareaBaja()) return 'Solo se entra con la marea baja: en ' + U.fmtTime(D.mareaCambia()) + '.';
    return null;
  };
  Oc.bucear = function (id) {
    if (O().buceo || Oc.porQueNoBucear(id)) return false;
    O().buceo = { id, h: 0, n: 0, aire: Oc.aireMax(), botin: {}, k: 0, seed: Math.floor(Math.random() * 1e9), rel: 0, txt: 'El buzo se ajusta la escafandra y salta al agua.' };
    return true;
  };
  // El riesgo de la próxima acción (lo que muestra el botón es lo que se tira)
  Oc.riesgo = function (que) { const b = O().buceo; return U.clamp(que === 'bajar' ? D.BUCEO.bajar(b.h + 1) : D.BUCEO.registrar(b.h, b.n), 0, 0.85); };
  Oc.accion = function (que) {
    const b = O().buceo, l = b && Oc.lugar(b.id);
    if (!b || b.fin || b.aire <= 0 || (que === 'bajar' ? b.h >= l.fondo : b.h < 1)) return false;
    // el azar sale de una semilla guardada: recargar la página en medio no cambia la tirada
    const r = U.rng(b.seed + ++b.k * 7919), mal = r() < Oc.riesgo(que);
    b.aire--;
    if (mal) {
      for (const x in b.botin) b.botin[x] = Math.floor(b.botin[x] / 2);
      b.txt = D.BUCEO_SUSTOS[Math.floor(r() * D.BUCEO_SUSTOS.length)] + '. Sueltas la mitad de lo que llevabas y te suben de un tirón.';
      suena('derrota');
      terminar(true);
      return true;
    }
    if (que === 'bajar') { b.h++; b.n = 0; } else b.n++;
    const g = D.buceoBotin(b.h, E2(), r()), k = que === 'bajar' ? 1 : 0.7;
    for (const x in g) b.botin[x] = (b.botin[x] || 0) + Math.max(1, Math.round(g[x] * k));
    b.txt = (que === 'bajar' ? 'Nivel ' + b.h + ': ' : 'Entre las tablas: ') + lista(g) + '.';
    const fondo = b.h >= l.fondo && !lug(b.id).fondo;
    if (!b.rel && relFalta().length && (fondo || r() < D.BUCEO.reliquia(b.h))) { b.rel = 1; b.txt += ' Algo brilla más abajo de lo normal: una reliquia. Llévala arriba.'; }
    if (fondo) lug(b.id).fondo = 1;
    suena('coin');
    if (b.aire <= 0) { b.txt += ' Se acabó el aire: hora de subir.'; }
    return true;
  };
  function terminar(mal) {
    const b = O().buceo;
    b.fin = mal ? 'mal' : 'bien';
    lug(b.id).rest = Date.now() + D.BUCEO.descanso * 1000;
    if (b.h > 0) {
      lug(b.id).h = Math.max(lug(b.id).h || 0, b.h);
      S().stats.buceo_hondo = Math.max(S().stats.buceo_hondo || 0, b.h);
      if (!mal) G().stat('buceos', 1);
    }
    G().give(b.botin);
    if (mal) b.rel = 0; else if (b.rel) b.rel = darReliquia();
  }
  Oc.subir = function () {
    const b = O().buceo;
    if (!b || b.fin) return false;
    if (!b.h) { O().buceo = null; return true; } // no llegó a entrar: no gasta el descanso
    b.txt = 'Subiste con todo.';
    suena('event');
    terminar(false);
    return true;
  };
  Oc.cerrarBuceo = () => { if (O().buceo && O().buceo.fin) O().buceo = null; };

  // ---------- Colonias: pedidos y rango ----------
  const col = k => (O().col[k] = O().col[k] || { p: 0, prox: 0, salto: 0 });
  Oc.rango = k => D.rangoCol((O().col[k] || {}).p || 0);
  Oc.colonia = function (k) {
    const c = col(k), r = D.rangoCol(c.p);
    return { k, p: c.p, rango: r, meta: D.RANGO_META[r] || null, pide: D.pedidoCol(k, c.p, S().era, c.salto), pago: D.pedidoPago(c.p, S().era), espera: Math.max(0, (c.prox - Date.now()) / 1000) };
  };
  Oc.entregar = function (k) {
    const o = Oc.colonia(k), c = col(k);
    if (o.espera > 0 || !G().pay(o.pide)) return false;
    G().give(o.pago);
    c.p++; c.salto = 0; c.prox = Date.now() + D.PEDIDO_COL.cada * 1000;
    G().stat('pedidos_col', 1);
    const r = D.rangoCol(c.p);
    if (r > o.rango) {
      S().stats.rango_col = Math.max(S().stats.rango_col || 0, r);
      if (PK.Vida) PK.Vida.invalidar();
      toast('¡La colonia de la ' + D.ISLAS[k].name + ' ahora es ' + D.RANGOS_COL[r] + '! ' + D.ISLA_BONO[k].txt + ' por rango.', 'epic', ver('islas'));
      suena('level');
    } else { toast('Pedido entregado a la ' + D.ISLAS[k].name + '.', 'good'); suena('coin'); }
    return true;
  };
  Oc.cambiarPedido = function (k) {
    const c = col(k);
    if (Oc.colonia(k).espera > 0) return false;
    c.salto++; c.prox = Date.now() + D.PEDIDO_COL.cambiar * 1000;
    return true;
  };
  Oc.pedidosListos = () => (S().colonias || []).filter(c => c.ok && D.ISLA_BONO[c.k]).filter(c => { const o = Oc.colonia(c.k); return o.espera <= 0 && G().canAfford(o.pide); }).length;

  // ---------- Rutas mercantes ----------
  Oc.barcosMax = () => { const b = G().buildings.find(o => o.owner === 'p' && o.type === 'comercio' && o.done); return b ? Math.min(D.RUTAS.max, 1 + Math.floor(b.lvl / 4)) : 0; };
  Oc.comprarBarco = function () {
    if (O().barcos >= Oc.barcosMax()) return false;
    if (!G().pay(D.RUTAS.barco(O().barcos))) { toast('Te faltan materiales para el mercante.', 'warn'); return false; }
    O().barcos++; suena('build');
    toast('Nuevo mercante en tu puerto. Elige una ruta para él.', 'good');
    return true;
  };
  Oc.rutaCarga = () => Math.round(D.rutaCarga(E2()) * (1 + bono('oce_bodega')));
  Oc.rutaLleva = r => Math.min(D.rutaCabe(r, Oc.rutaCarga()), Math.floor(S().res[r] || 0));
  Oc.rutaTiempo = id => Math.round(D.PUERTOS[id].min * 60 * vela());
  Oc.rutaRiesgo = (id, esc) => D.PUERTOS[id].riesgo * (1 - (G().best('cofradia', 'corso') || 0)) * (esc ? 0.4 : 1);
  Oc.rutaPago = function (id, r, n) {
    return Math.round(n * D.COMERCIO_MAR[r] * D.rutaDemanda(id)[r] * (1 + 0.05 * D.rutaFama(O().fama[id] || 0)) * (1 + (G().best('cofradia', 'paga') || 0)));
  };
  Oc.despachar = function (id, r, esc) {
    const n = Oc.rutaLleva(r), P = D.PUERTOS[id];
    if (!P || !P.pide.includes(r) || O().rutas.length >= O().barcos || n < 10) return false;
    const costo = Object.assign({}, esc ? D.RUTAS.escolta : null);
    costo[r] = (costo[r] || 0) + n;
    if (!G().canAfford(costo)) { toast('Te falta pólvora para la escolta.', 'warn'); return false; }
    const pago = Oc.rutaPago(id, r, n), a = Date.now(), t = Oc.rutaTiempo(id) * (D.tormenta() ? D.TORMENTA.viaje : 1);
    G().pay(costo);
    O().rutas.push({ p: id, r, n, pago, sale: a, llega: a + t * 500, vuelve: a + t * 1000, riesgo: Oc.rutaRiesgo(id, esc) });
    toast('El mercante zarpó a ' + P.name + ' con ' + U.fmt(n) + ' de ' + D.RES[r].name.toLowerCase() + '. Vuelve en ' + U.fmtTime(t) + '.', 'good');
    suena('gota');
    return true;
  };
  function vuelveRuta(v) {
    const o = O(), P = D.PUERTOS[v.p], asalto = Math.random() < v.riesgo, oro = Math.round(v.pago * (asalto ? D.RUTAS.asalto : 1));
    const f0 = D.rutaFama(o.fama[v.p] || 0);
    G().give({ gold: oro });
    o.fama[v.p] = (o.fama[v.p] || 0) + 1;
    G().stat('rutas_mar', 1);
    toast((asalto ? 'Piratas asaltaron al mercante de ' + P.name + ': llegó con la mitad, ' : 'El mercante volvió de ' + P.name + ' con ') + U.fmt(oro) + ' de oro.', asalto ? 'warn' : 'good', ver('rutas'));
    if (D.rutaFama(o.fama[v.p]) > f0) { G().give(P.regalo); toast('Subió tu fama en ' + P.name + ': te regalan ' + lista(P.regalo) + ' y desde ahora pagan 5% más.', 'epic', ver('rutas')); }
  }

  // ---------- Almirantazgo y bonos ----------
  Oc.mejorar = function (id) {
    const l = O().mej[id] || 0;
    if (!D.ALMIRANTE[id] || l >= D.ALMIRANTE_MAX || !G().pay(D.almiranteCosto(id, l))) return false;
    O().mej[id] = l + 1;
    G().stat('mejoras_mar', 1);
    if (PK.Vida) PK.Vida.invalidar();
    suena('level');
    return true;
  };
  // Todo lo que suma por Vida.bono (vida.js, sumar)
  Oc.bonos = function (add) {
    const o = O();
    if (!o) return;
    const por = (ef, n) => { const e = {}; for (const k in ef) e[k] = ef[k] * n; add(e); };
    for (const k in o.rel) if (D.RELIQUIAS[k]) add(D.RELIQUIAS[k].ef);
    for (const s in D.RELIQUIA_SETS) if (Object.keys(D.RELIQUIAS).every(k => D.RELIQUIAS[k].set !== s || o.rel[k])) add(D.RELIQUIA_SETS[s].ef);
    for (const id in o.mej) if (D.ALMIRANTE[id]) por(D.ALMIRANTE[id].ef, o.mej[id]);
    for (const k in o.col) if (D.ISLA_BONO[k] && Oc.rango(k)) por(D.ISLA_BONO[k].ef, Oc.rango(k));
    if (Oc.suerte()) add(D.BALLENAS.ef);
  };
  let suerteVista = false; // la suerte vence sola: vida.js vuelve a sumar cuando cambia (también en el cálculo sin conexión)
  Oc.cambio = function () {
    if (!O()) return false;
    const s = Oc.suerte() > 0;
    if (s === suerteVista) return false;
    suerteVista = s;
    return true;
  };

  // ---------- Encuentros ----------
  Oc.encuentro = () => { const e = O().ev; return e && e.hasta > Date.now() ? Object.assign({ id: e.id, falta: (e.hasta - Date.now()) / 1000 }, D.ENCUENTROS[e.id]) : null; };
  function nuevoEncuentro() {
    const o = O(), ids = Object.keys(D.ENCUENTROS).filter(k => k !== o.evUlt), id = U.pick(ids);
    o.evUlt = id;
    o.ev = { id, hasta: Date.now() + D.ENCUENTRO.dura * 1000 };
    toast(D.ENCUENTROS[id].name + '. ' + D.ENCUENTROS[id].txt, 'epic', { label: 'Decidir', fn: () => Oc.abrirEncuentro() });
  }
  Oc.probarEncuentro = id => { O().ev = { id, hasta: Date.now() + D.ENCUENTRO.dura * 1000 }; };
  Oc.elegir = function (i) {
    const e = Oc.encuentro(), op = e && e.ops[i], era = E2();
    if (!op || (op.costo && !G().pay(op.costo(era)))) return null;
    const bien = !op.azar || Math.random() < op.azar, loot = bien && op.premio ? op.premio(era) : {};
    O().ev = null;
    G().give(loot);
    if (bien && op.buff) darSuerte();
    if (bien && op.colonos) { const tc = G().buildings.find(b => b.owner === 'p' && b.type === 'tc' && b.done); for (let k = 0; tc && k < op.colonos && G().pop() < G().popCap(); k++) G().spawnVillager(tc); }
    G().stat('encuentros_mar', 1);
    suena(bien ? 'coin' : 'derrota');
    return { txt: bien ? op.bien : op.mal, loot, bien, buff: bien && op.buff };
  };

  // ---------- Cada cuadro ----------
  let t1 = 0, chip = null;
  Oc.tick = function (dt) {
    const o = O(), a = Date.now();
    if (!o || (t1 -= dt) > 0) return;
    t1 = 1;
    for (const e of o.ex) if (!e.ok && a >= e.llega) llega(e);
    for (const e of o.ex.filter(x => a >= x.vuelve)) {
      o.ex.splice(o.ex.indexOf(e), 1);
      G().give(e.loot || {});
      toast('La Carabela volvió del sector ' + Oc.nombreSector(e.c) + ' con ' + lista(e.loot || {}) + '.', 'good', ver('carta'));
    }
    for (const v of o.rutas.filter(x => a >= x.vuelve)) { o.rutas.splice(o.rutas.indexOf(v), 1); vuelveRuta(v); }
    const prop = Object.values(D.ISLA_B).filter(t => G().countB(t) > 0).length;
    if (prop > (S().stats.islas_propios || 0)) S().stats.islas_propios = prop;
    if (S().era >= 2 && !Oc.encuentro() && !document.hidden) {
      o.ev = null;
      if ((o.evT -= 1) <= 0) { o.evT = U.rand(...D.ENCUENTRO.entre); nuevoEncuentro(); }
    }
    pintarChip();
  };
  // El encuentro pendiente, en la barra de arriba junto a la marea
  function pintarChip() {
    const e = Oc.encuentro();
    if (!e) { if (chip) { chip.remove(); chip = null; } return; }
    const bar = document.getElementById('topbar'), m = bar && bar.querySelector('.marea');
    if (!bar) return;
    if (!chip) { chip = U.el('button', { class: 'encuentro', onclick: () => Oc.abrirEncuentro() }, U.el('b', null, '✉'), U.el('small')); if (m) bar.insertBefore(chip, m); else bar.append(chip); }
    chip.title = e.name; chip.setAttribute('aria-label', 'Encuentro: ' + e.name);
    chip.lastChild.textContent = U.fmtTime(e.falta);
  }
  // ---------- En el mapa ----------
  // Los lugares hallados, la Carabela y los mercantes van a la lista de render.js (como el Galeón) y se tocan.
  Oc.enMapa = function () { // [{ id, x, y }] de lo que se ve: lugares hallados y las rocas de las dos islas lejanas
    const out = Oc.lugares().filter(l => Oc.hallado(l.id)).map(l => ({ id: l.id, x: l.x, y: l.y }));
    for (const k of D.ISLAS_LEJOS) { const p = roca(k); if (p) out.push({ id: k, x: p[0], y: p[1] }); }
    return out;
  };
  const rocas = {};
  function roca(k) { // junto a su isla, en el agua del lado que mira a la cámara
    const I = Oc.islaK(k);
    if (!I) return null;
    if (rocas[k] && rocas[k].I === I) return rocas[k].p;
    let p = null;
    for (let d = I.r; d < I.r * 2 + 8 && !p; d += 0.5) { const x = Math.round(I.x + d * 0.5), y = Math.round(I.y + d); if (W.inb(x + 3, y + 3) && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => W.terrain[W.idx(x + a, y + b)] === 4)) p = [x + 1, y + 1]; }
    rocas[k] = { I, p };
    return p;
  }
  Oc.items = function (R, seen) {
    if (!O()) return [];
    const out = [], a = Date.now(), fr = Math.floor(performance.now() / 260), baja = D.mareaBaja(), Sp = PK.Sprites;
    for (const l of Oc.enMapa()) {
      if (!seen(l.x, l.y)) continue;
      const spr = Sp.lugarMar(l.id, l.id === 'remolino' ? Math.floor(performance.now() / 130) : fr, baja), [px, py] = R.iso(l.x + 0.5, l.y + 0.5);
      out.push({ d: l.x + l.y + 1, k: 'lugarmar', o: { id: l.id }, spr, x: Math.round(px - spr.ax), y: Math.round(py - spr.ay) });
    }
    const [hx, hy] = PK.Mar ? [PK.Mar.lugar().x + 3, PK.Mar.lugar().y + 2] : D.PLAYER_HOME, col = Sp.ownerColor('p');
    const nave = (tipo, id, sale, llega, vuelve, tx, ty) => {
      const ida = a < llega, f = U.clamp(ida ? (a - sale) / (llega - sale) : 1 - (a - llega) / (vuelve - llega), 0, 1), x = hx + (tx - hx) * f, y = hy + (ty - hy) * f;
      if (!seen(x, y)) return;
      const der = (tx - ty) - (hx - hy) > 0 === ida, spr = Sp.barcoMar(tipo, col, !der), [px, py] = R.iso(x, y);
      out.push({ d: x + y + 1, k: 'navemar', o: { tab: id }, spr, x: Math.round(px - spr.ax), y: Math.round(py - spr.ay + Math.round(Math.sin(a / 640 + sale % 7) * 1.5)) });
    };
    for (const e of O().ex) nave('carabela', 'carta', e.sale, e.llega, e.vuelve, ...Oc.centro(e.c));
    // los puertos quedan más allá del mapa: cada mercante sale hacia su borde
    const ids = Object.keys(D.PUERTOS);
    for (const v of O().rutas) { const g = 0.6 + ids.indexOf(v.p) * 1.57; nave('mercante', 'rutas', v.sale, v.llega, v.vuelve, hx + Math.cos(g) * 70, hy + Math.sin(g) * 70); }
    return out;
  };
  Oc.minimapa = function (ctx, toMM) {
    if (!O()) return;
    for (const l of Oc.enMapa()) {
      if (!W.fog[W.idx(Math.floor(l.x), Math.floor(l.y))]) continue;
      const [x, y] = toMM(l.x, l.y), T = (Oc.lugar(l.id) || {}).tipo;
      ctx.fillStyle = '#1a1008'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
      ctx.fillStyle = T === 'guarida' || l.id === 'calavera' ? '#ff6a50' : T === 'pecio' ? '#f0c850' : '#8ae0f0'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    }
  };
  Oc.avisos = () => (O() ? (Oc.encuentro() ? 1 : 0) + Oc.pedidosListos() : 0);
})();
