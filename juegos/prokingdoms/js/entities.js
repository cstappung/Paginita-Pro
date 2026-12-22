// Aldeanos y edificios. Los aldeanos recolectan al estilo clásico: van al recurso, llenan su carga,
// la llevan al punto de acopio más cercano y vuelven. Por eso importa construir campamentos cerca.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D, W = PK.World;

  class Unit {
    constructor(o) {
      this.id = o.id; this.owner = o.owner;
      this.x = o.x; this.y = o.y;
      this.task = o.task || null; this.phase = o.phase || 'go';
      this.carry = o.carry || 0; this.carryRes = o.carryRes || null; this.carga = o.carga || null; this.carryZone = o.carryZone === undefined ? -1 : o.carryZone;
      this.hair = o.hair === undefined ? o.id % 4 : o.hair;
      this.skin = o.skin === undefined ? (o.id * 7) % 3 : o.skin;
      this.inside = !!o.inside;
      this.kind = o.kind || 'v';       // 'v' aldeano, 'scout' explorador, 'cart' carreta
      this.job = o.job || null;        // viaje de una carreta (lo arma su ruta en cada paso)
      this.ruta = o.ruta || null;      // pk-41: id de la ruta que sigue la carreta (st.logi.rutas)
      this.espera = o.espera || 0;     // segundos que lleva esperando carga en el origen
    this.ox = ((o.id * 37) % 9 - 4) * 0.05; this.oy = ((o.id * 53) % 9 - 4) * 0.05; // pequeño desvío para no apilarse
    this.back = false; this.scared = 0;
      this.dl = o.dl || 1;             // nivel del último punto de acopio donde descargó
      this.hold = !!o.hold;            // lo dejaste sin trabajo a propósito: el Capataz no lo toca
      this.path = []; this.acc = 0; this.anim = Math.random() * 10; this.flip = false;
      this.mode = 'idle'; this.fails = 0; this.wait = 0; this.fx = 0;
    }
    toJSON() {
      return { id: this.id, owner: this.owner, x: +this.x.toFixed(2), y: +this.y.toFixed(2), task: this.task, phase: this.phase, carry: this.carry, carryRes: this.carryRes, carga: this.carga || undefined, carryZone: this.carryZone, hair: this.hair, skin: this.skin, inside: this.inside, kind: this.kind, dl: this.dl, job: this.job, hold: this.hold || undefined, ruta: this.ruta || undefined, espera: this.espera || undefined };
    }
  }

  class Building {
    constructor(o) {
      this.id = o.id; this.type = o.type; this.owner = o.owner;
      this.def = D.BUILD[o.type];
      this.x = o.x; this.y = o.y; this.w = this.def.w; this.h = this.def.h;
      this.done = !!o.done; this.progress = o.progress || (o.done ? 1 : 0);
      this.workers = o.workers || []; this.queue = o.queue || []; this.qt = o.qt || 0;
      this.prodAcc = o.prodAcc || 0; this.rally = o.rally || null; this.farmer = null;
      this.status = ''; this.static = !!o.static;
      this.lvl = o.lvl || 1; this.upg = o.upg || null; // upg: { t, total } mientras lo mejora un Maestro de Obras
      this.inb = o.inb || {}; this.outb = o.outb || {}; // depósitos de entrada y salida de los talleres
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }
    toJSON() {
      return { id: this.id, type: this.type, owner: this.owner, x: this.x, y: this.y, done: this.done, progress: this.progress, workers: this.workers, queue: this.queue, qt: this.qt, prodAcc: this.prodAcc, rally: this.rally, lvl: this.lvl, upg: this.upg, inb: this.inb, outb: this.outb, sinReserva: this.sinReserva || undefined, rama: this.rama || undefined, asp: this.asp || undefined, esp: this.esp || undefined, extrae: this.extrae || undefined, mina: this.mina || undefined, inv: this.inv && Object.keys(this.inv).length ? this.inv : undefined };
    }
  }
  PK.Unit = Unit;
  PK.Building = Building;

  const G = () => PK.Game;
  const toast = (t, k) => PK.UI && PK.UI.toast(t, k);

  function nearRect(u, x0, y0, x1, y1, pad) {
    const dx = Math.max(x0 - u.x, 0, u.x - (x1 + 1)), dy = Math.max(y0 - u.y, 0, u.y - (y1 + 1));
    return dx <= (pad || 0.95) && dy <= (pad || 0.95);
  }

  // ¿Se puede caminar en línea recta de un punto a otro? Revisa la huella del aldeano (no solo el centro).
  function walkable(tx, ty) {
    if (W.passable(tx, ty)) return true;
    if (!W.inb(tx, ty)) return false;
    const bid = W.bAt[W.idx(tx, ty)], b = bid >= 0 && G().bById.get(bid);
    return !!(b && b.def.walkable);
  }
  const FOOT = [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]];
  function los(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) * 3);
    for (let i = 1; i <= n; i++) {
      const x = x0 + (dx * i) / n, y = y0 + (dy * i) / n;
      for (const f of FOOT) if (!walkable(Math.floor(x + f[0]), Math.floor(y + f[1]))) return false;
    }
    return true;
  }
  // ¿La línea recta hasta ese punto pasa solo por casillas que rinden igual que la de la carreta?
  function parejo(u, x1, y1) {
    const p = PK.Logi.PERFIL_DE[u.kind], f0 = PK.Logi.factor(p, W.idx(Math.floor(u.x), Math.floor(u.y)));
    const dx = x1 - u.x, dy = y1 - u.y, n = Math.ceil(Math.hypot(dx, dy) * 3);
    for (let i = 1; i <= n; i++) if (PK.Logi.factor(p, W.idx(Math.floor(u.x + (dx * i) / n), Math.floor(u.y + (dy * i) / n))) !== f0) return false;
    return true;
  }
  function inRect(u, b) { return u.x >= b.x && u.x <= b.x + b.w && u.y >= b.y && u.y <= b.y + b.h; }

  // Pide una ruta. Devuelve false si no hay manera de llegar.
  function pathTo(u, goal) {
    W.pasoDe = D.slotOfOwner(u.owner) + 1; // L4: por las puertas de su reino sí pasa
    const r = W.findPath(Math.floor(u.x), Math.floor(u.y), goal);
    W.pasoDe = 0;
    if (!r.ok) {
      u.fails++;
      if (u.fails > 3 || !r.path.length) return false;
    } else u.fails = 0;
    u.path = r.path;
    return true;
  }
  const rectGoal = (b, adj) => ({ x0: b.x, y0: b.y, x1: b.x + b.w - 1, y1: b.y + b.h - 1, adj });
  const nodeGoal = n => ({ x0: n.x, y0: n.y, x1: n.x, y1: n.y, adj: true });

  // Caminar: la ruta de A* va casilla por casilla, pero el aldeano se salta los puntos intermedios que
  // puede alcanzar en línea recta, así camina en diagonales suaves y no en escalones.
  function step(u, dt) {
    const g = G();
    // los caminos aceleran a todos; las carretas fuera del camino van lentas (la misma cuenta que usan sus rutas)
    const terrain = PK.Logi.factorUnidad(u);
    let move = g.speed(u.owner, u) * terrain * dt * (u.scared > 0 ? 1.4 : 1);
    const carro = !!PK.Logi.PERFIL_DE[u.kind];
    while (move > 0 && u.path.length) {
      if (u.pchk !== u.path.length) {
        // pk-41: una carreta solo acorta en línea recta por casillas que rinden lo mismo que la suya; si no, cortaba la
        // esquina de un camino en L por el pasto y la ruta más rápida no servía
        for (let k = 0; k < 14 && u.path.length > 1 && los(u.x, u.y, u.path[1][0] + 0.5, u.path[1][1] + 0.5) && (!carro || parejo(u, u.path[1][0] + 0.5, u.path[1][1] + 0.5)); k++) u.path.shift();
        u.pchk = u.path.length;
      }
      const [tx, ty] = u.path[0];
      if (!walkable(tx, ty)) { // el camino quedó bloqueado; la tarea pedirá otro
        // pk-78: una carreta pide su camino a una tabla guardada; si nadie le avisó que esa casilla se tapó (un árbol que
        // volvió a crecer, algo de otro reino), recalculaba el mismo camino bloqueado y quedaba parada para siempre
        if (carro && PK.Logi.tapar) PK.Logi.tapar(W.idx(tx, ty));
        u.path = []; return;
      }
      const cx = tx + 0.5 + (u.path.length === 1 ? u.ox || 0 : 0), cy = ty + 0.5 + (u.path.length === 1 ? u.oy || 0 : 0);
      const dx = cx - u.x, dy = cy - u.y, d = Math.hypot(dx, dy);
      face(u, cx, cy);
      if (d <= move) { u.x = cx; u.y = cy; u.path.shift(); move -= d; }
      else { u.x += (dx / d) * move; u.y += (dy / d) * move; move = 0; }
    }
    u.mode = 'walk';
    u.hugId = null;
    if (u.kind === 'carromato' && u.owner === 'p' && PK.Calzada && PK.Calzada.paso) PK.Calzada.paso(u); // pk-98: el peaje
    if (u.kind === 'scout' && u.owner === 'p') {
      const tx = Math.floor(u.x), ty = Math.floor(u.y);
      if (tx !== u.lx || ty !== u.ly) { u.lx = tx; u.ly = ty; g.revealScout(u.x, u.y); }
    }
  }

  // Hacia dónde mira en pantalla: izquierda/derecha y de frente/de espaldas.
  function face(u, x, y) {
    const sx = (x - y) - (u.x - u.y), sy = (x + y) - (u.x + u.y);
    if (Math.abs(sx) > 0.05) u.flip = sx < 0;
    if (Math.abs(sy) > 0.05) u.back = sy < 0;
  }

  // Al trabajar un recurso se arriman a un costado (en pantalla, a la izquierda o la derecha del objetivo, nunca justo
  // delante ni detrás) y a distancia de golpe, para que la herramienta llegue a tocarlo. Evita los puestos ya ocupados.
  const SIDES = [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7], [0.45, -0.45], [-0.45, 0.45]];
  function hug(u, cx, cy, dt, id, sc) {
    if (u.hugId === id && u.hugOk) return false;
    if (u.hugId !== id) { u.hugId = id; u.hugOk = false; u.hugT = 0; }
    u.hugT += dt;
    let best = null, bd = 1e9;
    for (const s of SIDES) {
      const x = cx + s[0] * (sc || 1), y = cy + s[1] * (sc || 1);
      if (!walkable(Math.floor(x), Math.floor(y))) continue;
      let d = Math.hypot(x - u.x, y - u.y);
      for (const o of G().units) if (o !== u && o.mode === 'work' && Math.abs(o.x - x) + Math.abs(o.y - y) < 0.45) d += 2;
      if (d < bd) { bd = d; best = [x, y]; }
    }
    const dist = best ? Math.hypot(best[0] - u.x, best[1] - u.y) : 0;
    if (!best || dist < 0.05 || dist > 1.8 || u.hugT > 2.5) { u.hugOk = true; return false; }
    const k = Math.min(1, (1.4 * dt) / dist);
    u.x += (best[0] - u.x) * k; u.y += (best[1] - u.y) * k;
    face(u, best[0], best[1]);
    u.mode = 'walk';
    return true;
  }
  // Para edificios y ruinas: se acerca al borde más cercano hasta quedar a un paso.
  function closeIn(u, x, y, dt, id) {
    if (u.hugId === id && u.hugOk) return false;
    if (u.hugId !== id) { u.hugId = id; u.hugOk = false; u.hugT = 0; }
    u.hugT += dt;
    const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy);
    if (d < 0.42 || u.hugT > 2 || !walkable(Math.floor(u.x + dx * 0.3), Math.floor(u.y + dy * 0.3))) { u.hugOk = true; return false; }
    const k = Math.min(1, (1.4 * dt) / d);
    u.x += dx * k; u.y += dy * k;
    face(u, x, y);
    u.mode = 'walk';
    return true;
  }
  const rectPoint = (u, x0, y0, x1, y1) => [Math.max(x0, Math.min(x1, u.x)), Math.max(y0, Math.min(y1, u.y))];
  // Punto de contacto: centro del objetivo (x, y), cuánto se mete hacia el aldeano (r, en píxeles), alto preferido
  // del golpe sobre los pies del aldeano (w) y la franja del objetivo que se puede golpear (h0..h1 sobre su base).
  const AIM = {
    tree: { r: 2, w: 11, h0: 2, h1: 13 }, berry: { r: 4, w: 2, h0: 1, h1: 8 }, deer: { r: 3, w: 4, h0: 1, h1: 5 },
    rock: { r: 4, w: 6, h0: 0, h1: 7 }, build: { r: 0, w: 9, h0: 1, h1: 18 }, ground: { r: 0, w: 1, h0: 0, h1: 1 },
  };
  const setAim = (u, x, y, a) => { u.aim = { x, y, r: a.r, w: a.w, h0: a.h0, h1: a.h1 }; };

  // Lleva la carga al punto de acopio más cercano. Devuelve true mientras sigue ocupado en eso.
  function goDeposit(u, dt) {
    const g = G();
    if (!u.carry) { u.phase = 'go'; return false; }
    // pk-42: el recolector descarga en el edificio para el que trabaja (si recibe lo que lleva)
    const base = u.owner === 'p' && u.task && u.task.t === 'gather' ? g.baseDe(u) : null;
    // pk-61: un campamento al que no llega ningún carromato no guarda: se lleva a pie a la bodega del pueblo
    const aislado = base && PK.Logi.campoAislado && PK.Logi.campoAislado(base);
    const b = base && !aislado && g.baseAcepta(base, u.carryRes) ? base : g.findDrop(u.owner, u.carryRes, u.x, u.y);
    if (!b) {
      u.mode = 'idle';
      u.wait -= dt;
      if (u.wait <= 0) { u.wait = 4; if (u.owner === 'p') toast('No hay punto de acopio para ' + D.RES[u.carryRes].name.toLowerCase() + '. Construye uno.', 'warn'); }
      return true;
    }
    if (nearRect(u, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1)) {
      if (u.owner === 'p' && u.carry && PK.Render.float) PK.Render.float(b.cx, b.cy, '+' + Math.floor(u.carry), u.carryRes);
      g.deposit(u, b);
      u.dl = b.type === 'tc' ? 1 : b.lvl;
      u.phase = 'go';
      return false;
    }
    if (!pathTo(u, rectGoal(b, true))) { u.mode = 'idle'; u.wait = 2; }
    return true;
  }

  function doGather(u, dt) {
    const g = G(), t = u.task, cap = g.carryCap(u.owner, u);
    if (u.phase === 'return') { goDeposit(u, dt); return; }
    // pk-42: los tuyos trabajan para un edificio (task.base) y solo dentro de su radio. Una partida de antes, o un
    // edificio que ya no está: se le busca otro que tenga ese recurso cerca y puesto libre.
    let base = null;
    if (u.owner === 'p') {
      base = g.baseDe(u);
      if (!base) {
        base = g.baseParaRecurso(u, t.res);
        if (!base) { if (u.carry) { u.phase = 'return'; return; } u.task = null; u.mode = 'idle'; return; }
        t.base = base.id; t.node = -1; g.baseSucia();
      }
      // cambiaste lo que saca el edificio: los que puso el Capataz se pasan a eso
      if (base.extrae && base.extrae !== t.res && !t.m && g.baseAcepta(base, base.extrae)) { if (u.carry) { u.phase = 'return'; return; } t.res = base.extrae; t.node = -1; }
    }
    let n = W.nodes[t.node];
    if (!n || n.dead) {
      // se agotó: busca otro del mismo tipo dentro del radio de su edificio (sin amontonarse); los reinos simulados,
      // cerca de donde están
      const nn = u.owner === 'p' ? g.nodoEnRadio(t.res, base, { u }) : W.nearestNode(t.res, u.x, u.y, 12, u.owner, { zone: t.zone });
      let otro = null;
      if (!nn && u.owner === 'p' && !base.extrae) { // pk-61: «lo que haga falta»: se agotó el oro, pasa a la piedra del radio
        for (const r of g.queSaca(base)) if (r !== t.res && g.baseAcepta(base, r) && (otro = g.nodoEnRadio(r, base, { u }))) { t.res = r; break; }
      }
      if (otro) { t.node = otro.id; n = otro; u.sinRadio = 0; g.baseSucia(); if (u.carry) { u.phase = 'return'; return; } }
      else if (nn) { t.node = nn.id; n = nn; u.sinRadio = 0; }
      else if (u.owner === 'p') {
        // nada en el radio: espera junto a su edificio a que rebrote (el Capataz puede llevarse a los suyos a otro lado)
        if (u.carry) { u.phase = 'return'; return; }
        t.node = -1; u.mode = 'idle'; u.aim = null; u.sinRadio = (u.sinRadio || 0) + 6; u.wait = 6;
        if (U.dist(u.x, u.y, base.cx, base.cy) > base.w / 2 + 3) pathTo(u, rectGoal(base, true));
        return;
      } else {
        if (u.carry) { u.phase = 'return'; return; }
        u.task = null; u.mode = 'idle';
        return;
      }
    }
    if (u.carry > 0 && u.carryRes !== t.res) { u.phase = 'return'; return; }
    if (u.carry >= cap) { u.phase = 'return'; return; }
    // bodega llena: espera sin gastar el árbol o la veta (antes juntaba, volvía y addRes tiraba la carga)
    // pk-43: si trabaja para un campamento, lo que mira es el campamento (lo vacía un carromato)
    if (u.owner === 'p' && g.llenoPara(base, t.res)) { if (u.carry) { u.phase = 'return'; return; } u.mode = 'idle'; u.aim = null; u.fullWait = true; if (!PK.Libro.esCampo(base)) g.noteFull(t.res); return; }
    u.fullWait = false;
    // Fase 9: el arrecife solo se trabaja con la marea baja; con la alta se espera al lado (u.mareaWait)
    const bajo = D.NODES[n.kind].marea && !g.mareaBaja();
    if (!bajo) u.mareaWait = false;
    if (!nearRect(u, n.x, n.y, n.x, n.y)) {
      if (!pathTo(u, nodeGoal(n))) {
        const nn = u.owner === 'p' ? g.nodoEnRadio(t.res, base, { exclude: n.id, u }) : W.nearestNode(t.res, u.x, u.y, 14, u.owner, { exclude: n.id, zone: t.zone });
        if (nn && nn.id !== n.id) { t.node = nn.id; u.fails = 0; } else if (u.owner === 'p') { t.node = -1; u.mode = 'idle'; u.wait = 6; } else { u.task = null; u.mode = 'idle'; }
      }
      return;
    }
    if (hug(u, n.x + 0.5, n.y + 0.5, dt, 'n' + n.id, n.kind === 'berry' ? 0.75 : 1)) return; // a los arbustos, más cerca
    face(u, n.x + 0.5, n.y + 0.5);
    if (bajo) { if (u.carry) { u.phase = 'return'; return; } u.mode = 'idle'; u.aim = null; u.mareaWait = true; return; }
    setAim(u, n.x + 0.5, n.y + 0.5, AIM[n.kind] || AIM.rock);
    u.mode = 'work';
    u.acc += g.gatherRate(u.owner, t.res, u, n.kind) * dt;
    // L4 (pk-45): cada jugador tiene sus zonas comunes; los reinos simulados se ven juntar ahí, pero no gastan lo tuyo
    const virtual = u.owner !== 'p' && W.isShared(n);
    let took = 0;
    // pk-83: con las herramientas del Hachero el árbol pierde 1 / (Golpe × Aguante) por cada unidad (G.talaDesgaste)
    const lena = u.owner === 'p' && D.NODES[n.kind].res === 'wood', dg = lena ? g.talaDesgaste() : 1;
    while (u.acc >= 1 && n.amount > 0 && u.carry < cap) {
      u.acc -= 1; u.carry += 1; u.carryRes = t.res; u.carryZone = n.zone; u.hunt = n.kind === 'deer';
      if (!virtual) { n.amount -= dg; took++; }
    }
    if (lena && took) g.talaCorta(took);
    if (n.amount <= 0 && !n.dead) { W.depleteNode(n); if (n.temp && u.owner === 'p' && PK.Life) PK.Life.tempDone(n); }
    if (u.carry >= cap) u.phase = 'return';
  }

  function doFarm(u, dt) {
    const g = G(), cap = g.carryCap(u.owner, u), b = g.bById.get(u.task.b);
    if (!b || !b.done) { u.task = null; return; }
    if (b.farmer !== null && b.farmer !== u.id && g.uById.get(b.farmer) && g.uById.get(b.farmer).task && g.uById.get(b.farmer).task.b === b.id) {
      u.task = null; u.mode = 'idle'; return;
    }
    b.farmer = u.id;
    if (u.phase === 'return') { goDeposit(u, dt); return; }
    const fr = g.granjaRes(b); // las Salinas (pk-28) dan salitre en vez de comida
    if (u.carry > 0 && u.carryRes !== fr) { u.phase = 'return'; return; }
    if (u.carry >= cap) { u.phase = 'return'; return; }
    if (u.owner === 'p' && g.isFull(fr)) { if (u.carry) { u.phase = 'return'; return; } u.mode = 'idle'; u.aim = null; u.fullWait = true; g.noteFull(fr); return; }
    u.fullWait = false;
    // pk-99: en un edificio cerrado (la Ronería, el Criadero…) se trabaja desde afuera, al lado: adentro no se puede pisar
    const cerrado = !b.def.walkable;
    if (cerrado ? !nearRect(u, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1) : !inRect(u, b)) {
      if (!pathTo(u, rectGoal(b, cerrado))) { u.task = null; u.mode = 'idle'; b.farmer = null; }
      return;
    }
    u.mode = 'work';
    u.aim = null; // la hoz va a ras del suelo, delante
    u.fx += dt;
    if (cerrado) face(u, b.cx, b.cy); else if (u.fx > 3) { // el granjero se mueve por los surcos
      u.fx = 0;
      const tx = b.x + Math.floor(Math.random() * b.w), ty = b.y + Math.floor(Math.random() * b.h);
      u.path = [[tx, ty]];
    }
    u.acc += g.farmRate(u.owner, b, u) * dt;
    while (u.acc >= 1 && u.carry < cap) { u.acc -= 1; u.carry++; u.carryRes = fr; u.carryZone = -1; }
    if (u.carry >= cap) u.phase = 'return';
  }

  // Partidas viejas: las obras ahora se levantan solas (game.js, updateBuildings). Quien estaba construyendo
  // queda libre y el Capataz le da trabajo.
  function doBuildOld(u) { u.task = null; u.mode = 'idle'; }
  function doWork(u, dt) {
    const g = G(), b = g.bById.get(u.task.b);
    if (!b || !b.done) { u.task = null; return; }
    if (u.carry && goDeposit(u, dt)) return; // primero deja lo que lleva
    if (!nearRect(u, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1)) {
      if (!pathTo(u, rectGoal(b, true))) { u.task = null; u.mode = 'idle'; }
      return;
    }
    if (b.workers.length >= g.slots(b)) {
      if (u.owner === 'p') toast(b.def.name + ' ya tiene todos sus puestos ocupados.', 'warn');
      u.task = null; u.mode = 'idle';
      return;
    }
    b.workers.push(u.id);
    u.inside = true;
    u.mode = 'idle';
  }

  // pk-84: mineros de la Mina Profunda. Caminan hasta el castillete y bajan (u.inside, como en un taller); ahí el piso lo
  // elige PK.Mina.ubicar. Lo que sacan lo calcula PK.Mina.paso: adentro no hacen nada por su cuenta.
  function doMina(u, dt) {
    const g = G(), b = g.bById.get(u.task.b);
    if (!b || !b.done || !b.def.mina) { u.task = null; return; }
    if (u.carry && goDeposit(u, dt)) return; // primero deja lo que lleva
    if (!nearRect(u, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1)) {
      if (!pathTo(u, rectGoal(b, true))) { u.task = null; u.mode = 'idle'; }
      return;
    }
    if (!PK.Mina.entrar(b, u)) { u.task = null; u.mode = 'idle'; }
  }

  // Exploradores: buscan el borde de la niebla más cercano dentro de su alcance y caminan hacia él.
  function doExplore(u) {
    const g = G();
    if (u.owner !== 'p') { u.task = null; return; }
    if (u.exT !== undefined && !W.fog[u.exT]) (u.skip = u.skip || new Set()).add(u.exT); // no pudo llegar
    const t = g.exploreTarget(u);
    if (!t) { u.exT = undefined; u.mode = 'idle'; u.wait = 6; g.verDesdeOrilla(); g.exploreDone(u); return; }
    u.exT = t[1] * W.W + t[0];
    // un borde lejano (alcances grandes, pk-37) necesita más búsqueda: con 7000 pasos se daba por inalcanzable
    const lejos = U.dist(u.x, u.y, t[0], t[1]) > 40;
    const r = W.findPath(Math.floor(u.x), Math.floor(u.y), { x0: t[0], y0: t[1], x1: t[0], y1: t[1], adj: !W.passable(t[0], t[1]) }, lejos ? 60000 : 7000);
    if (!r.path.length) { (u.skip = u.skip || new Set()).add(u.exT); u.exT = undefined; u.wait = 0.3; u.mode = 'idle'; return; }
    u.path = r.path;
  }

  // Excavar ruinas antiguas (puntos de interés de 2x2).
  function doDig(u, dt) {
    const g = G(), p = W.pois[u.task.poi], st = p && g.poiState(p);
    if (!p || !st || st.d) { u.task = null; u.mode = 'idle'; return; }
    if (!nearRect(u, p.x, p.y, p.x + p.w - 1, p.y + p.h - 1)) {
      if (!pathTo(u, { x0: p.x, y0: p.y, x1: p.x + p.w - 1, y1: p.y + p.h - 1, adj: true })) { u.task = null; u.mode = 'idle'; }
      return;
    }
    const [ax, ay] = rectPoint(u, p.x, p.y, p.x + p.w, p.y + p.h);
    if (closeIn(u, ax, ay, dt, 'p' + u.task.poi)) return;
    setAim(u, ax, ay, AIM.ground);
    face(u, p.x + p.w / 2, p.y + p.h / 2);
    u.mode = 'work';
    g.digProgress(p, dt);
  }

  function doDeposit(u, dt) {
    if (!u.carry) { u.task = u.task.next || null; return; }
    goDeposit(u, dt);
    if (!u.carry) u.task = u.task.next || null;
  }

  // Después de construir: los aldeanos se ponen a trabajar en lo lógico, como en los clásicos.
  function autoTask(u, b) {
    const g = G();
    const def = b.def;
    if (g.esGranja(b)) { if (b.farmer === null || b.farmer === u.id) { g.assign(u, { t: 'farm', b: b.id }); return; } }
    if (def.recipe && b.workers.length < g.slots(b)) { g.assign(u, { t: 'work', b: b.id }); return; }
    if (def.drop && b.type !== 'tc' && !def.mina) {
      let best = null, bd = 9;
      for (const res of def.drop) {
        const n = W.nearestNode(res, b.cx, b.cy, 9, u.owner);
        if (n) { const d = U.dist(b.cx, b.cy, n.x, n.y); if (d < bd) { bd = d; best = n; } }
      }
      if (best) { g.assign(u, { t: 'gather', node: best.id, res: W.nodeRes(best) }); return; }
      if (b.type === 'mill') {
        const f = g.buildings.find(o => o.owner === u.owner && o.type === 'farm' && o.done && o.farmer === null && U.dist(o.cx, o.cy, b.cx, b.cy) < 10);
        if (f) { g.assign(u, { t: 'farm', b: f.id }); return; }
      }
    }
    u.task = null; u.mode = 'idle';
  }

  // Aldeanos de otros jugadores: se deslizan hacia la última posición que informó el servidor.
  function remoteStep(u, dt) {
    const dx = u.tx - u.x, dy = u.ty - u.y, d = Math.hypot(dx, dy);
    if (d > 6) { u.x = u.tx; u.y = u.ty; u.mode = u.rmode; return; }
    if (d > 0.05) {
      const sp = Math.max(1.3, d / 3) * dt;
      if (d <= sp) { u.x = u.tx; u.y = u.ty; } else { u.x += (dx / d) * sp; u.y += (dy / d) * sp; }
      if (Math.abs(dx - dy) > 0.01) u.flip = dx - dy < 0;
      u.mode = 'walk';
    } else { u.mode = u.rmode; u.flip = u.rflip; }
  }

  // Choques suaves: los aldeanos se empujan entre sí. Quien trabaja pesa más, así los que caminan lo rodean.
  // Dos que caminan se cruzan sin empujarse (como en los clásicos): empujarse en los caminos angostos los
  // trababa y los sacaba de su ruta.
  const cells = new Map();
  const mass = u => (u.mode === 'work' ? 4 : u.mode === 'idle' ? 2 : 1);
  function separate(list, dt) {
    cells.clear();
    for (const u of list) {
      if (u.inside || u.remote || u.kind === 'barcaza') continue;
      const k = Math.floor(u.x) * 1024 + Math.floor(u.y);
      const c = cells.get(k);
      if (c) c.push(u); else cells.set(k, [u]);
    }
    const R = 0.44, k = Math.min(1, dt * 10);
    for (const u of list) {
      if (u.inside || u.remote) continue;
      const fx = Math.floor(u.x), fy = Math.floor(u.y);
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const c = cells.get((fx + ox) * 1024 + fy + oy);
        if (!c) continue;
        for (const o of c) {
          if (o.id <= u.id) continue;
          if (u.mode === 'walk' && o.mode === 'walk') continue;
          let dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy);
          const r = u.mode === 'work' && o.mode === 'work' ? R : R * 0.8;
          if (d >= r) continue;
          if (d < 1e-4) { const a = (u.id * 2.39 + o.id) % 6.283; dx = Math.cos(a); dy = Math.sin(a); d = 1; } else { dx /= d; dy /= d; }
          const push = (r - Math.min(d, r)) * k, mu = mass(u), mo = mass(o), t = mu + mo;
          nudge(u, -dx * push * (mo / t), -dy * push * (mo / t));
          nudge(o, dx * push * (mu / t), dy * push * (mu / t));
        }
      }
    }
  }
  function nudge(u, dx, dy) {
    if (walkable(Math.floor(u.x + dx + Math.sign(dx) * 0.2), Math.floor(u.y))) u.x += dx;
    if (walkable(Math.floor(u.x), Math.floor(u.y + dy + Math.sign(dy) * 0.2))) u.y += dy;
  }

  // ---------- Rescate de aldeanos atrapados ----------
  // Un aldeano puede quedar sobre una casilla que se bloqueó después (una muralla trazada encima, un árbol que
  // volvió a crecer, el recurso de un evento, un tocón que el servidor revivió) o encerrado en un hueco sin
  // salida (murallas sin puerta, edificios, árboles). Desde ahí A* no encuentra nada y se quedaba quieto para
  // siempre. Cada segundo se revisa: si está sobre algo bloqueado, sale a la casilla libre más cercana; si
  // lleva un rato sin moverse fuera de la región de su Centro Urbano, vuelve a ella. Fuera de esa región solo
  // se puede estar encerrado: todo lo que se conecta con el Centro Urbano es la misma región.
  const homeCache = new Map();
  function homeRegions(owner) {
    const t = G().time, c = homeCache.get(owner);
    // Centro Urbano encerrado por edificios (G.checkEncierro): el hogar pasa a ser la tierra de afuera, así el
    // rescate saca a los del patio en vez de devolverlos adentro
    if (owner === 'p' && G().encierro) return new Set([G().encierro.out]);
    if (c && t >= c.t && t - c.t < 1) return c.set;
    const set = new Set(), small = new Set();
    for (const b of G().buildings) {
      // pk-96: en el mar, la isla de cada colonia también es casa. Sin esto, un colono que esperaba quieto junto al
      // arrecife con la marea alta (o con su muelle lleno) se «rescataba» a los 6 s a la isla de casa, lejos de su muelle.
      if (b.owner !== owner || (b.type !== 'tc' && b.type !== 'colonia')) continue;
      for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) {
        if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) continue;
        const l = W.regionAt(x, y);
        if (l) (W.regionSize(l) >= 30 ? set : small).add(l);
      }
    }
    const out = set.size ? set : small;
    homeCache.set(owner, { t, set: out });
    return out;
  }
  // Casilla libre más cercana; con home, solo las de esas regiones (o con castigo si soft).
  function escapeTile(u, home, soft) {
    const cx = Math.floor(u.x), cy = Math.floor(u.y);
    let best = null, bd = 1e9;
    for (let r = 1; r <= 48; r++) {
      if (best && r > bd + 1) break;
      for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== r || !W.passable(x, y)) continue;
        const l = W.regionAt(x, y), inHome = !home.size || home.has(l);
        if (!inHome && !soft) continue;
        if (!inHome && W.regionSize(l) < 30) continue; // tampoco a otro hueco chico
        const d = Math.hypot(x + 0.5 - u.x, y + 0.5 - u.y) + (inHome ? 0 : 4);
        if (d < bd) { bd = d; best = [x, y]; }
      }
    }
    if (best) return best;
    const tc = G().buildings.find(b => b.owner === u.owner && b.type === 'tc');
    return tc ? W.freeAround(tc.x, tc.y, tc.x + tc.w - 1, tc.y + tc.h - 1, tc.x + tc.w, tc.y + tc.h) : null;
  }
  function rescue(u, home, soft) {
    const p = escapeTile(u, home, soft);
    if (!p) return;
    const far = Math.hypot(p[0] + 0.5 - u.x, p[1] + 0.5 - u.y) > 3;
    if (far && u.owner === 'p' && PK.Render.burst) PK.Render.burst(u.x, u.y, null, 8);
    u.x = p[0] + 0.5; u.y = p[1] + 0.5;
    if (far && u.owner === 'p' && PK.Render.burst) PK.Render.burst(u.x, u.y, null, 8);
    u.path = []; u.fails = 0; u.wait = 0; u.hugId = null; u.pchk = -1;
    u.stX = u.x; u.stY = u.y; u.stS = 0;
    if (u.task && u.task.t === 'move') u.task = null;
  }
  function unstick(u, dt) {
    u.stT = (u.stT || 0) + dt;
    if (u.stT < 1) return;
    const el = u.stT;
    u.stT = 0;
    if (!walkable(Math.floor(u.x), Math.floor(u.y))) { rescue(u, homeRegions(u.owner), true); return; }
    if (u.kind === 'cart' || u.kind === 'carromato') { if (u.owner === 'p' && PK.Logi.vigilar) PK.Logi.vigilar(u, el); return; } // las carretas tienen su propia lógica de caminos
    if (u.stX === undefined || Math.abs(u.x - u.stX) + Math.abs(u.y - u.stY) > 0.6 || u.mode === 'work') {
      u.stX = u.x; u.stY = u.y; u.stS = 0; return;
    }
    u.stS += el;
    if (u.stS < (u.fails > 3 ? 2 : 6)) return;
    u.stS = 0;
    const home = homeRegions(u.owner), l = W.regionAt(Math.floor(u.x), Math.floor(u.y));
    if (home.size && !home.has(l)) rescue(u, home, false);
  }

  function update(u, dt) {
    u.anim += dt;
    if (u.remote) { remoteStep(u, dt); return; }
    if (u.inside) return;
    if (u.kind === 'barcaza') { if (u.owner === 'p') PK.Logi.barca(u, dt); return; } // pk-46: va por el agua, sola
    unstick(u, dt);
    if (u.scared > 0) { // huye de los lobos hacia el Centro Urbano
      u.scared -= dt;
      if (u.scared <= 0) { u.scared = 0; u.path = []; u.fails = 0; return; } // pasó el susto: vuelve a lo suyo sin terminar la huida
      if (u.path.length) step(u, dt); else u.mode = 'idle';
      return;
    }
    if (u.path.length) { step(u, dt); return; }
    if (u.kind === 'cart' || u.kind === 'carromato') { if (u.owner === 'p') PK.Logi.cart(u, dt); else u.mode = 'idle'; return; }
    if (u.wait > 0 && u.mode === 'idle' && u.task) { u.wait -= dt; return; }
    if (!u.task) { u.mode = 'idle'; return; }
    switch (u.task.t) {
      case 'move': u.task = u.task.then ? { t: u.task.then } : null; u.mode = 'idle'; break;
      case 'gather': doGather(u, dt); break;
      case 'farm': doFarm(u, dt); break;
      case 'build': doBuildOld(u); break;
      case 'work': doWork(u, dt); break;
      case 'mina': doMina(u, dt); break;
      case 'deposit': doDeposit(u, dt); break;
      case 'explore': doExplore(u, dt); break;
      case 'dig': doDig(u, dt); break;
      default: u.task = null;
    }
  }

  PK.Units = { update, autoTask, pathTo, nearRect, rectGoal, separate, los, walkable, face };
})();
