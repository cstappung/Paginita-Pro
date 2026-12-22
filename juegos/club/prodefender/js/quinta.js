// =====================================================================
//  PRO DEFENDER — Quinta Era: «Los Mundos Vivos», las reglas
//
//  Suma al motor (engine.js) lo que solo pasa en los reinos con `era: 5`:
//  el mapa se mueve y se TOCA. El motor llama a estos métodos en sus
//  puntos de enganche, siempre detrás de `this.era5`, así que los reinos
//  1–20 no pasan por aquí. Sus datos: js/data/quinta.js; su dibujo:
//  js/quinta-arte.js.
//
//  Dos reglas que no se pueden romper (prueba.js rehace cada partida):
//   · el azar sale solo de this.rnd(), y nunca fuera de una ronda;
//   · entre rondas nada de `this.mu` cambia solo. Lo que dura de una ronda
//     a otra va en fotoQuinta()/cargaQuinta(); lo demás se borra en
//     terminaQuinta(), porque una recarga no lo encontraría.
// =====================================================================
(function () {
  const PD = (globalThis.PD = globalThis.PD || {});
  const TAU = Math.PI * 2, W = PD.W || 1000, H = PD.H || 640;
  const G = PD.Game.prototype;
  const posAt = PD.posAt, FAM = PD.FAMILIA;
  const tmp = { x: 0, y: 0, a: 0 };
  const PISOS = ['fisico', 'magia', 'elemental'];

  // Los números del mapa (los de los enemigos van en sus fichas).
  const Q = {
    tren: { vel: 95, vagones: 4, sep: 37, r: 19, golpe: 7, jefe: 0.012, grande: 3, empuja: 42, cada: 2.2, espera: 2, silbato: 20, silbatoT: 3, silbatoX: 2.5 },
    regalo: { max: 5, cada: 5, dur: 14, oro: 0.12, energia: 14, cacao: 8, cacaoX: 1.3, nieve: 2 },
    desvio: { cd: 14, golpe: 14, aturde: 0.8 },
    carrusel: { ritmo: 1.2, cd: 3, turbo: 2.5, turboX: 5, eje: 14 },
    estacion: { cada: 5, cd: 45 },
    bloque: { primero: 6, cada: 15, dur: 9, oro: 0.1, racha: 0.2, rachaMax: 5, estrella: 7, rayo: 14 }
  };
  PD.QUINTA = Q;
  Object.assign(PD.PODERES, PD.PODERES_QUINTA);
  // la estación de una ronda: cambia cada cinco
  PD.estacionDe = r => Math.floor((Math.max(1, r) - 1) / Q.estacion.cada) % 4;

  // ------------------------------- la vía -------------------------------
  function mideVia(pts) {
    const seg = [];
    let L = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.01) continue;
      seg.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], s: L, l, a: Math.atan2(b[1] - a[1], b[0] - a[0]) });
      L += l;
    }
    return { seg, len: L };
  }
  function enVia(via, s, out) {
    s = ((s % via.len) + via.len) % via.len;
    let g = via.seg[0];
    for (const q of via.seg) if (q.s <= s) g = q; else break;
    const t = (s - g.s) / g.l;
    out.x = g.ax + (g.bx - g.ax) * t; out.y = g.ay + (g.by - g.ay) * t; out.a = g.a;
    return out;
  }
  PD.enVia = enVia;

  // recorrido de un camino en el punto (x, y), si es una de sus esquinas
  function recorridoEn(path, x, y) {
    for (const s of path.segs) if (s.ax === x && s.ay === y) return s.start;
    return -1;
  }

  Object.assign(G, {
    // --------------------------- estado y fotos ---------------------------
    iniQuinta() {
      const L = this.L, mu = this.mu = {
        tipo: L.mundo, alcance: 1, cd: 0, pocos: 0, prisaT: 0, cacaoT: 0, estrellaT: 0,
        bolas: [], hilos: [], charcos: [], trineo: null, finales: [], olas: []
      };
      if (L.mundo === 'navidad') Object.assign(mu, { via: mideVia(L.riel), s: 0, espera: 0, silbatoT: 0, regaloT: 0, regalos: [] });
      else if (L.mundo === 'neon') {
        // dónde empieza y dónde termina cada tramo que se elige, por camino
        const D = L.desvios, fin = [L.paths[0][6], L.paths[0][11]];
        mu.via = [0, 0]; mu.cds = [0, 0];
        mu.tramos = this.paths.map(p => D.map((d, i) => [recorridoEn(p, d.x, d.y), recorridoEn(p, fin[i][0], fin[i][1])]));
      } else if (L.mundo === 'dulce') Object.assign(mu, { ang: L.carruseles.map(() => 0), dir: L.carruseles.map(() => 1), cds: L.carruseles.map(() => 0), turboT: L.carruseles.map(() => 0), recT: 0 });
      else if (L.mundo === 'estaciones') mu.est = 0;
      else if (L.mundo === 'cartucho') Object.assign(mu, { bloque: null, prox: Q.bloque.primero, racha: 0 });
    },
    fotoQuinta() {
      const mu = this.mu;
      if (mu.tipo === 'neon') return { via: mu.via.slice() };
      if (mu.tipo === 'dulce') return { ang: mu.ang.slice(), dir: mu.dir.slice() };
      if (mu.tipo === 'cartucho') return { racha: mu.racha };
      return {};
    },
    cargaQuinta(s) {
      const mu = this.mu;
      s = s || {};
      if (s.via) mu.via = s.via.slice();
      if (s.ang) { mu.ang = s.ang.slice(); mu.dir = s.dir.slice(); }
      if (s.racha) mu.racha = s.racha;
      if (mu.tipo === 'estaciones') this.ponEstacion(PD.estacionDe(this.round + 1));
    },
    ponEstacion(i) {
      this.mu.est = i;
      this.mu.alcance = i === 2 ? 0.92 : 1;   // la hojarasca del otoño
    },
    // la vida de esta ronda, con la que crece en la segunda mitad: a ella se atan los golpes del mapa
    vidaQ() {
      const cur = this.curRound() || 1;
      return PD.hpMult(this.L, cur) * PD.hpBoost(cur, false) * this.vidaTarde();
    },
    empiezaQuinta(r) {
      const mu = this.mu;
      if (mu.tipo === 'navidad') { mu.s = 0; mu.espera = Q.tren.espera; }
      else if (mu.tipo === 'estaciones') {
        const i = PD.estacionDe(r), nueva = i !== mu.est || r === 1;
        this.ponEstacion(i);
        if (nueva) this.emit({ type: 'estacion', id: i });
      } else if (mu.tipo === 'cartucho') mu.prox = Q.bloque.primero;
    },
    terminaQuinta() {
      const mu = this.mu;
      mu.cd = 0; mu.prisaT = 0; mu.cacaoT = 0; mu.estrellaT = 0;
      mu.bolas = []; mu.charcos = []; mu.trineo = null; mu.finales = []; mu.olas = [];
      for (const h of mu.hilos) for (const e of h.es) e.hilo = null;
      mu.hilos = [];
      if (mu.regalos) { for (const g of mu.regalos) this.abreRegalo(g); mu.regalos = []; mu.regaloT = 0; mu.cacaoT = 0; mu.silbatoT = 0; mu.s = 0; mu.espera = 0; }
      if (mu.cds) mu.cds = mu.cds.map(() => 0);
      if (mu.turboT) { mu.turboT = mu.turboT.map(() => 0); mu.recT = 0; this.giraTorres(); }
      if (mu.tipo === 'cartucho') { mu.bloque = null; mu.prox = Q.bloque.primero; }
      if (mu.tipo === 'estaciones') this.ponEstacion(PD.estacionDe(this.round + 1));
      for (const t of this.towers) { t.combo = 0; t.comboT = 0; t.carbonT = 0; t.pintadaT = 0; }
    },

    // ------------------------------ colocar ------------------------------
    cabeQuinta(x, y, sz) {
      const mu = this.mu, L = this.L;
      if (mu.tipo === 'navidad') { for (const g of mu.via.seg) if (PD.distSeg(x, y, g.ax, g.ay, g.bx, g.by) < 14 + sz) return false; }
      else if (mu.tipo === 'neon') { for (const d of L.desvios) if (Math.hypot(x - d.x, y - d.y) < 30 + sz) return false; }
      else if (mu.tipo === 'dulce') {
        // sobre un carrusel, entera; fuera, sin tocarlo (y nunca encima del eje)
        for (const c of L.carruseles) {
          const d = Math.hypot(x - c.x, y - c.y);
          if (d < Q.carrusel.eje + sz || (d > c.R - sz - 2 && d < c.R + sz + 2)) return false;
        }
      } else if (mu.tipo === 'cartucho') { for (const b of L.bloques) if (Math.hypot(x - b.x, y - b.y) < 22 + sz) return false; }
      return true;
    },
    ponQuinta(t) {
      if (this.mu.tipo !== 'dulce') return;
      this.L.carruseles.forEach((c, i) => {
        const d = Math.hypot(t.x - c.x, t.y - c.y);
        if (d < c.R) t.car = [i, d, Math.atan2(t.y - c.y, t.x - c.x) - this.mu.ang[i]];
      });
    },
    // las torres del carrusel a su sitio de ahora (y lo que recuerdan de su alrededor, al día)
    giraTorres() {
      let alguna = false;
      for (const t of this.towers) if (t.car) {
        t.spots = null; t.pspots = null;
        alguna = true;
      }
      if (alguna) this.recalcAll();
    },

    // --------------------------- tocar el mapa ----------------------------
    // Qué hay para tocar en (x, y): {tipo, i, listo} o null. `listo` falso: hay algo, pero descansa.
    tocable(x, y) {
      if (!this.era5 || this.over) return null;
      const mu = this.mu, L = this.L;
      if (mu.tipo === 'navidad') {
        if (!this.active) return null;
        let gi = -1, gd = 34;
        mu.regalos.forEach((g, i) => { const d = Math.hypot(g.x - x, g.y - y); if (d < gd) { gd = d; gi = i; } });
        if (gi >= 0) return { tipo: 'regalo', i: gi, listo: true };
        for (let i = 0; i <= Q.tren.vagones; i++) {
          enVia(mu.via, mu.s - i * Q.tren.sep, tmp);
          if (Math.hypot(tmp.x - x, tmp.y - y) < 32) return { tipo: 'tren', i, listo: mu.cd <= 0, espera: mu.cd };
        }
      } else if (mu.tipo === 'neon') {
        for (let i = 0; i < L.desvios.length; i++) if (Math.hypot(L.desvios[i].x - x, L.desvios[i].y - y) < 40) return { tipo: 'desvio', i, listo: mu.cds[i] <= 0, espera: mu.cds[i] };
      } else if (mu.tipo === 'dulce') {
        for (let i = 0; i < L.carruseles.length; i++) { const c = L.carruseles[i]; if (Math.hypot(c.x - x, c.y - y) < c.R) return { tipo: 'carrusel', i, listo: mu.cds[i] <= 0, espera: mu.cds[i] }; }
      } else if (mu.tipo === 'estaciones') {
        if (this.active && Math.hypot(L.arbol.x - x, L.arbol.y - y) < L.arbol.r + 6) return { tipo: 'arbol', i: 0, listo: mu.cd <= 0, espera: mu.cd };
      } else if (mu.tipo === 'cartucho') {
        const b = mu.bloque;
        if (b && Math.hypot(L.bloques[b.i].x - x, L.bloques[b.i].y - y) < 36) return { tipo: 'bloque', i: b.i, listo: true };
      }
      return null;
    },
    tocar(x, y) {
      const q = this.tocable(x, y);
      if (!q || !q.listo) return false;
      const mu = this.mu, L = this.L;
      if (q.tipo === 'regalo') this.abreRegalo(mu.regalos.splice(q.i, 1)[0]);
      else if (q.tipo === 'tren') { mu.silbatoT = Q.tren.silbatoT; mu.cd = Q.tren.silbato; mu.espera = 0; this.snd('silbato', x); }
      else if (q.tipo === 'desvio') this.cambiaDesvio(q.i);
      else if (q.tipo === 'carrusel') {
        mu.dir[q.i] *= -1;
        if (this.active) { mu.turboT[q.i] = Q.carrusel.turbo; mu.cds[q.i] = Q.carrusel.cd; }
        const c = L.carruseles[q.i];
        this.fx.push({ k: 'ring', x: c.x, y: c.y, t: 0, T: 0.5, r0: 20, r1: c.R, color: '#ffffff', w: 4 });
        this.snd('carrusel', c.x);
      } else if (q.tipo === 'arbol') { mu.cd = Q.estacion.cd; this.donArbol(); }
      else if (q.tipo === 'bloque') this.abreBloque();
      this.emit({ type: 'toque', que: q.tipo, i: q.i, x, y });
      return true;
    },
    abreRegalo(g) {
      const R = Q.regalo, r = this.curRound() || 1;
      const di = (text, color) => this.fx.push({ k: 'text', x: g.x, y: g.y - 16, t: 0, T: 1.5, text, color });
      if (g.tipo === 'oro') { const n = Math.round(PD.roundBonus(r) * R.oro); this.money += n; di('🎁 +' + n, '#ffd84d'); }
      else if (g.tipo === 'energia') { this.energia = Math.min(PD.ENERGIA_MAX, this.energia + R.energia); di('🎁 ⚡', '#8affc0'); }
      else if (g.tipo === 'cacao') { this.mu.cacaoT = R.cacao; di('☕ ¡A TODA MÁQUINA!', '#ffb070'); }
      else {
        for (const e of this.enemies) if (!e.dead && !e.burrowed) { this.applyFreeze(e, R.nieve); this.damage(e, 3 * this.vidaQ(), 'ice', null, {}); }
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(210,240,255,' });
        di('❄ ¡NEVADA!', '#bfefff');
      }
      this.fx.push({ k: 'pop', x: g.x, y: g.y, t: 0, T: 0.5, r: 16, color: '#ff5a5a' });
      this.snd('regalo', g.x);
    },
    sueltaRegalo(x, y) {
      const mu = this.mu;
      if (mu.regalos.length >= Q.regalo.max || mu.regaloT > 0) return;
      mu.regaloT = Q.regalo.cada;   // nunca una lluvia: tocarlos es un premio, no un trabajo
      const T = ['oro', 'oro', 'energia', 'cacao', 'nieve'], a = this.rnd() * TAU;
      mu.regalos.push({
        x: Math.max(26, Math.min(W - 26, x + Math.cos(a) * 34)), y: Math.max(26, Math.min(H - 26, y + Math.sin(a) * 34)),
        tipo: T[Math.floor(this.rnd() * T.length)], t: Q.regalo.dur
      });
      this.snd('pop', x);
    },
    cambiaDesvio(i) {
      const mu = this.mu, D = this.L.desvios[i], vieja = mu.via[i];
      mu.via[i] = 1 - vieja;
      this.fx.push({ k: 'ring', x: D.x, y: D.y, t: 0, T: 0.5, r0: 10, r1: 48, color: '#3affff', w: 5 });
      this.snd('desvio', D.x);
      if (!this.active) return;
      mu.cds[i] = Q.desvio.cd;
      // la calle que se cierra descarga sobre los que van por ella
      const k = this.vidaQ(), pts = [];
      for (const e of this.enemies) {
        if (e.dead || e.burrowed || ((e.path & D.bit) ? 1 : 0) !== vieja) continue;
        const T = mu.tramos[e.path][i];
        if (e.dist < T[0] || e.dist > T[1]) continue;
        pts.push(e);
      }
      for (const e of pts) {
        this.damage(e, Q.desvio.golpe * k, 'elec', null, { bossMult: 2 });
        if (!e.dead) this.applyStun(e, Q.desvio.aturde);
        this.fx.push({ k: 'bolt', pts: [[e.x - 14, e.y - 26], [e.x + 6, e.y - 10], [e.x, e.y]], t: 0, T: 0.35, color: '#3affff', w: 3 });
      }
      const p = this.paths[vieja ? D.bit : 0], T = mu.tramos[vieja ? D.bit : 0][i], linea = [];
      for (let d = T[0]; d <= T[1]; d += 26) { posAt(p, d, tmp); linea.push([tmp.x, tmp.y]); }
      this.fx.push({ k: 'bolt', pts: linea, t: 0, T: 0.45, color: '#3affff', w: 5 });
      if (pts.length) this.snd('zapBig', D.x);
    },
    // el don del Gran Árbol, según la estación
    donArbol() {
      const mu = this.mu, A = this.L.arbol, k = this.vidaQ(), E = PD.ESTACIONES[mu.est];
      const todos = this.enemies.filter(e => !e.dead && !e.burrowed);
      if (mu.est === 0) {
        const n = Math.min(3, this.L.lives - this.lives);
        if (n > 0) this.lives += n;
        for (const e of todos) this.applyPoison(e, 3 * k, 4, null);
        this.fx.push({ k: 'text', x: A.x, y: A.y - 60, t: 0, T: 1.6, text: n > 0 ? '🌸 +' + n + ' ❤' : '🌸 ¡POLEN!', color: E.color });
      } else if (mu.est === 1) {
        for (const e of todos) this.applyBurn(e, 5 * k, 4, null);
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(255,210,120,' });
      } else if (mu.est === 2) {
        const n = Math.round(PD.roundBonus(this.curRound() || 1) * 0.3);
        this.money += n;
        this.fx.push({ k: 'text', x: A.x, y: A.y - 60, t: 0, T: 1.6, text: '🍂 COSECHA +' + n, color: E.color });
        for (const e of todos) this.retrocede(e, 40 * (e.d.boss ? 0.3 : 1), null);
      } else {
        for (const e of todos) { this.damage(e, 4 * k, 'ice', null, {}); if (!e.dead) this.applyFreeze(e, 2.5); }
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(210,240,255,' });
      }
      this.fx.push({ k: 'ring', x: A.x, y: A.y, t: 0, T: 1, r0: 40, r1: 460, color: E.color, w: 8 });
      this.snd('ab_selva', A.x);
    },
    abreBloque() {
      const mu = this.mu, b = mu.bloque, B = this.L.bloques[b.i], X = 1 + Math.min(Q.bloque.rachaMax, mu.racha) * Q.bloque.racha;
      const di = (text, color) => this.fx.push({ k: 'text', x: B.x, y: B.y - 26, t: 0, T: 1.5, text, color });
      mu.racha++; mu.bloque = null;
      mu.prox = Q.bloque.cada * (0.8 + this.rnd() * 0.4);
      const n = Math.round(PD.roundBonus(this.curRound() || 1) * Q.bloque.oro * X);
      if (b.tipo === 'estrella') { mu.estrellaT = Q.bloque.estrella * X; di('★ ¡ESTRELLA!', '#ffe95a'); }
      else if (b.tipo === 'corazon' && this.lives < this.L.lives) { const v = Math.min(this.L.lives - this.lives, Math.round(2 * X)); this.lives += v; di('+' + v + ' ❤', '#ff7a8a'); }
      else if (b.tipo === 'rayo') {
        const k = this.vidaQ();
        for (const e of this.enemies) if (!e.dead && !e.burrowed) {
          this.fx.push({ k: 'bolt', pts: [[e.x + 12, e.y - 60], [e.x - 6, e.y - 26], [e.x, e.y]], t: 0, T: 0.3, color: '#ffe95a', w: 3 });
          this.damage(e, Q.bloque.rayo * X * k, 'elec', null, {});
        }
        di('⚡', '#ffe95a');
      } else { this.money += n; di('+' + n, '#ffd84d'); }
      if (mu.racha > 1) this.fx.push({ k: 'text', x: B.x, y: B.y + 30, t: 0, T: 1.3, text: 'RACHA x' + mu.racha, color: '#ffffff' });
      this.snd('bloque', B.x);
    },

    // -------------------------- el mapa, cada paso --------------------------
    tickQuinta(dt) {
      const mu = this.mu, ev = this.evento && this.evento.id;
      if (mu.cd > 0) mu.cd -= dt;
      if (mu.cds) for (let i = 0; i < mu.cds.length; i++) if (mu.cds[i] > 0) mu.cds[i] -= dt;
      if (mu.prisaT > 0) mu.prisaT -= dt;
      if (mu.cacaoT > 0) mu.cacaoT -= dt;
      if (mu.estrellaT > 0) mu.estrellaT -= dt;
      if (mu.regaloT > 0) mu.regaloT -= dt;
      if (mu.tipo === 'navidad') this.tickTren(dt, ev === 'villancico');
      else if (mu.tipo === 'dulce') {
        for (let i = 0; i < mu.ang.length; i++) {
          if (mu.turboT[i] > 0) mu.turboT[i] -= dt;
          mu.ang[i] = (mu.ang[i] + this.L.carruseles[i].vel * mu.dir[i] * (mu.turboT[i] > 0 ? Q.carrusel.turboX : 1) * dt) % TAU;
        }
        for (const t of this.towers) if (t.car) {
          const c = this.L.carruseles[t.car[0]], a = t.car[2] + mu.ang[t.car[0]];
          t.x = c.x + Math.cos(a) * t.car[1]; t.y = c.y + Math.sin(a) * t.car[1];
        }
        if ((mu.recT -= dt) <= 0) { mu.recT = 0.5; this.giraTorres(); }
      } else if (mu.tipo === 'cartucho') {
        if (mu.bloque) {
          if ((mu.bloque.t -= dt) <= 0) { mu.bloque = null; mu.racha = 0; mu.prox = Q.bloque.cada * (0.8 + this.rnd() * 0.4); }
        } else if ((mu.prox -= dt) <= 0) {
          const T = ['moneda', 'moneda', 'estrella', 'corazon', 'rayo'];
          mu.bloque = { i: Math.floor(this.rnd() * this.L.bloques.length), tipo: T[Math.floor(this.rnd() * T.length)], t: Q.bloque.dur };
          this.snd('bloqueListo', this.L.bloques[mu.bloque.i].x);
        }
      }
      if (ev === 'medianoche' && (this.evento.a -= dt) <= 0) {
        this.evento.a = 2;
        const vivos = this.enemies.filter(e => !e.dead && !e.burrowed);
        if (vivos.length) { const e = vivos[Math.floor(this.rnd() * vivos.length)]; this.fuego(e.x, e.y, 60, 12 * this.vidaQ()); }
      } else if (ev === 'solsticio' && (this.evento.b -= dt) <= 0) {
        this.evento.b = 12;
        this.ponEstacion((mu.est + 1) % 4);
        this.emit({ type: 'estacion', id: mu.est });
      }
      this.tickBolas(dt);
      if (mu.hilos.length) this.tickHilos(dt);
      if (mu.charcos.length) {
        for (const c of mu.charcos) {
          c.t -= dt;
          for (const e of this.enemies) if (!e.dead && !e.d.boss && e.hp < e.maxHp && Math.hypot(e.x - c.x, e.y - c.y) < c.r + e.d.r * 0.5) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * c.cura * dt);
        }
        mu.charcos = mu.charcos.filter(c => c.t > 0);
      }
      this.tickPoderes(dt);
      let pocos = 0;
      for (const e of this.enemies) if (!e.dead && e.d.pocos) pocos++;
      mu.pocos = pocos;
    },
    fuego(x, y, r, dmg) {
      const C = ['#ff5ad8', '#3affff', '#ffd84d', '#8aff5a', '#ff7a4a'];
      this.explode(x, y, r, dmg, 'explosive', null, { ap: 1, bossMult: 2 }, { hitsFlying: true });
      this.fx.push({ k: 'fuego', x, y, t: 0, T: 0.8, r, color: C[Math.floor(this.rnd() * C.length)] });
      this.snd('fuegos', x);
    },
    tickTren(dt, villancico) {
      const mu = this.mu, T = Q.tren;
      if (mu.silbatoT > 0) mu.silbatoT -= dt;
      if (mu.espera > 0) mu.espera -= dt;
      else {
        const v = T.vel * (mu.silbatoT > 0 ? T.silbatoX : 1) * (villancico ? 2 : 1), antes = mu.s;
        mu.s += v * dt;
        if (villancico && antes < mu.via.len / 2 && mu.s >= mu.via.len / 2) { enVia(mu.via, mu.s - (T.vagones + 1) * T.sep, tmp); this.sueltaRegalo(tmp.x, tmp.y); }
        if (mu.s >= mu.via.len) {
          mu.s -= mu.via.len;
          enVia(mu.via, mu.s - (T.vagones + 1) * T.sep, tmp);
          this.sueltaRegalo(tmp.x, tmp.y);
        }
        const k = this.vidaQ() * (mu.silbatoT > 0 ? T.silbatoX : 1);
        for (let i = 0; i <= T.vagones; i++) {
          enVia(mu.via, mu.s - i * T.sep, tmp);
          const tx = tmp.x, ty = tmp.y;
          for (const e of this.enemies) {
            if (e.dead || e.burrowed || e.d.flying || e.trenT > this.rt) continue;
            const dx = e.x - tx, dy = e.y - ty, rr = T.r + e.d.r * 0.7;
            if (dx * dx + dy * dy > rr * rr) continue;
            e.trenT = this.rt + T.cada;
            const golpe = e.d.boss ? e.maxHp * T.jefe * (mu.silbatoT > 0 ? T.silbatoX : 1) : T.golpe * (e.d.big ? T.grande : 1) * k;
            this.damage(e, golpe, 'explosive', null, { ap: 1 });
            if (!e.dead) { this.retrocede(e, T.empuja * (e.d.boss ? 0.2 : 1), null); if (e.engaged) this.release(e); }
            this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.35, color: '#ffffff', r: e.d.r });
            this.snd('golemHit', e.x);
          }
        }
      }
      for (const g of mu.regalos) g.t -= dt;
      if (mu.regalos.length && mu.regalos[0].t <= 0) mu.regalos = mu.regalos.filter(g => g.t > 0);
    },

    // ------------------------------ poderes -------------------------------
    poderQuinta(id, x, y, P, k0, lista) {
      const mu = this.mu, k = this.vidaQ();
      if (id === 'trineo') mu.trineo = { y, x: -90, r: P.r, k, hit: [] };
      else if (id === 'granFinal') mu.finales.push({ x, y, r: P.r, k, t: 3, n: 0 });
      else if (id === 'chocolate') {
        let mejor = null, bd = Infinity;
        this.paths.forEach((p, pi) => { for (let d = 0; d < p.len; d += 8) { posAt(p, d, tmp); const q = Math.hypot(tmp.x - x, tmp.y - y); if (q < bd) { bd = q; mejor = { pi, d }; } } });
        mu.olas.push({ pi: mejor.pi, d: mejor.d, left: 620, r: P.r, k, hit: [], x, y, a: 0 });
      } else if (id === 'cuatroVientos') {
        if (mu.est === 0) this.zonas.push({ x, y, r: P.r, t: 7, T: 7, dps: 20 * k, dtype: 'poison', slow: 0.4, air: true, look: 'flor', hit: [] });
        else if (mu.est === 1) this.zonas.push({ x, y, r: P.r, t: 6, T: 6, dps: 24 * k, dtype: 'fire', fireFloor: 0.5, air: true, look: 'hoguera', hit: [] });
        else for (const e of lista) {
          this.damage(e, 80 * k, mu.est === 2 ? 'phys' : 'ice', null, { ap: 1, bossMult: 2 });
          if (e.dead) continue;
          if (mu.est === 2) { this.retrocede(e, 170 * (e.d.boss ? 0.3 : 1), null); if (e.engaged) this.release(e); }
          else this.applyFreeze(e, 3);
        }
        this.fx.push({ k: 'viento', x, y, t: 0, T: 1, r: P.r, color: PD.ESTACIONES[mu.est].color });
      } else if (id === 'bomba') {
        for (const e of this.enemies.slice()) if (!e.dead) {
          e.shield = 0; e.shieldT = 0; e.guard = 0;
          this.damage(e, 55 * k, 'arcane', null, { bossMult: 2 });
        }
        this.fx.push({ k: 'boom', x, y, t: 0, T: 0.7, r: 420, color: '#ffffff' });
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.7, color: 'rgba(255,255,255,' });
      }
    },
    tickPoderes(dt) {
      const mu = this.mu;
      if (mu.trineo) {
        const T = mu.trineo, x0 = T.x;
        T.x += 780 * dt;
        for (const e of this.enemies) if (!e.dead && !e.burrowed && Math.abs(e.y - T.y) < T.r + e.d.r * 0.5 && e.x <= T.x && T.hit.indexOf(e.id) < 0) {
          T.hit.push(e.id);
          this.damage(e, 85 * T.k, 'explosive', null, { ap: 1, bossMult: 3 });
          if (!e.dead) this.applyStun(e, 0.8);
        }
        if (Math.floor(x0 / 55) !== Math.floor(T.x / 55) && T.x > 0 && T.x < W) {
          this.fx.push({ k: 'boom', x: T.x - 20, y: T.y + (this.rnd() - 0.5) * T.r * 1.2, t: 0, T: 0.5, r: 46, color: this.rnd() < 0.5 ? '#ff5a5a' : '#5aff8a' });
          this.snd('boomSmall', T.x);
        }
        if (T.x > W + 120) mu.trineo = null;
      }
      for (const f of mu.finales) {
        f.t -= dt;
        if ((f.n -= dt) <= 0) {
          f.n = 0.25;
          for (const e of this.enemies) if (!e.dead && !e.burrowed && Math.hypot(e.x - f.x, e.y - f.y) < f.r + e.d.r * 0.5) this.damage(e, 11 * f.k, 'explosive', null, { ap: 1, bossMult: 2 });
          const a = this.rnd() * TAU, d = Math.sqrt(this.rnd()) * f.r;
          this.fuego(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 40, 0.5 * f.k);
        }
      }
      if (mu.finales.length) mu.finales = mu.finales.filter(f => f.t > 0);
      for (const o of mu.olas) {
        const step = 300 * dt;
        o.d -= step; o.left -= step;
        posAt(this.paths[o.pi], Math.max(0, o.d), tmp); o.x = tmp.x; o.y = tmp.y; o.a = tmp.a;
        for (const e of this.enemies) if (!e.dead && !e.burrowed && !e.d.flying && o.hit.indexOf(e.id) < 0 && Math.hypot(e.x - o.x, e.y - o.y) < o.r + e.d.r * 0.5) {
          o.hit.push(e.id);
          this.damage(e, 75 * o.k, 'steam', null, { bossMult: 2 });
          if (e.dead) continue;
          this.retrocede(e, 150 * (e.d.boss ? 0.3 : 1), null);
          this.applySlow(e, 0.5, 4);
          if (e.engaged) this.release(e);
        }
      }
      if (mu.olas.length) mu.olas = mu.olas.filter(o => o.left > 0 && o.d > 0);
    },

    // ------------------------------- torres -------------------------------
    // multiplicador del ritmo de ataque de una torre en este paso
    ritmoQuinta(t, dt) {
      const mu = this.mu, ev = this.evento && this.evento.id;
      let m = 1;
      if (t.pintadaT > 0) t.pintadaT -= dt;
      if (t.carbonT > 0) { t.carbonT -= dt; m *= 0.5; }
      if (t.car) m *= Q.carrusel.ritmo;
      if (mu.cacaoT > 0) m *= Q.regalo.cacaoX;
      if (mu.estrellaT > 0) m *= 1.3;
      if (ev === 'azucar') m *= 1.25; else if (ev === 'turbo') m *= 1.3;
      return m;
    },
    torreQuinta(t, s, dt) {
      switch (t.def.kind) {
        case 'nieve': this.tNieve(t, s, dt); break;
        case 'fuegos': this.tFuegos(t, s, dt); break;
        case 'chicle': this.tChicle(t, s, dt); break;
        case 'estacion': this.tEstacion(t, s, dt); break;
        case 'arcade': this.tArcade(t, s, dt); break;
      }
    },
    // Cañón de Nieve: bolas que ruedan camino arriba y crecen
    tNieve(t, s, dt) {
      if (t.sawQ > 0) { t.sawQT -= dt; if (t.sawQT <= 0) { this.lanzaBola(t, s); t.sawQ--; t.sawQT = 0.3; } }
      t.cdT -= dt;
      if (t.cdT > 0) return;
      let hay = false;
      this.inRange(t, s.range + 120, e => { if (!e.d.flying) hay = true; });
      if (!hay) { t.cdT = 0; return; }
      this.lanzaBola(t, s);
      t.sawQ = s.balls - 1; t.sawQT = 0.3;
      t.cdT = s.cd;
    },
    lanzaBola(t, s) {
      const spots = this.pathSpots(t);
      if (!spots.length) return;
      let b = spots[0];
      for (const sp of spots) if (sp.prog > b.prog) b = sp;
      t.ang = Math.atan2(b.y - t.y, b.x - t.x);
      this.mu.bolas.push({ src: t, pi: b.pi, d: b.d, left: s.ballDist, rec: 0, x: b.x, y: b.y, r: 9, rot: 0, v: s.ballV, peso: 14 + s.crece * 6 * s.balls, hit: [], est: 0 });
      t.flash = 0.12;
      this.snd('mortar', t.x);
    },
    tickBolas(dt) {
      const mu = this.mu;
      if (!mu.bolas.length) return;
      const out = [];
      for (const b of mu.bolas) {
        const s = b.src.s, step = b.v * dt;
        b.d -= step; b.left -= step; b.rec += step; b.rot += step / b.r;
        const c = b.rec / 170 * s.crece;
        b.r = 9 + Math.min(17, b.rec / 24 * s.crece);
        posAt(this.paths[b.pi], Math.max(0, b.d), tmp); b.x = tmp.x; b.y = tmp.y;
        this.grid.query(b.x, b.y, b.r + 46, e => {
          if (b.peso <= 0) return true;
          if (e.dead || e.burrowed || e.d.flying || b.hit.indexOf(e.id) >= 0 || Math.hypot(e.x - b.x, e.y - b.y) > b.r + e.d.r) return;
          b.hit.push(e.id); b.peso -= e.d.boss ? 7 : e.d.big ? 3 : 1;
          this.damage(e, s.dmg * (1 + c), 'ice', b.src, { ap: s.armorPierce, bossMult: s.bossMult });
          if (e.dead) return;
          this.applySlow(e, s.slow, s.slowDur);
          if (s.empuja) { this.retrocede(e, s.empuja * (e.d.boss ? 0.25 : 1), b.src); if (e.engaged) this.release(e); }
        });
        if (s.estela && b.rec - b.est > 46) { b.est = b.rec; this.puddles.push({ x: b.x, y: b.y, r: 28, dps: s.estela, t: 1.8, T: 1.8, src: b.src, dtype: 'ice', slow: 0.3, look: 'hielo' }); }
        if (b.d <= 0 || b.left <= 0 || b.peso <= 0) {
          this.fx.push({ k: 'splash', x: b.x, y: b.y, t: 0, T: 0.4, r: b.r * 1.8, color: '#eaf8ff' });
          if (s.fin) {
            this.explode(b.x, b.y, s.finR, s.fin, 'ice', b.src, { ap: 1, bossMult: s.bossMult }, { hitsFlying: true, slow: s.slow, slowDur: s.slowDur, freeze: s.finHielo });
            this.fx.push({ k: 'ring', x: b.x, y: b.y, t: 0, T: 0.4, r0: 8, r1: s.finR, color: '#bfefff', w: 4 });
            this.snd('freezeBurst', b.x);
          }
          continue;
        }
        out.push(b);
      }
      mu.bolas = out;
    },
    // Lanzafuegos: cohetes que estallan y sueltan chispas buscadoras
    tFuegos(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const n = s.cohetes || 1, T = 0.55;
      const tx = e.x + e.vx * T, ty = e.y + e.vy * T;
      t.ang = Math.atan2(ty - t.y, tx - t.x);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + t.shots, d = i ? 34 : 0;
        this.shells.push({ cohete: 'cohete', x0: t.x, y0: t.y - 8, x1: tx + Math.cos(a) * d, y1: ty + Math.sin(a) * d, t: 0, T: T + i * 0.09, src: t, col: (t.shots + i) % 5 });
      }
      t.shots++; t.flash = 0.12;
      this.snd('cohete', t.x);
      t.cdT = s.cd;
    },
    caeCohete(sh) {
      if (sh.cohete === 'carbon' || sh.cohete === 'pixel') {
        const t = sh.torre;
        this.fx.push({ k: 'puff', x: sh.x1, y: sh.y1, t: 0, T: 0.5, r: 24, color: sh.cohete === 'carbon' ? '#2a2622' : '#ff5ad8' });
        if (this.towers.indexOf(t) < 0) return;
        if (sh.cohete === 'pixel') this.disableTower(t, sh.dur);
        else if (!this.protegida(t)) t.carbonT = Math.max(t.carbonT || 0, sh.dur);
        this.snd('boomSmall', sh.x1);
        return;
      }
      const t = sh.src, s = t.s, x = sh.x1, y = sh.y1;
      if (this.towers.indexOf(t) < 0) return;
      this.explode(x, y, s.radius, s.dmg, 'explosive', t, { ap: s.armorPierce, bossMult: s.bossMult }, { hitsFlying: true, stun: s.stun });
      const C = ['#ff5ad8', '#3affff', '#ffd84d', '#8aff5a', '#ff7a4a'];
      this.fx.push({ k: 'fuego', x, y, t: 0, T: 0.7, r: s.radius, color: C[sh.col] });
      const cerca = [];
      this.grid.query(x, y, 170, e => { if (!e.dead && Math.hypot(e.x - x, e.y - y) < 170 && cerca.length < 24) cerca.push(e); });
      const o = { ap: s.armorPierce, bossMult: s.bossMult, q5: !!s.quema };
      for (let i = 0; i < s.chispas; i++) this.fireProjectile(t, x, y, i * TAU / s.chispas + sh.col, { speed: 330, dmg: s.chispaDmg, dtype: 'explosive', life: 0.75, kind: 'chispa' + sh.col, r: 4, opt: o, homing: true, target: cerca.length ? cerca[i % cerca.length] : null });
      this.snd('fuegos', x);
    },
    // Lanzachicle: une a varios con un hilo; lo que recibe uno lo recibe en parte el resto
    tChicle(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const vale = o => !o.dead && !o.burrowed && !o.hilo && (s.enlaza >= 12 || (!o.d.big && !o.d.boss));
      const cand = [];
      this.grid.query(e.x, e.y, 130, o => { if (vale(o)) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < 130) cand.push([d, o]); } });
      cand.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id);
      const es = cand.slice(0, s.enlaza).map(c => c[1]);
      t.ang = Math.atan2(e.y - t.y, e.x - t.x); t.flash = 0.12; t.cdT = s.cd;
      this.fx.push({ k: 'bolt', pts: [[t.x, t.y - 8], [(t.x + e.x) / 2, (t.y + e.y) / 2 + 12], [e.x, e.y]], t: 0, T: 0.25, color: '#ff8ac8', w: 5 });
      this.snd('chicle', t.x);
      if (es.length > 1) {
        const h = { src: t, es, t: s.hiloDur, reparte: s.reparte };
        for (const o of es) { o.hilo = h; this.applySlow(o, s.slow, s.hiloDur); }
        this.mu.hilos.push(h);
      }
      const o = { ap: s.armorPierce, bossMult: s.bossMult, hilo: true };
      if (!es.includes(e)) this.damage(e, s.dmg, 'phys', t, o);
      for (const q of es) if (!q.dead) this.damage(q, s.dmg, 'phys', t, o);
    },
    tickHilos(dt) {
      const mu = this.mu;
      for (const h of mu.hilos) {
        h.t -= dt;
        for (const e of h.es) if (e.dead) e.hilo = null;
        h.es = h.es.filter(e => !e.dead);
        if (h.t > 0 && h.es.length > 1) continue;
        h.t = 0;
        const es = h.es, s = h.src.s;
        h.es = [];
        for (const e of es) e.hilo = null;
        if (s.pop && this.towers.indexOf(h.src) >= 0) for (const e of es) if (!e.dead) {
          this.fx.push({ k: 'splash', x: e.x, y: e.y, t: 0, T: 0.4, r: 40, color: '#ff8ac8' });
          this.explode(e.x, e.y, 40, s.pop, 'phys', h.src, { ap: 1, hilo: true }, { hitsFlying: true, stun: s.popStun });
        }
      }
      mu.hilos = mu.hilos.filter(h => h.t > 0);
    },
    // Guardián de las Estaciones: dispara lo de la estación
    tEstacion(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const i = this.mu.est || 0, a = this.aim(t, e, s.projSpeed);
      t.ang = a;
      for (let q = 0; q < s.count; q++) this.fireProjectile(t, t.x, t.y, a + (q - (s.count - 1) / 2) * 0.13, {
        speed: s.projSpeed, dmg: s.dmg, pierce: i === 2 ? 3 : 1, dtype: ['poison', 'fire', 'phys', 'ice'][i], life: (s.range + 60) / s.projSpeed, kind: 'estacion' + i, r: 5,
        opt: { ap: s.armorPierce, bossMult: s.bossMult, q5: true }
      });
      t.flash = 0.08;
      this.snd(i === 1 ? 'flame' : i === 3 ? 'shard' : 'thorn', t.x);
      t.cdT = s.cd;
    },
    // Máquina Arcade: el combo sube con cada acierto
    tArcade(t, s, dt) {
      if (t.combo > 0 && (t.comboT -= dt) <= 0) { t.combo = 0; this.snd('comboRoto', t.x); }
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const a = this.aim(t, e, s.projSpeed), dmg = s.dmg * (1 + s.comboPaso * (t.combo || 0));
      t.ang = a;
      for (let q = 0; q < s.count; q++) this.fireProjectile(t, t.x, t.y, a + (q - (s.count - 1) / 2) * 0.14, {
        speed: s.projSpeed, dmg, pierce: s.pierce, dtype: 'elec', life: (s.range + 60) / s.projSpeed, kind: 'pixel', r: 5,
        opt: { ap: s.armorPierce, bossMult: s.bossMult, q5: true }
      });
      t.flash = 0.08;
      this.snd('arcade', t.x);
      t.cdT = s.cd;
    },
    // lo que hace un proyectil de estas torres al dar
    impactoQuinta(p, e) {
      const t = p.src, s = t.s, kind = t.def.kind;
      if (kind === 'arcade') { t.combo = Math.min(s.comboMax, (t.combo || 0) + 1); t.comboT = 2.5; return; }
      if (e.dead) return;
      if (kind === 'fuegos') { this.applyBurn(e, s.quema, 3, t); return; }
      if (kind !== 'estacion') return;
      const i = this.mu.est || 0, f = s.efecto;
      if (i === 0 || s.todas) this.applyPoison(e, s.dmg * 0.4 * f, 3, t);
      if (i === 1 || s.todas) this.applyBurn(e, s.dmg * 0.4 * f, 3, t);
      if (i === 2 || s.todas) { if (this.rnd() < 0.3) this.retrocede(e, 7 * f * (e.d.boss ? 0.25 : 1), t); }
      if (i === 3 || s.todas) this.applySlow(e, Math.min(0.6, 0.2 + 0.1 * f), 1.6);
    },

    // ------------------------------ enemigos ------------------------------
    naceQuinta(e, d) {
      e.arm5 = 0; e.hilo = null; e.trenT = 0; e.dq = -1;
      if (d.guardia) e.guard = d.guardia;
      if (d.carbon) e.carbonT = d.carbon.every * 0.6;
      if (d.racha) { e.racha = 0; e.aPrev = null; }
      if (d.pinta) e.pintaT = d.pinta.every * (0.4 + this.rnd() * 0.4);
      if (d.sonido) e.sonidoT = d.sonido.every * (0.4 + this.rnd() * 0.4);
      if (d.cuenta) { e.cuentaCd = d.cuenta.every * 0.5; e.cuentaT = 0; }
      if (d.funde) e.fus = 1;
      if (d.giro) e.giroA = this.rnd() * TAU;
      if (d.pisos) e.piso = 0;
      if (d.bola) { e.bolaT = 0; e.bolaCd = 0; }
      if (d.crece) e.crecido = 1;
      if (d.ciclo4) { e.forma4 = this.mu.est || 0; e.formaT = d.ciclo4.every; e.quemaT = 2; }
      if (d.glitch) e.glT = d.glitch.every * (0.5 + this.rnd() * 0.5);
      if (d.come) e.comidos = 0;
      if (d.fases) { e.fase = 0; e.pixT = 4; e.salT = 2; }
      if (this.mu.tipo === 'neon') this.rutaNeon(e);
    },
    // Ciudad Neón: los que aún no llegan a un cruce siguen la flecha de ahora
    rutaNeon(e) {
      const mu = this.mu;
      let p = e.path;
      for (let i = 0; i < 2; i++) {
        const bit = this.L.desvios[i].bit, J = mu.tramos[p][i][0];
        if (e.dist <= J) p = mu.via[i] ? p | bit : p & ~bit;
      }
      e.path = p;
    },
    // factor de daño antes del blindaje; 0 = no le hace nada
    golpeQuinta(e, dtype, src, o) {
      const d = e.d, dot = o && o.dot;
      let m = 1;
      if (e.guard > 0 && !dot) {
        e.guard--;
        this.fx.push({ k: 'puff', x: e.x + Math.cos(e.a) * d.r, y: e.y + Math.sin(e.a) * d.r, t: 0, T: 0.2, color: '#ffd84d', r: 7 });
        this.snd('shield', e.x);
        return 0;
      }
      if (d.giro && !dot && src && src.x !== undefined && Math.cos(Math.atan2(src.y - e.y, src.x - e.x) - e.giroA) > d.giro.arco) m *= d.giro.f;
      if (d.pisos && FAM[dtype] === PISOS[e.piso]) m *= d.pisos.res;
      if (this.mu.tipo === 'estaciones') m *= PD.ESTACIONES[this.mu.est].fam[dtype] || 1;
      return m;
    },
    trasGolpeQuinta(e, dealt, dtype, src, o) {
      if (!(dealt > 0)) return;
      const d = e.d, dot = o && o.dot;
      if (d.bola && !dot && e.bolaT <= 0 && e.bolaCd <= 0 && e.hp > 0) { e.bolaT = d.bola.dur; e.bolaCd = d.bola.dur + d.bola.cada; }
      const h = e.hilo;
      if (h && h.t > 0 && !(o && o.hilo)) {
        const parte = Math.min(dealt, e.maxHp) * h.reparte;
        for (const q of h.es) if (q !== e && !q.dead) this.damage(q, parte, dtype, h.src, { ap: 1, dot: true, hilo: true, noEco: true, noAcum: true });
      }
    },
    caeQuinta(e, src) {
      const d = e.d, mu = this.mu;
      if (d.regalo && mu.regalos && this.active && this.rnd() < d.regalo) this.sueltaRegalo(e.x, e.y);
      if (d.charco) mu.charcos.push({ x: e.x, y: e.y, r: d.charco.r, t: d.charco.dur, T: d.charco.dur, cura: d.charco.cura });
    },
    velQuinta(e, hurry) {
      const d = e.d, mu = this.mu, ev = this.evento && this.evento.id;
      let v = 1;
      if (ev === 'villancico' || ev === 'medianoche') v *= 1.12;
      else if (ev === 'azucar') v *= 1.2;
      else if (ev === 'turbo') v *= 1.3;
      if (mu.tipo === 'estaciones') v *= mu.est === 1 ? 1.08 : mu.est === 3 ? 0.9 : 1;
      if (mu.prisaT > 0) v *= 1.35;
      if (d.mordidas) v *= 1 + d.mordidas * Math.min(2, Math.floor((1 - e.hp / e.maxHp) * 3));
      if (e.racha > 0) v *= 1 + e.racha;
      if (e.bolaT > 0) v *= d.bola.vel;
      if (d.pisos) v *= 1 + 0.18 * e.piso;
      if (d.pocos) v *= 1 + d.pocos.max * (1 - Math.min(1, mu.pocos / d.pocos.n));
      if (d.ciclo4 && e.forma4 === 2) v *= d.ciclo4.vel;
      return v;
    },
    // las mecánicas de cada enemigo, en cada paso. true: dejó de existir
    enemigoQuinta(e, d, dt, mudo, cur, hurry) {
      const mu = this.mu, est = mu.tipo === 'estaciones' ? mu.est : -1;
      e.arm5 = est === 3 ? 2 : 0;
      if (est === 0 && !d.boss && e.hp < e.maxHp && e.poisT <= 0) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.006 * dt);
      if (mu.tipo === 'neon') this.rutaNeon(e);
      if (d.giro) e.giroA += d.giro.vel * dt;
      if (d.racha) {
        if (e.aPrev !== null && Math.abs(Math.sin((e.a - e.aPrev) / 2)) > 0.15) e.racha = 0;
        else e.racha = Math.min(d.racha.max, e.racha + d.racha.seg * dt);
        e.aPrev = e.a;
      }
      if (d.bola) {
        if (e.bolaT > 0) { e.bolaT -= dt; if (!mudo) e.arm5 += d.bola.armor; }
        if (e.bolaCd > 0) e.bolaCd -= dt;
      }
      if (d.crece && e.crecido < d.crece.max && e.frozenT <= 0 && e.stunT <= 0) {
        const f = Math.min(d.crece.max / e.crecido, 1 + d.crece.p * dt);
        e.crecido *= f; e.maxHp *= f; e.hp *= f;
      }
      if (d.muda && !e.d.flying && !mudo && e.dist > this.paths[e.path].len * d.muda.at) {
        e.type = d.muda.a; e.d = PD.ENEMIES[d.muda.a];
        if (e.engaged) this.release(e);
        this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.6, color: '#ffb060', r: 20 });
        this.snd('teleport', e.x);
        return false;
      }
      if (d.glitch && !mudo && !hurry && (e.glT -= dt) <= 0) {
        e.glT = d.glitch.every;
        const L2 = this.paths[e.path].len;
        if (e.dist < L2 - 90 && e.frozenT <= 0 && e.stunT <= 0) {
          this.fx.push({ k: 'glitch', x: e.x, y: e.y, t: 0, T: 0.4, r: d.r, color: d.color });
          e.dist += d.glitch.salto;
          if (e.engaged) this.release(e);
        }
      }
      if (d.come && !mudo && e.comidos < d.come.max && this.caidos.length) {
        for (let i = 0; i < this.caidos.length; i++) {
          const c = this.caidos[i];
          if (Math.hypot(c.x - e.x, c.y - e.y) > d.come.r) continue;
          this.caidos.splice(i, 1);
          e.comidos++;
          const mas = e.maxHp / (1 + (e.comidos - 1) * d.come.p) * d.come.p;
          e.maxHp += mas; e.hp = Math.min(e.maxHp, e.hp + mas * 1.5);
          this.fx.push({ k: 'puff', x: c.x, y: c.y, t: 0, T: 0.3, color: d.color, r: 9 });
          break;
        }
      }
      if (d.funde && e.fus < d.funde && !mudo && !e.falso) {
        let b = null;
        this.grid.query(e.x, e.y, 24, o => {
          if (o !== e && !o.dead && o.type === e.type && !o.falso && o.path === e.path && o.fus <= e.fus && o.fus + e.fus <= d.funde && Math.abs(o.dist - e.dist) < 11) { b = o; return true; }
        });
        if (b) {
          e.hp += b.hp; e.maxHp += b.maxHp; e.fus += b.fus;
          if (b.dorado) e.dorado = true;
          if (b.engaged) this.release(b);
          b.dead = true;
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.35, r0: 6, r1: 26, color: d.color, w: 4 });
          this.snd('chicle', e.x);
        }
      }
      if (d.pinta && !mudo && (e.pintaT -= dt) <= 0) {
        e.pintaT = d.pinta.every;
        let t = null, bd = d.pinta.r;
        for (const q of this.towers) { const l = Math.hypot(q.x - e.x, q.y - e.y); if (l < bd && q.def.targeting && !(q.pintadaT > 0) && !this.protegida(q)) { bd = l; t = q; } }
        if (t) {
          t.pintadaT = d.pinta.dur;
          this.fx.push({ k: 'bolt', pts: [[e.x, e.y], [(e.x + t.x) / 2 + 10, (e.y + t.y) / 2 - 10], [t.x, t.y]], t: 0, T: 0.35, color: d.accent, w: 7 });
          this.fx.push({ k: 'splash', x: t.x, y: t.y, t: 0, T: 0.6, r: 26, color: d.accent });
          this.snd('acidHit', t.x);
        }
      }
      if (d.sonido && !mudo && (e.sonidoT -= dt) <= 0) {
        e.sonidoT = d.sonido.every;
        const R = d.sonido.r;
        this.projs = this.projs.filter(p => Math.hypot(p.x - e.x, p.y - e.y) > R);
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.45, r0: 10, r1: R, color: '#ff3ac8', w: 6 });
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.65, r0: 4, r1: R * 0.8, color: '#3affff', w: 3 });
        this.snd('bajo', e.x);
      }
      return d.boss ? this.jefeQuinta(e, d, dt, hurry) : false;
    },
    // Lanza algo a n torres al azar (no a las que cubre un Pararrayos)
    tiraA(e, que, n, dur) {
      const libres = this.towers.filter(t => !(t.disabledT > 0) && !(t.carbonT > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
      for (let i = 0; i < n && libres.length; i++) {
        const t = libres.splice(Math.floor(this.rnd() * libres.length), 1)[0];
        this.shells.push({ cohete: que, x0: e.x, y0: e.y, x1: t.x, y1: t.y, t: 0, T: 0.9, torre: t, dur });
      }
      this.snd('mortar', e.x);
    },
    jefeQuinta(e, d, dt, hurry) {
      const mu = this.mu, f = e.hp / e.maxHp;
      if (d.carbon && (e.carbonT -= dt) <= 0) { e.carbonT = d.carbon.every; this.tiraA(e, 'carbon', d.carbon.n, d.carbon.dur); }
      if (d.cuenta) {
        const C = d.cuenta;
        if (e.cuentaT > 0) {
          e.cuentaT -= dt;
          if (e.hp <= e.cuentaHp) {
            e.cuentaT = 0; e.cuentaCd = C.every; e.stunT = Math.max(e.stunT, 2.5);
            this.fx.push({ k: 'text', x: e.x, y: e.y - 60, t: 0, T: 1.6, text: '¡SIN MÚSICA!', color: '#8aff5a' });
            this.emit({ type: 'cuenta', ok: true, enemy: e });
          } else if (e.cuentaT <= 0) {
            e.cuentaT = 0; e.cuentaCd = C.every;
            e.hp = Math.min(e.maxHp, e.hp + e.maxHp * C.cura); mu.prisaT = C.prisa;
            for (let i = 0; i < 5; i++) this.fx.push({ k: 'fuego', x: e.x + (i - 2) * 46, y: e.y - 40 - (i % 2) * 40, t: -i * 0.1, T: 0.9, r: 56, color: ['#ff5ad8', '#3affff', '#ffd84d', '#8aff5a', '#ff7a4a'][i] });
            this.emit({ type: 'cuenta', ok: false, enemy: e });
            this.snd('fuegos', e.x);
          }
        } else if ((e.cuentaCd -= dt) <= 0) { e.cuentaT = C.dur; e.cuentaHp = e.hp - e.maxHp * C.hp; this.emit({ type: 'cuentaVa', enemy: e }); this.snd('bossSpawn', e.x); }
      }
      if (d.pisos) while (e.piso < d.pisos.at.length && f < d.pisos.at[e.piso]) {
        e.piso++;
        const hpM = PD.hpMult(this.L, this.curRound() || 1);
        for (let i = 0; i < d.pisos.n; i++) this.spawn(d.pisos.tipo, e.path, e.dist - 14 - i * 16, hpM);
        this.fx.push({ k: 'splash', x: e.x, y: e.y, t: 0, T: 0.8, r: 90, color: '#ffd0e4' });
        this.emit({ type: 'piso', enemy: e });
        this.snd('bigPop', e.x);
      }
      if (d.ciclo4) {
        const C = d.ciclo4;
        if ((e.formaT -= dt) <= 0) {
          e.formaT = C.every; e.forma4 = (e.forma4 + 1) % 4; e.quemaT = 1.5;
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.8, r0: d.r, r1: d.r + 60, color: PD.ESTACIONES[e.forma4].color, w: 7 });
          this.emit({ type: 'forma4', enemy: e });
        }
        if (e.forma4 === 0 && e.poisT <= 0) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * C.cura * dt);
        else if (e.forma4 === 1 && (e.quemaT -= dt) <= 0) {
          e.quemaT = C.quema;
          const libres = this.towers.filter(t => !(t.disImm > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
          if (libres.length) {
            const t = libres[Math.floor(this.rnd() * libres.length)];
            this.disableTower(t, 3);
            this.fx.push({ k: 'bolt', pts: [[e.x, e.y - 30], [(e.x + t.x) / 2, (e.y + t.y) / 2 - 20], [t.x, t.y]], t: 0, T: 0.4, color: '#ffc83a', w: 6 });
            this.snd('flame', t.x);
          }
        } else if (e.forma4 === 3) e.arm5 += C.armor;
      }
      if (d.fases) {
        while (e.fase < d.fases.at.length && f < d.fases.at[e.fase]) {
          e.fase++;
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.4, color: 'rgba(255,90,120,' });
          this.emit({ type: 'fase', n: e.fase + 1, enemy: e });
          this.snd('revive', e.x);
        }
        if (e.fase >= 1 && (e.pixT -= dt) <= 0) { e.pixT = d.fases.pixeles; this.tiraA(e, 'pixel', 2, 3); }
        if (e.fase >= 2 && !hurry && (e.salT -= dt) <= 0) {
          e.salT = 2.2;
          e.dist = Math.min(this.paths[e.path].len - 60, e.dist + d.fases.salto);
          this.fx.push({ k: 'glitch', x: e.x, y: e.y, t: 0, T: 0.35, r: d.r, color: d.color });
        }
      }
      return false;
    }
  });
})();
