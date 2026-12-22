// Los demás reinos, tal como los ve su dueño (pk-101, pedido del dueño: «que todos vean al resto como se ven a sí mismos»).
//
// Edificios, murallas, cintas y aspectos ya viajaban (net.js). Aquí va lo que faltaba, en tres paquetes de la foto del
// reino. Cada uno lleva su versión y viaja solo cuando cambia (el servidor lo limpia en cleanVista y lo reparte con vistaPara):
//   vi  el Árbol del Reino, las obras en curso, el equipo del Hachero, los aspectos de las tropas y la guarnición
//   cm  los caminos (casillas, U.empaca)
//   nd  los árboles y arbustos de sus tierras: cuáles faltan (talados o mudados), cuáles están agotados y los que
//       plantó o trajo de afuera. Todo es la diferencia con el mapa original (W.ORIG), que es igual para todos.
// Es solo dibujo: no toca W.nodes, W.road ni W.block (eso es de tu partida y se guarda). En las parcelas de un vecino
// que mandó su `nd`, render.js no dibuja tus árboles sino los suyos (V.nodosEn). De un vecino que todavía no lo manda
// (juego o servidor de antes) se ve lo de siempre.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World;
  const V = (PK.Vecinos = {});
  const G = () => PK.Game, S = () => PK.Game.state;
  const ND_MS = 45000; // los árboles cambian a cada rato cuando se tala: no más seguido que esto
  const MAX = { caminos: 6000, nodos: 6000, extra: 600, obras: 60, guardia: 120 };
  V.MAX = MAX;

  // ---------- Lo que mando ----------
  const ver = o => String(U.strHash(JSON.stringify(o)));
  const etapa = p => (p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2); // como drawBuilding
  function fotoVi() {
    const st = S(), g = G(), o = {};
    const arb = PK.Arbol && PK.Arbol.foto();
    if (arb) o.ar = arb;
    const ob = [];
    for (const b of g.buildings) if (b.owner === 'p' && !b.def.local && ob.length < MAX.obras) { if (!b.done) ob.push([b.x, b.y, etapa(b.progress)]); else if (b.upg) ob.push([b.x, b.y, 3]); }
    if (ob.length) o.ob = ob;
    const lk = g.talaLook && g.talaLook();
    if (lk && (lk.f || lk.g || lk.a)) o.tl = [lk.f, lk.g, lk.a];
    const tr = {};
    for (const t in D.ARMY) if (st.flags && st.flags['asp_' + t]) tr[t] = st.flags['asp_' + t];
    if (Object.keys(tr).length) o.tr = tr;
    const gu = PK.Troops && PK.Troops.fotoGuardia ? PK.Troops.fotoGuardia() : [];
    if (gu.length) o.gu = gu.slice(0, MAX.guardia);
    return o;
  }
  function fotoCaminos() {
    const out = [];
    for (let k = 0; k < W.road.length; k++) if (W.road[k] && out.length < MAX.caminos) out.push(k);
    return U.empaca(out);
  }
  // 1 agotado, 2 casi, 3 a medias (las rocas y los arbustos cambian de dibujo; los umbrales son los de nodeSprite)
  const estado = n => { if (n.dead) return 1; const r = n.max ? n.amount / n.max : 1; return n.kind === 'tree' ? 0 : r <= 0.15 ? 2 : r <= 0.5 ? 3 : 0; };
  function fotoNodos() {
    const g = [], d = [], a = [], N = W.ORIG.n.length, mv = (S().despeje && S().despeje.mover) || {};
    for (const n of W.nodes) {
      const o = n.id < N && !n.temp && !n.planta ? W.ORIG.n[n.id] : null;
      const suyo = o && W.QUEDAN[n.kind] && !W.isShared(n) && W.ownerAt(o[0], o[1]) === 'p', ahi = suyo && n.x === o[0] && n.y === o[1];
      if (suyo && (n.gone || !ahi)) g.push(n.id);
      else if (suyo) { const e = estado(n); if (e === 1 || e === 2) d.push(n.id); }
      // una mina o una veta del mapa que quedó en tu tierra está por mudarse (Despeje, cada 2 s): solo si la trajiste tú
      if (o && !W.QUEDAN[n.kind] && !mv[n.id]) continue;
      if (!n.gone && !ahi && !W.isShared(n) && a.length < MAX.extra && W.ownerAt(n.x, n.y) === 'p') a.push([n.kind, n.x, n.y, n.sp || '', n.v || 0, estado(n), n.planta ? 1 : 0]);
    }
    return { g: U.empaca(g.slice(0, MAX.nodos)), d: U.empaca(d.slice(0, MAX.nodos)), a };
  }
  let lvi = null, lcm = null, lnd = null, tnd = 0;
  // agrega a la foto lo que cambió desde la última vez
  V.foto = function (snap, force) {
    const vi = fotoVi(), vv = ver(vi);
    if (force || vv !== lvi) { snap.vi = Object.assign({ v: vv }, vi); lvi = vv; }
    const cm = fotoCaminos(), vc = ver(cm);
    if (force || vc !== lcm) { snap.cm = { v: vc, s: cm }; lcm = vc; }
    if (W.ORIG && (force || lnd === null || Date.now() - tnd > ND_MS)) {
      const nd = fotoNodos(), vn = ver(nd);
      tnd = Date.now();
      if (force || vn !== lnd) { snap.nd = Object.assign({ v: vn }, nd); lnd = vn; }
    }
  };
  V.olvida = () => { lvi = lcm = lnd = null; }; // el sync falló: se manda todo de nuevo

  // ---------- Lo que recibo ----------
  V.vv = {};      // lo que ya tengo de cada reino (viaja en el sync como `vv`)
  V.de = {};      // dueño ('b3') → { slot, vi, tala, nd, cm, visto, crecido }
  let cubre = null, nodosCh = new Map(), camino = null, tv = -1;
  let alguno = false;
  const reino = (owner, slot) => { alguno = true; return V.de[owner] || (V.de[owner] = { slot, visto: Date.now() }); };

  function ponerArbol(owner, r) {
    const g = G(), viejo = g.buildings.find(b => b.owner === owner && b.type === 'arbol'), a = r.vi && r.vi.ar;
    if (!a) { if (viejo) g.removeBuilding(viejo); return; }
    let b = viejo;
    if (b && (b.x !== a.x || b.y !== a.y || !!b.done !== !!a.l)) { g.removeBuilding(b); b = null; }
    if (!b) b = g.addRemoteBuilding('arbol', owner, a.x, a.y, !!a.l, 400000 + r.slot * 5000 + 4999, 1);
    if (b) b.arb = PK.Arbol.ajeno(a, PK.Sprites.colorBanderas(owner).slice());
  }
  function ponerObras(owner, r) {
    const m = {};
    for (const o of (r.vi && r.vi.ob) || []) m[o[0] + ',' + o[1]] = o[2];
    for (const b of G().buildings) if (b.owner === owner && b.remote && b.type !== 'arbol') {
      const e = m[b.x + ',' + b.y];
      b.obraAj = b.done && e === 3;
      if (!b.done) b.progress = e >= 0 && e < 3 ? (e + 0.5) / 3 : 0;
    }
  }
  // después de cada sync con los edificios de un vecino puestos (net.js); `nuevos`: llegaron sus edificios o su color
  V.recibir = function (pl, owner, nuevos) {
    const r = reino(owner, pl.slot), id = pl.id;
    if (pl.vi !== undefined) { V.vv[id] = pl.viv; r.vi = pl.vi || {}; r.tala = Array.isArray(r.vi.tl) ? { f: r.vi.tl[0], g: r.vi.tl[1], a: r.vi.tl[2], k: r.vi.tl.join('') } : null; }
    if (r.vi && (pl.vi !== undefined || nuevos)) { ponerArbol(owner, r); ponerObras(owner, r); }
    let rehacer = false;
    if (pl.cm !== undefined) { V.vv[id + ':c'] = pl.cmv; r.cm = U.desempaca(pl.cm, MAX.caminos); rehacer = true; }
    if (pl.nd !== undefined) { V.vv[id + ':n'] = pl.ndv; r.nd = pl.nd; r.crecido = false; rehacer = true; }
    // desconectado, sus árboles rebrotan igual: pasado el tiempo de rebrote desde su última foto, se ven crecidos
    if (pl.online) r.visto = Date.now(); else if (pl.hace !== undefined) r.visto = Date.now() - pl.hace * 1000;
    const crecido = !pl.online && Date.now() - r.visto > D.NODES.tree.regrow * 1000;
    if (r.nd && crecido !== !!r.crecido) { r.crecido = crecido; rehacer = true; }
    if (rehacer) tv = -1;
  };

  // Los árboles y arbustos de un conjunto de parcelas: los del mapa original menos los que faltan, más los suyos.
  V.nodosDe = function (parcelas, nd, crecido) {
    const g = new Set(U.desempaca(nd.g, MAX.nodos)), d = new Set(U.desempaca(nd.d, MAX.nodos)), out = [];
    const N = W.ORIG ? W.ORIG.n.length : 0;
    for (let id = 0; id < N; id++) {
      const n = W.nodes[id], [x, y] = W.ORIG.n[id];
      if (!W.QUEDAN[n.kind] || g.has(id) || !parcelas.has(W.parcel(x, y)) || W.isShared(n) || W.autopista[W.idx(x, y)]) continue;
      const mal = d.has(id) && !crecido;
      out.push({ id, kind: n.kind, x, y, v: n.v, sp: n.sp, zone: n.zone, max: n.max, amount: mal ? 0 : n.max, dead: mal, aj: true });
    }
    for (const q of Array.isArray(nd.a) ? nd.a : []) {
      const [kind, x, y, sp, v, e, pl] = q, def = Object.prototype.hasOwnProperty.call(D.NODES, kind) ? D.NODES[kind] : null;
      if (!def || def.mar || !W.inb(x, y) || !parcelas.has(W.parcel(x, y))) continue;
      const vivo = crecido || e !== 1;
      out.push({ id: -1, kind, x, y, v: v | 0, sp: kind === 'tree' ? (PK.Sprites.trees[sp] ? sp : 'oak') : undefined, zone: -1, max: 100, amount: !vivo ? 0 : crecido || !e ? 100 : e === 2 ? 10 : 40, dead: !vivo, planta: !!pl, aj: true });
    }
    return out;
  };
  // rehace las capas (cuando llega algo nuevo o cambia el territorio): qué parcelas tapa cada vecino, sus árboles por
  // trozo del mapa y sus caminos. Lo que quedó fuera de su tierra no se dibuja.
  function rehace() {
    tv = W.terrVer;
    cubre = new Uint8Array(W.terr.length); nodosCh = new Map(); camino = new Uint8Array(W.W * W.H);
    for (const owner in V.de) {
      const r = V.de[owner], suyas = new Set();
      for (let k = 0; k < W.terr.length; k++) if (W.terr[k] === r.slot + 1) suyas.add(k);
      if (r.nd && W.ORIG) {
        for (const k of suyas) cubre[k] = 1;
        for (const n of V.nodosDe(suyas, r.nd, r.crecido)) { const c = W.chunkOf(n.x, n.y); if (!nodosCh.has(c)) nodosCh.set(c, []); nodosCh.get(c).push(n); }
      }
      for (const k of r.cm || []) if (k < camino.length && suyas.has(W.parcel(k % W.W, Math.floor(k / W.W)))) camino[k] = r.slot + 1;
    }
  }
  const alDia = () => { if (tv !== W.terrVer) rehace(); };
  const hay = () => alguno && !(G().enMar && G().enMar());

  // ---------- Para render.js ----------
  // ¿Esta casilla es de un vecino que mandó sus árboles? Entonces los tuyos no se dibujan ahí. (Una zona común dentro de
  // una parcela no puede ser: las parcelas con zona común no se reclaman.)
  V.tapa = function (x, y) { if (!hay()) return false; alDia(); return cubre[W.parcel(x, y)] === 1; };
  const NADA = [];
  V.nodosEn = function (ci) { if (!hay()) return NADA; alDia(); return nodosCh.get(ci) || NADA; };
  V.caminos = function () { if (!hay()) return null; alDia(); return camino; };
  V.tala = owner => (V.de[owner] ? V.de[owner].tala || null : null);
  V.guardia = owner => (V.de[owner] && V.de[owner].vi && Array.isArray(V.de[owner].vi.gu) ? V.de[owner].vi.gu : NADA);
  V.colorTropa = function (owner, tipo) {
    const t = V.de[owner] && V.de[owner].vi && V.de[owner].vi.tr, id = t && t[tipo], a = id && D.aspecto ? D.aspecto(id) : null;
    return a && a.tipo === 'tropa' && a.o && a.o.t === tipo && a.o.col ? a.o.col : PK.Sprites.ownerColor(owner);
  };
})();
