// =====================================================================
//  PRO DEFENDER — Motor de simulación (sin dependencias del DOM)
// =====================================================================
(function () {
  const PD = (globalThis.PD = globalThis.PD || {});
  const W = PD.W, H = PD.H;
  const PATH_HALF = 21;
  const TAU = Math.PI * 2;
  const TOWER_GAP = 14;   // separación mínima extra entre torres (no se pueden amontonar)
  PD.PATH_HALF = PATH_HALF; PD.TOWER_GAP = TOWER_GAP;
  // Fuerza con la que un enemigo rompe muros de raíces y golpea a los gólems (por segundo)
  const chew = e => (e.d.boss ? 60 : Math.max(1, e.d._leak)) * 3;
  // Retroceso: cada torre tiene su propio tope por enemigo (KB_TORRE, px de camino) y,
  // además, su empuje rinde menos cuanto más lo hicieron retroceder las OTRAS torres
  // (KB_SUAVE / (KB_SUAVE + lo de las demás)), pero nunca llega a cero: una torre sola
  // empuja igual que antes, y apilar muchas rinde cada vez menos. Antes había un tope
  // único para toda su vida: las primeras torres lo gastaban y el enemigo se volvía
  // inmune de golpe, y pasaba de largo por las torres que empujan más adelante.
  // El total sigue acotado (torres × tope), así que una ronda siempre termina.
  // Los hijos heredan lo gastado (e.kb y e.pulled) del padre.
  const KB_TORRE = e => (e.d.boss ? 140 : e.d.big ? 180 : 260);
  const KB_SUAVE = e => (e.d.boss ? 280 : e.d.big ? 360 : 520);
  PD.KB = { torre: KB_TORRE, suave: KB_SUAVE };
  // Control de multitudes desde la versión 5 (el dueño: «que no dejen de frenar o empujar de la
  // nada»). Antes había dos cortes en seco: el tope de empuje de cada torre (KB_TORRE) y la
  // «ronda eterna» (90 s después del último enemigo: frenos, congelaciones y empujes a cero).
  // Ahora el empuje de una torre rinde menos cuanto más empujó a ese enemigo (de 1 a `kbPiso`,
  // en curva) y, pasada la ronda, todo el control baja en `rampa` s hasta `piso` (no a cero):
  // la ronda igual termina porque los enemigos siguen avanzando. `nuevo: false` vuelve a lo de
  // antes (el bot lo usa para comparar).
  const CC = { nuevo: true, piso: 0.25, rampa: 60, kbPiso: 0.15 };
  PD.CC = CC;
  // Tras una congelación, el enemigo queda 1 s sin poder volver a congelarse (solo se frena),
  // igual que el aturdimiento: varias torres de hielo ya no lo dejan quieto para siempre.
  const FREEZE_IMM = 1;
  // Segunda era: familias de daño del Mecatitán (cycle) y torres a las que la tinta no ciega
  // (guardan cachés por alcance: con otro alcance recolocarían gólems, murallas y minas).
  const FAMILIA = { phys: 'fisico', explosive: 'fisico', arcane: 'magia', elec: 'magia', fire: 'elemental', ice: 'elemental', poison: 'elemental', steam: 'elemental' };
  const CICLO = ['fisico', 'magia', 'elemental'];
  PD.FAMILIA = FAMILIA; PD.CICLO = CICLO;
  const SIN_TINTA = { mines: 1, barrier: 1, barracks: 1, saw: 1 };
  // Pinchos (como los de Bloons): un montón que se compra y se tira sobre el camino.
  // Cada enemigo de tierra que pasa encima recibe un golpe (una vez por montón) y gasta
  // una púa; los grandes y los jefes reciben más daño pero gastan más. Duran hasta
  // gastarse, también de una ronda a otra. El precio y el daño crecen con la ronda.
  PD.PINCHOS = {
    max: 10, puas: 12, radio: 13,
    costo: r => Math.round(80 + 10 * r + 0.09 * r * r),
    danio: (L, r) => 5 * PD.hpMult(L, r) * PD.hpBoost(r, false),
    gasto: e => (e.d.boss ? 4 : e.d.big ? 3 : 1),
    multi: e => (e.d.boss ? 3 : e.d.big ? 4 : 1)
  };

  // =========================== TERCERA ERA ===========================
  // Solo en los reinos con `era: 3` (levels.js): todo lo de abajo mira this.era3 o un campo
  // nuevo de un enemigo, así que los diez reinos anteriores se simulan igual que antes.
  //
  // PACTOS: al empezar y cada diez rondas (la 10, 20…, 90) se ofrecen tres; el jugador toma
  // uno o los rechaza antes de seguir (startRound no arranca mientras tanto). Cada uno trae
  // una ventaja (`bueno`) y una carga (`malo`): `m` multiplica modificadores, `set` los fija,
  // `oro`/`vidas`/`vidasF` pasan en el momento. Los modificadores viven en this.mods
  // (aplicaMods) y valen 1 (o 0) sin pactos, así que no tocan nada hasta que se elige uno.
  PD.PACTOS = [
    { id: 'codicia', icon: '💰', name: 'Pacto de la Codicia', bueno: '+40% de oro por cada enemigo', malo: 'Los enemigos tienen +15% de vida', m: { oro: 1.4, vidaEnem: 1.15 } },
    { id: 'furia', icon: '⚡', name: 'Pacto de la Furia', bueno: 'Tus torres atacan un 20% más rápido', malo: 'Los enemigos corren un 10% más', m: { rate: 1.2, velEnem: 1.1 } },
    { id: 'cristal', icon: '💎', name: 'Pacto de Cristal', bueno: 'Tus torres hacen +30% de daño', malo: 'Vender una torre devuelve solo el 40%', m: { dmg: 1.3 }, set: { venta: 0.4 } },
    { id: 'mercenario', icon: '💰', name: 'Contrato Mercenario', bueno: 'Cobras ahora un adelanto de oro', malo: 'El bono de cada ronda baja un 30%', m: { bono: 0.7 }, oro: r => Math.round(800 + 3 * PD.roundBonus(r + 1)) },
    { id: 'vision', icon: '👁', name: 'Ojo que Todo lo Ve', bueno: 'Todas tus torres ven a los camuflados', malo: 'Los enemigos tienen +12% de vida', set: { camo: true }, m: { vidaEnem: 1.12 } },
    { id: 'hierro', icon: '⚒', name: 'Pacto de Hierro', bueno: 'Tus torres ignoran la mitad del blindaje', malo: 'Las mejoras cuestan un 20% más', set: { ap: 0.5 }, m: { costoMejora: 1.2 } },
    { id: 'cuervo', icon: '🪶', name: 'Alas del Cuervo', bueno: 'Tus torres ven un 15% más lejos', malo: 'Las torres nuevas cuestan un 15% más', m: { range: 1.15, costoTorre: 1.15 } },
    { id: 'usura', icon: '🏦', name: 'Usura', bueno: 'Al terminar cada ronda cobras el 8% del oro que guardas', malo: 'Los enemigos tienen +10% de vida', set: { usura: 0.08 }, m: { vidaEnem: 1.1 } },
    { id: 'sangre', icon: '❤', name: 'Corazón de Sangre', bueno: '+40 vidas ahora', malo: 'Los jefes tienen +30% de vida', m: { vidaJefe: 1.3 }, vidas: 40 },
    { id: 'heroe', icon: '♛', name: 'Llamado del Héroe', bueno: 'Tu héroe hace +40% de daño y su habilidad recarga un 30% antes', malo: 'Las demás torres hacen un 10% menos de daño', m: { heroDmg: 1.4, heroCd: 0.7, otras: 0.9 } },
    { id: 'herrero', icon: '📌', name: 'Pacto del Herrero', bueno: 'Pinchos a mitad de precio y con el doble de daño', malo: 'Pierdes 10 vidas ahora', m: { pinchoCosto: 0.5, pinchoDanio: 2 }, vidas: -10 },
    { id: 'caos', icon: '🌀', name: 'Pacto del Caos', bueno: 'El Poder del Reino se carga el doble de rápido', malo: 'Los enemigos corren un 8% más', m: { energia: 2, velEnem: 1.08 } },
    { id: 'ofrenda', icon: '🩸', name: 'Ofrenda', bueno: 'Tus torres hacen +25% de daño', malo: 'Pierdes un cuarto de tus vidas ahora', m: { dmg: 1.25 }, vidasF: -0.25 },
    { id: 'cautela', icon: '🛡', name: 'Pacto de la Cautela', bueno: 'Las fugas quitan un 40% menos de vidas', malo: 'Los enemigos dan un 25% menos de oro', m: { fuga: 0.6, oro: 0.75 } }
  ];
  const MODS0 = { dmg: 1, otras: 1, rate: 1, range: 1, camo: false, ap: 0, heroDmg: 1, heroCd: 1, oro: 1, vidaEnem: 1, vidaJefe: 1, velEnem: 1,
    venta: 0.75, costoTorre: 1, costoMejora: 1, bono: 1, usura: 0, fuga: 1, energia: 1, pinchoCosto: 1, pinchoDanio: 1 };
  // lo que multiplica el daño de una torre (también las habilidades de los héroes)
  const DANIOS = ['dmg', 'droneDmg', 'mineDmg', 'dps', 'pulseDmg', 'shardDmg', 'burnDps', 'poisonDps', 'kamikaze', 'pct', 'eco', 'golemDmg', 'thornDps',
    'flashDmg', 'popDmg', 'acidDps', 'puddleDps', 'eruptDmg', 'tempDmg', 'waveDmg', 'dawnDmg', 'bogDps', 'selvaDps', 'winterDmg', 'riftDmg',
    'webDps', 'zapDmg'];   // versión 7: Telar de Ámbar y Pilón de la Aurora
  // EL PODER DEL REINO: se carga matando (`energia`, hasta ENERGIA_MAX) y el jugador lo lanza
  // donde quiera mientras dura una ronda (prueba.js: jugada 8). Su daño sigue a la ronda.
  PD.ENERGIA_MAX = 100;
  PD.PODERES = {
    cadenas:   { name: 'Cadenas de Almas', icon: '⛓', color: '#7affb0', r: 110, desc: 'Encadena 3 s a los enemigos del área (a los jefes los frena), les hace daño arcano y remata los huesos.' },
    floracion: { name: 'Floración Carnívora', icon: '🌺', color: '#ff7ad8', r: 95, desc: 'Brota un jardín carnívoro 8 s: envenena y frena a todo lo que pase, también a los voladores.' },
    destello:  { name: 'Destello Prismático', icon: '🔆', color: '#9ff0ff', r: 140, desc: 'Un estallido de luz: destruye ilusiones y copias, y deja a los demás revelados y más vulnerables.' },
    rayo:      { name: 'Ira del Cielo', icon: '🌩', color: '#fff27a', r: 150, desc: 'Seis rayos sobre los enemigos más fuertes del área: mucho daño y los aturden.' },
    hoguera:   { name: 'Hoguera de Calabazas', icon: '🎃', color: '#ff7a1a', r: 100, desc: 'Un anillo de fuego 6 s que quema a todos y hace retroceder a los que entran.' },
    // cuarta era
    alientoJade: { name: 'Aliento de Jade', icon: '🐉', color: '#3ac88a', r: 120, desc: 'El dragón de jade sopla sobre el área: daña y MARCA a todos (los marcados que mueren estallan en esquirlas).' },
    canonHumano: { name: 'Bala Humana', icon: '💥', color: '#ff4a6a', r: 75, desc: '¡El hombre bala cae del cielo! Muchísimo daño explosivo en un área pequeña, x3 a los jefes, y aturde a los demás.' },
    olvido:      { name: 'Hechizo del Olvido', icon: '📖', color: '#9a6aff', r: 130, desc: 'Los enemigos del área OLVIDAN sus poderes 8 s, pierden el escudo y reciben daño arcano.' },
    agujero:     { name: 'Agujero Negro', icon: '🕳', color: '#8affff', r: 95, desc: 'Un agujero negro 5 s: retiene a los que no son jefes (también voladores) y los tritura.' },
    pausa:       { name: 'Pausa Temporal', icon: '⏳', color: '#ffcf4d', r: 130, desc: 'El tiempo se detiene 4 s en el área (los jefes siguen) y al volver se les cobra todo el daño recibido.' }
  };
  // lo que remata los huesos de un Esqueleto (y lo único que les hace algo mientras yacen)
  const REMATA = { fire: 1, explosive: 1, arcane: 1 };
  // Jefes desde la versión 5 (pedido del dueño): x20 de vida y un tercio de la velocidad «o menos»,
  // para que se sientan como una marcha lenta que hay que frenar entre todas las torres. Va a 1/5:
  // con 1/3 el jefe final de la ronda 100 no lo pasaba ningún guion humano (Caldera, Pantano, Fosa);
  // con 1/5 los tres ganan (lo mismo con 1/8).
  // `esbirros`: cuánto más espaciadas invocan (con x20 de vida viven mucho más: a su ritmo de
  // antes llenaban el camino de esbirros y eso, no el jefe, era lo que se escapaba).
  // Versión 6 (Nov 2026, pedido del dueño: «no son lo suficientemente lentos»): la mitad de
  // rápidos que en la 5 (1/10 de su velocidad de base), con la misma vida. Como tardan el doble
  // en cruzar, invocan el doble de espaciado: los mismos esbirros por tramo de camino que antes.
  const JEFE = { vida: 20, vel: 1 / 5, esbirros: 10, vel6: 1 / 10, esbirros6: 20 };
  const jefeVel = ve => (ve >= 6 ? JEFE.vel6 : ve >= 5 ? JEFE.vel : 1);
  const jefeEsbirros = ve => (ve >= 6 ? JEFE.esbirros6 : ve >= 5 ? JEFE.esbirros : 1);
  PD.JEFE = JEFE;   // el bot lo cambia para medir (--jefe vida,vel)
  // Leyes de la tercera era (levels.js `ley`, PD.LEYES): la regla que decide cómo se gana cada
  // reino. Purga: lo que no remata fuego, explosivo o arcano queda en huesos y se levanta.
  const PURGA = { dur: 2.5, hp: 0.5 };
  // Cristal: lo más que quita un golpe (parte de la vida, con un mínimo para que el principio
  // no cambie). Noche: quién alumbra, a qué distancia y cuánto ve quien está a oscuras.
  const CRISTAL = { tope: 0.04, jefe: 0.01, minimo: 15 };
  const LUZ = { faro: 1 }, LUZ_R = 140, OSCURO = 0.6, ALUMBRADA = 1.2;
  // Altura: desde cuánto alcance (el de base) una torre es «de altura» o «de llano».
  const ALTURA = { lejos: 150, cerca: 120, dmg: 1.3, range: 1.2, llano: 0.7 };
  // Contagio: cada cuánto salta, hasta dónde y cuánto dura lo que contagia.
  const CONTAGIO = { cada: 1.5, r: 90, dur: 3 };
  PD.LEY = { luz: LUZ, luzR: LUZ_R, contagioR: CONTAGIO.r };   // para dibujarlas
  // Cuarta era (reinos con `era: 4`): las detenciones del tiempo (Cronotorre, Cronos, Pausa)
  // dejan un segundo de inmunidad, como las congelaciones; un marcado de jade que estalla no
  // hace más de JADE_TOPE veces la vida «de la ronda» (si no, un Leviatán marcado vaciaba el mapa).
  const PARADO_IMM = 1, JADE_TOPE = 40;

  // ------------------------------- Caminos -------------------------------
  function buildPath(pts) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const jump = !!b[2];
      const len = jump ? 0 : Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], len, start: total, jump, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) });
      total += len;
    }
    return { pts, segs, len: total };
  }
  function posAt(path, d, out) {
    const segs = path.segs;
    if (d <= 0) { const s = segs[0]; out.x = s.ax; out.y = s.ay; out.a = s.ang; return out; }
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.jump) continue;
      if (d <= s.start + s.len) {
        const t = (d - s.start) / s.len;
        out.x = s.ax + (s.bx - s.ax) * t; out.y = s.ay + (s.by - s.ay) * t; out.a = s.ang;
        return out;
      }
    }
    const s = segs[segs.length - 1];
    out.x = s.bx; out.y = s.by; out.a = s.ang;
    return out;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  PD.buildPath = buildPath; PD.posAt = posAt; PD.distSeg = distSeg;

  // ------------------------- Rejilla espacial ----------------------------
  class Grid {
    constructor() {
      this.cs = 64; this.off = 128;
      this.cols = Math.ceil((W + this.off * 2) / this.cs);
      this.rows = Math.ceil((H + this.off * 2) / this.cs);
      this.cells = [];
      for (let i = 0; i < this.cols * this.rows; i++) this.cells.push([]);
      this.usadas = [];   // las celdas con algo: clear() vacía solo esas (se llama en cada paso)
    }
    clear() { const u = this.usadas; for (let i = 0; i < u.length; i++) this.cells[u[i]].length = 0; u.length = 0; }
    cx(x) { const c = Math.floor((x + this.off) / this.cs); return c < 0 ? 0 : c >= this.cols ? this.cols - 1 : c; }
    cy(y) { const c = Math.floor((y + this.off) / this.cs); return c < 0 ? 0 : c >= this.rows ? this.rows - 1 : c; }
    add(e) {
      const i = this.cy(e.y) * this.cols + this.cx(e.x), cell = this.cells[i];
      if (!cell.length) this.usadas.push(i);
      cell.push(e);
    }
    query(x, y, r, fn) {
      const x0 = this.cx(x - r), y0 = this.cy(y - r), x1 = this.cx(x + r), y1 = this.cy(y + r);
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const cell = this.cells[cy * this.cols + cx];
        for (let i = 0; i < cell.length; i++) if (fn(cell[i]) === true) return;
      }
    }
  }

  const tmp = { x: 0, y: 0, a: 0 };

  // ================================ JUEGO =================================
  class Game {
    // `seed`: el azar de la partida (mulberry32). Con la misma semilla y las mismas
    // acciones en los mismos pasos, la partida sale idéntica (prueba.js la rehace).
    // `ve`: la versión del motor con que se juega (prueba.js: VERSIONES). Una partida empezada
    // con la 4 sigue con sus reglas hasta el final; sin ella, la última.
    constructor(li, snap, seed, ve) {
      this.ve = ve || PD.MOTOR_VE;
      this.li = li;
      this.rs = seed === undefined ? (Math.random() * 4294967296) >>> 0 : seed >>> 0;
      this.L = PD.nivel(li, this.ve);
      this.paths = this.L.paths.map(buildPath);
      this.rounds = PD.buildRounds(li, this.L);
      this.money = this.L.cash;
      this.lives = this.L.lives;
      this.round = 0;            // rondas completadas
      this.active = false;
      this.enemies = []; this.towers = []; this.projs = []; this.shells = [];
      this.mines = []; this.puddles = []; this.fx = []; this.holes = []; this.rings = [];
      this.walls = []; this.golems = []; this.saws = []; this.rangs = []; this.abLock = {};
      this.spikes = [];
      this.queue = []; this.qi = 0; this.rt = 0;
      this.time = 0; this.uid = 1; this.events = [];
      this.wardrum = 0; this.over = false; this.won = false;
      this.continues = 3;
      this.stats = { kills: 0, leaked: 0 };
      this.grid = new Grid();
      this.bosses = [];
      // tercera era: pactos (y sus modificadores), el Poder del Reino, el evento de la ronda
      this.era3 = this.L.era >= 3;   // la cuarta era también tiene pactos, eventos y Poder del Reino
      this.era4 = this.L.era >= 4;
      this.era5 = this.L.era === 5;   // los mundos vivos: sus reglas están en js/quinta.js
      this.ley = this.era3 ? this.L.ley || null : null; this.contagioT = 0;
      this.pactos = []; this.mods = { ...MODS0 }; this.energia = 0;
      if (this.L.vidaX || this.L.oroX) this.aplicaMods();
      this.evento = null; this.caidos = []; this.alzar = []; this.zonas = []; this.provoca = null;
      this.vendavalT = 0; this.apagonT = 0;
      // cuarta era: Todo Está Escrito (Lumen), los pozos de Vórtex, el temblor del Terremoto
      this.escritoT = 0; this.escritoAmp = 0; this.pozos = [];
      // versión 7: las telarañas del Telar de Ámbar (se borran al terminar la ronda)
      this.telas = [];
      if (this.era5) this.iniQuinta();
      if (snap) this.load(snap);
    }

    rnd() {
      let t = (this.rs = (this.rs + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    curRound() { return this.active ? this.round + 1 : this.round; }
    emit(ev) { this.events.push(ev); }
    // Sonidos: la interfaz asigna game.sounds = [] para recibirlos (nombre, x)
    snd(n, x) { if (this.sounds && this.sounds.length < 96) this.sounds.push(n, x === undefined ? 500 : x); }

    // --------------------------- Guardado ---------------------------------
    snapshot() {
      const s = {
        li: this.li, round: this.round, money: this.money, lives: this.lives, continues: this.continues,
        stats: { ...this.stats },
        towers: this.towers.map(t => { const o = { type: t.type, x: t.x, y: t.y, tiers: t.tiers.slice(), mode: t.mode, dealt: t.dealt, spent: t.spent }; if (t.saber) o.sb = t.saber; if (t.car) o.car = t.car.slice(); return o; }),
        spikes: this.spikes.map(p => ({ x: p.x, y: p.y, n: p.n, dmg: p.dmg }))
      };
      if (this.era3) { s.pactos = this.pactos.map(p => ({ r: p.r, id: p.id })); s.energia = this.energia; }
      if (this.era5) s.mu = this.fotoQuinta();
      return s;
    }
    load(s) {
      this.round = s.round; this.money = s.money; this.lives = s.lives;
      this.continues = s.continues !== undefined ? s.continues : 3;
      if (s.stats) this.stats = { ...s.stats };
      if (this.era3) { this.pactos = (s.pactos || []).map(p => ({ r: p.r, id: p.id })); this.energia = s.energia || 0; this.aplicaMods(); }
      for (const st of s.towers) {
        const t = this.makeTower(st.type, st.x, st.y);
        t.tiers = st.tiers.slice(); t.mode = st.mode || t.mode; t.dealt = st.dealt || 0; t.spent = st.spent;
        if (st.sb) t.saber = st.sb;   // lo que aprendió el Grimorio Viviente
        if (st.car) t.car = st.car.slice();   // sobre un carrusel (Reino de Caramelo)
        this.towers.push(t);
      }
      if (this.era5) this.cargaQuinta(s.mu);
      for (const p of s.spikes || []) this.spikes.push({ x: p.x, y: p.y, n: p.n, dmg: p.dmg, hit: [] });
      this.recalcAll();
    }

    // --------------------------- Colocación -------------------------------
    canPlace(type, x, y) {
      const def = PD.TOWERS[type], sz = def.size;
      if (x < sz + 4 || y < sz + 4 || x > W - sz - 4 || y > H - sz - 4) return false;
      for (const p of this.paths) for (const s of p.segs) {
        if (s.jump) continue;
        if (distSeg(x, y, s.ax, s.ay, s.bx, s.by) < PATH_HALF + sz - 3) return false;
      }
      for (const p of this.paths) for (const pt of p.pts) if (pt[2]) {
        if (Math.hypot(x - pt[0], y - pt[1]) < 30 + sz) return false;
      }
      for (const o of this.L.obstacles) if (Math.hypot(x - o.x, y - o.y) < o.r + sz - 4) return false;
      for (const t of this.towers) if (Math.hypot(x - t.x, y - t.y) < t.def.size + sz + TOWER_GAP) return false;
      if (def.hero && this.hasHero()) return false;   // un solo héroe por partida
      if (this.era5 && !this.cabeQuinta(x, y, sz)) return false;
      return true;
    }
    hasHero() { return this.towers.some(t => t.def.hero); }
    makeTower(type, x, y) {
      const def = PD.TOWERS[type];
      return {
        id: this.uid++, type, def, x, y, tiers: [0, 0], spent: def.cost, s: null,
        mode: def.defaultTarget || 'first', cdT: 0, ang: -Math.PI / 2, dealt: 0, disabledT: 0,
        abilityCd: 0, drones: [], beams: [], mineCount: 0, shots: 0, shT: 0, spin: 0, ship: null,
        flash: 0, flameOn: 0, spots: null, spotsRange: 0, pspots: null, pspotsRange: 0,
        flashT: 0, sawQ: 0, sawQT: 0, hitMap: new Map()
      };
    }
    // lo que cuesta poner una torre (los pactos pueden encarecerla)
    towerCost(type) { return Math.round(PD.TOWERS[type].cost * this.mods.costoTorre); }
    place(type, x, y) {
      const cost = this.towerCost(type);
      if (this.money < cost || !this.canPlace(type, x, y)) return null;
      this.money -= cost;
      const t = this.makeTower(type, x, y);
      if (cost !== t.spent) t.spent = cost;
      if (this.era5) this.ponQuinta(t);
      this.towers.push(t);
      this.recalcAll();
      this.emit({ type: 'place', tower: t });
      return t;
    }
    canUpgrade(t, p) {
      const nt = t.tiers.slice(); nt[p]++;
      if (nt[p] > t.def.paths[p].ups.length) return false;
      if (t.def.hero) return !(nt[0] > 4 && nt[1] > 4);   // los héroes suben los dos a 4, pero solo UNO al 5
      if (nt[0] > 2 && nt[1] > 2) return false;
      return true;
    }
    discountFor(t) {
      let d = 0;
      for (const f of this.towers) if (f.def.kind === 'farm' && f.s.discount && f !== t) {
        if (Math.hypot(f.x - t.x, f.y - t.y) <= f.s.range) d = Math.max(d, f.s.discount);
      }
      // Ada (héroe de los Engranajes): las mejoras de su alrededor, más baratas
      for (const f of this.towers) if (f.def.hero && f.s.heroDiscount && f !== t && Math.hypot(f.x - t.x, f.y - t.y) <= (f.s.aura || f.s.range)) d = Math.max(d, f.s.heroDiscount);
      return d;
    }
    upgradeCost(t, p) {
      const up = t.def.paths[p].ups[t.tiers[p]];
      if (!up) return Infinity;
      return Math.round(up.cost * (1 - this.discountFor(t)) * this.mods.costoMejora);
    }
    upgrade(t, p) {
      if (!this.canUpgrade(t, p)) return false;
      const c = this.upgradeCost(t, p);
      if (this.money < c) return false;
      this.money -= c; t.spent += c; t.tiers[p]++;
      this.recalcAll();
      this.emit({ type: 'upgrade', tower: t });
      return true;
    }
    sellValue(t) { return Math.floor(t.spent * this.mods.venta); }
    sell(t) {
      const i = this.towers.indexOf(t);
      if (i < 0) return;
      this.money += this.sellValue(t);
      this.towers.splice(i, 1);
      this.mines = this.mines.filter(m => m.src !== t);
      this.walls = this.walls.filter(w => w.src !== t);
      for (const gm of this.golems) if (gm.src === t) this.golemDie(gm, true);
      this.golems = this.golems.filter(gm => gm.src !== t);
      this.recalcAll();
      this.emit({ type: 'sell', tower: t });
    }

    // ------------------------------ Pinchos --------------------------------
    spikeCost() { return Math.round(PD.PINCHOS.costo(this.round + 1) * this.mods.pinchoCosto); }
    // dónde caería un montón tirado en (x, y): el punto del camino más cercano, o null
    spikeSpot(x, y) {
      let best = null, bd = PATH_HALF;
      for (const p of this.paths) for (const sg of p.segs) {
        if (sg.jump) continue;
        const dx = sg.bx - sg.ax, dy = sg.by - sg.ay, L2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((x - sg.ax) * dx + (y - sg.ay) * dy) / L2));
        const px = sg.ax + dx * u, py = sg.ay + dy * u, d = Math.hypot(x - px, y - py);
        if (d <= bd) { bd = d; best = { x: Math.round(px), y: Math.round(py) }; }
      }
      if (!best || this.spikes.length >= PD.PINCHOS.max) return null;
      for (const o of this.spikes) if (Math.hypot(o.x - best.x, o.y - best.y) < PD.PINCHOS.radio * 1.6) return null;
      return best;
    }
    placeSpikes(x, y) {
      const c = this.spikeCost();
      if (this.over || this.money < c) return null;
      const at = this.spikeSpot(x, y);
      if (!at) return null;
      this.money -= c;
      const p = { x: at.x, y: at.y, n: PD.PINCHOS.puas, dmg: PD.PINCHOS.danio(this.L, this.round + 1) * this.mods.pinchoDanio, hit: [] };
      this.spikes.push(p);
      this.emit({ type: 'spikes', spikes: p });
      return p;
    }
    updateSpikes() {
      if (!this.spikes.length) return;
      const R = PD.PINCHOS.radio;
      let gastado = false;
      for (const p of this.spikes) {
        this.grid.query(p.x, p.y, R + 46, e => {
          if (p.n <= 0) return true;
          if (e.dead || e.d.flying || e.phased || p.hit.indexOf(e.id) >= 0) return;
          if (Math.hypot(e.x - p.x, e.y - p.y) > R + e.d.r * 0.6) return;
          p.hit.push(e.id);
          p.n -= PD.PINCHOS.gasto(e);
          this.damage(e, p.dmg * PD.PINCHOS.multi(e), 'phys', null, { ap: 0.5 });
          this.snd('thorn', p.x);
        });
        if (p.n <= 0) {
          gastado = true;
          this.fx.push({ k: 'puff', x: p.x, y: p.y, t: 0, T: 0.4, color: '#c9c9d4' });
        }
      }
      if (gastado) this.spikes = this.spikes.filter(p => p.n > 0);
    }

    baseStats(t) {
      const s = { ...t.def.base };
      s.pierce = s.pierce || 1;
      for (let p = 0; p < 2; p++) for (let i = 0; i < t.tiers[p]; i++) t.def.paths[p].ups[i].apply(s);
      return s;
    }
    recalcAll() {
      for (const t of this.towers) t.s = this.baseStats(t);
      // apoyo: los tótems y el héroe de la Caldera (su aura de forja, radio s.aura)
      const totems = this.towers.filter(t => t.def.kind === 'support' || ((t.def.hero || t.def.kind === 'rod') && (t.s.buffDmgMult || t.s.buffRate)));
      // Bufos (desde la versión 5): dos estructuras del mismo tipo no se suman (vale la mejor),
      // pero las de tipos distintos sí: un Tótem con +25% y un Pararrayos con +30% dan +55%.
      // En la 4 valía solo el mejor de todos, de cualquier tipo.
      const suma = this.ve >= 5;
      for (const t of this.towers) {
        if (t.def.kind === 'support' || t.def.kind === 'farm') continue;
        const porTipo = new Map();
        for (const k of totems) {
          if (k === t || Math.hypot(k.x - t.x, k.y - t.y) > (k.s.aura || k.s.range)) continue;
          const ks = k.s, clave = suma ? k.type : '';
          let p = porTipo.get(clave);
          if (!p) porTipo.set(clave, p = { rate: 0, range: 0, camo: false, dmg: 0, mult: 1, ap: 0, pierce: 0 });
          p.rate = Math.max(p.rate, ks.buffRate || 0);
          p.range = Math.max(p.range, ks.buffRange || 0);
          p.camo = p.camo || !!ks.buffCamo;
          p.dmg = Math.max(p.dmg, ks.buffDmg || 0);
          p.mult = Math.max(p.mult, ks.buffDmgMult || 1);
          p.ap = Math.max(p.ap, ks.buffArmor || 0);
          p.pierce = Math.max(p.pierce, ks.buffPierce || 0);
        }
        const any = porTipo.size > 0;
        const b = { rate: 0, range: 0, camo: false, dmg: 0, mult: 1, ap: 0, pierce: 0 };
        for (const p of porTipo.values()) {
          b.rate += p.rate; b.range += p.range; b.camo = b.camo || p.camo; b.dmg += p.dmg;
          b.mult += p.mult - 1; b.ap = Math.min(1, b.ap + p.ap); b.pierce += p.pierce;
        }
        t.buffed = any;
        if (!any) continue;
        const s = t.s;
        if (s.cd) s.cd /= 1 + b.rate;
        if (s.droneCd) s.droneCd /= 1 + b.rate;
        if (s.shardCd) s.shardCd /= 1 + b.rate;
        if (s.dps) s.dps *= 1 + b.rate;
        if (s.range < 5000) s.range *= 1 + b.range;
        if (b.camo) s.camo = true;
        if (b.dmg) {
          if (t.def.kind === 'flame') s.dmg += b.dmg * 0.3;
          else if (s.dmg !== undefined) s.dmg += b.dmg;
          if (s.droneDmg !== undefined) s.droneDmg += b.dmg;
          if (s.mineDmg !== undefined) s.mineDmg += b.dmg * 2;
          if (s.dps !== undefined) s.dps += b.dmg * 3;
          if (s.shardDmg) s.shardDmg += b.dmg;
        }
        if (b.mult > 1) {
          for (const k of ['dmg', 'droneDmg', 'mineDmg', 'dps', 'pulseDmg', 'shardDmg', 'burnDps', 'poisonDps', 'kamikaze'])
            if (s[k]) s[k] *= b.mult;
        }
        if (b.ap) s.armorPierce = Math.max(s.armorPierce || 0, b.ap);
        if (b.pierce) s.pierce += b.pierce;
      }
      if (this.ley === 'altura' || this.ley === 'noche') this.aplicaLey();
      if (this.pactos.length) this.aplicaPactos();
    }
    // Altura y Noche sobre las torres (después de tótems y auras, antes de los pactos)
    aplicaLey() {
      for (const t of this.towers) {
        const k = t.def.kind, s = t.s;
        if (k === 'support' || k === 'farm') continue;
        const f = this.leyEn(t.type, t.x, t.y, t);
        if (s.range < 5000) s.range *= f.range;
        if (f.dmg !== 1) for (const q of DANIOS) if (s[q]) s[q] *= f.dmg;
      }
    }
    // lo que la ley le hace a una torre de ese tipo en (x, y): {range, dmg} (el bot lo usa para
    // elegir sitio; `yo`, la torre misma, que no cuenta como su propia luz salvo si alumbra)
    leyEn(type, x, y, yo) {
      const def = PD.TOWERS[type], o = { range: 1, dmg: 1 };
      if (!def || def.kind === 'support' || def.kind === 'farm') return o;
      if (this.ley === 'altura') {
        const R = def.base.range || 0;
        if (R >= ALTURA.lejos) { o.range = ALTURA.range; o.dmg = ALTURA.dmg; }
        else if (R < ALTURA.cerca) o.dmg = ALTURA.llano;
      } else if (this.ley === 'noche' && !LUZ[type]) {
        if (this.alumbrado(x, y, yo)) o.dmg = ALUMBRADA; else o.range = OSCURO;
      }
      return o;
    }
    alumbrado(x, y, yo) {
      for (const t of this.towers) if (t !== yo && LUZ[t.type] && Math.hypot(t.x - x, t.y - y) <= LUZ_R) return true;
      return false;
    }
    // los modificadores de los pactos sobre las torres (después de tótems y auras)
    aplicaPactos() {
      const M = this.mods;
      for (const t of this.towers) {
        const k = t.def.kind, s = t.s;
        if (k === 'support' || k === 'farm') continue;
        const dm = M.dmg * (t.def.hero ? M.heroDmg : M.otras);
        if (dm !== 1) for (const q of DANIOS) if (s[q]) s[q] *= dm;
        if (M.rate !== 1) {
          if (s.cd) s.cd /= M.rate;
          if (s.droneCd) s.droneCd /= M.rate;
          if (s.shardCd) s.shardCd /= M.rate;
          if (k === 'beam' || k === 'disint' || k === 'orbital' || k === 'pilon') s.dps *= M.rate;
        }
        if (M.range !== 1 && s.range < 5000) s.range *= M.range;
        if (M.camo) s.camo = true;
        if (M.ap) s.armorPierce = Math.max(s.armorPierce || 0, M.ap);
        if (t.def.hero && M.heroCd !== 1 && s.ability) s.abCd = (s.abCd || PD.ABILITIES[s.ability].cd) * M.heroCd;
      }
    }

    // ------------------------------- Pactos -------------------------------
    // ¿Toca elegir pacto antes de la siguiente ronda? (al empezar y tras la 10, 20…, 90)
    pactoPendiente() {
      if (!this.era3 || this.over || this.active || this.round >= PD.MAX_ROUND || this.round % 10 !== 0) return false;
      return !this.pactos.some(p => p.r === this.round);
    }
    // las tres ofertas de ahora: salen del reino y la ronda (y de los pactos ya tomados)
    ofertasPacto() {
      const tomados = new Set(this.pactos.map(p => p.id));
      const libres = PD.PACTOS.filter(p => !tomados.has(p.id));
      const rng = PD.rng((this.L.seed * 31 + this.round * 7 + 1) >>> 0);
      for (let i = libres.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const x = libres[i]; libres[i] = libres[j]; libres[j] = x; }
      return libres.slice(0, 3);
    }
    // i: 0–2 toma esa oferta, 3 las rechaza todas
    elegirPacto(i) {
      if (!this.pactoPendiente() || !(i >= 0 && i <= 3)) return false;
      if (i === 3) { this.pactos.push({ r: this.round, id: null }); this.emit({ type: 'pacto', pacto: null }); return true; }
      const P = this.ofertasPacto()[i];
      if (!P) return false;
      this.pactos.push({ r: this.round, id: P.id });
      if (P.oro) this.money += P.oro(this.round);
      if (P.vidas) this.lives = Math.max(1, this.lives + P.vidas);
      if (P.vidasF) this.lives = Math.max(1, Math.round(this.lives * (1 + P.vidasF)));
      this.aplicaMods();
      this.recalcAll();
      this.emit({ type: 'pacto', pacto: P });
      this.snd('ab_wardrum');
      return true;
    }
    aplicaMods() {
      const M = { ...MODS0 };
      for (const p of this.pactos) {
        const P = p.id && PD.PACTOS.find(q => q.id === p.id);
        if (!P) continue;
        for (const k in P.m || {}) M[k] *= P.m[k];
        for (const k in P.set || {}) M[k] = k === 'ap' ? Math.max(M.ap, P.set.ap) : P.set[k];
      }
      // reinos 12-15 (levels.js `pactoPrecio`): cada pacto aceptado da además más vida a los
      // enemigos, y se suma. La Necrópolis se ganó juntando cinco pactos sin dejar pasar a nadie.
      if (this.L.pactoPrecio) M.vidaEnem *= 1 + this.L.pactoPrecio * this.pactos.filter(p => p.id).length;
      // y la vida y el oro propios del reino (levels.js `vidaX`, `oroX`): la dificultad (`diff`)
      // pone más enemigos, que dan más oro; esto los hace más duros sin dar más
      if (this.L.vidaX) M.vidaEnem *= this.L.vidaX;
      if (this.L.oroX) M.oro *= this.L.oroX;
      this.mods = M;
    }

    // ---------------------------- Poder del Reino ----------------------------
    poderListo() { return this.era3 && !!this.L.poder && this.active && !this.over && this.energia >= PD.ENERGIA_MAX; }
    lanzarPoder(x, y) {
      if (!this.poderListo() || !(x >= 0 && x <= W && y >= 0 && y <= H)) return false;
      this.energia = 0;
      const id = this.L.poder, P = PD.PODERES[id], cur = this.curRound() || 1;
      const k = PD.hpMult(this.L, cur) * PD.hpBoost(cur, false);
      const dentro = e => !e.dead && Math.hypot(e.x - x, e.y - y) < P.r + e.d.r * 0.5;
      const lista = this.enemies.filter(dentro);
      if (id === 'cadenas') {
        for (const e of lista) {
          if (e.huesosT > 0) { e.huesosT = 0; e.hp = 0; this.kill(e, null); continue; }
          e.holdT = Math.max(e.holdT, 3);
          this.damage(e, 40 * k, 'arcane', null, { bossMult: 2 });
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 4, r1: e.d.r + 12, color: P.color, w: 3 });
        }
      } else if (id === 'floracion') {
        this.zonas.push({ x, y, r: P.r, t: 8, T: 8, dps: 22 * k, dtype: 'poison', slow: 0.5, air: true, look: 'flor', hit: [] });
      } else if (id === 'destello') {
        for (const e of lista) {
          if (e.d.ilusion || e.falso) { e.hp = 0; this.kill(e, null); continue; }
          this.damage(e, 120 * k, 'arcane', null, { bossMult: 2 });
          if (e.dead) continue;
          e.hexT = Math.max(e.hexT, 6); e.hexReveal = true; e.hexAmp = Math.max(e.hexAmp, e.d.boss ? 0.1 : 0.2);
        }
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(200,250,255,' });
      } else if (id === 'rayo') {
        const top = lista.filter(e => !e.burrowed).sort((a, b) => (b.maxHp + (b.d.boss ? 1e9 : 0)) - (a.maxHp + (a.d.boss ? 1e9 : 0)) || a.id - b.id).slice(0, 6);
        for (const e of top) {
          this.fx.push({ k: 'bolt', pts: [[e.x + 20, -10], [e.x - 10, e.y * 0.5], [e.x, e.y]], t: 0, T: 0.45, color: P.color, w: 6 });
          this.damage(e, 90 * k, 'elec', null, { bossMult: 3, ap: 1 });
          if (!e.dead) this.applyStun(e, 1);
        }
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.35, color: 'rgba(255,250,200,' });
      } else if (id === 'hoguera') {
        this.zonas.push({ x, y, r: P.r, t: 6, T: 6, dps: 30 * k, dtype: 'fire', fireFloor: 0.5, empuja: 70, look: 'hoguera', hit: [] });
      } else if (id === 'alientoJade') {
        for (const e of lista) {
          this.marcaJade(e, { jadePct: 0.4, jadeR: 75, jadeDur: 6 }, null);
          this.damage(e, 60 * k, 'phys', null, { ap: 1, bossMult: 2 });
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.5, r0: 4, r1: e.d.r + 12, color: P.color, w: 3 });
        }
      } else if (id === 'canonHumano') {
        for (const e of lista) {
          this.damage(e, 220 * k, 'explosive', null, { ap: 1, bossMult: 3 });
          if (!e.dead && !e.d.boss) this.applyStun(e, 1.2);
        }
        this.fx.push({ k: 'boom', x, y, t: 0, T: 0.5, r: P.r, color: '#ff8a4a' });
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.3, color: 'rgba(255,200,160,' });
      } else if (id === 'olvido') {
        for (const e of lista) {
          e.calladoT = Math.max(e.calladoT || 0, 8);
          e.shield = 0; e.shieldT = 0;
          this.damage(e, 70 * k, 'arcane', null, { bossMult: 2 });
          this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.6, color: P.color, r: e.d.r * 1.3 });
        }
      } else if (id === 'agujero') {
        this.zonas.push({ x, y, r: P.r, t: 5, T: 5, dps: 26 * k, dtype: 'arcane', air: true, retiene: true, look: 'agujero', hit: [] });
      } else if (id === 'pausa') {
        for (const e of lista) this.detiene(e, 4, 1, null, true);
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(255,230,160,' });
      } else if (this.era5) this.poderQuinta(id, x, y, P, k, lista);
      this.fx.push({ k: 'ring', x, y, t: 0, T: 0.8, r0: 10, r1: P.r, color: P.color, w: 8 });
      this.emit({ type: 'poder', id, x, y });
      this.snd(id === 'rayo' ? 'zapBig' : id === 'hoguera' || id === 'canonHumano' ? 'ab_inferno' : id === 'destello' || id === 'olvido' ? 'ab_supernova' : id === 'agujero' ? 'ab_blackhole' : id === 'pausa' ? 'ab_absolute' : 'ab_selva', x);
      return true;
    }

    // ------------------------------ Rondas --------------------------------
    roundPreview(r) {
      const R = this.rounds[r - 1];
      if (!R) return null;
      const agg = {};
      for (const g of R.groups) agg[g.type] = (agg[g.type] || 0) + g.n;
      const fl = R.groups.find(g => g.flota);   // cuarta era: la flota de grandes de la ronda
      return { list: Object.entries(agg).sort((a, b) => PD.enemyThreat(b[0]) - PD.enemyThreat(a[0])), special: R.special, boss: R.boss, evento: R.evento || null, flota: fl ? { type: fl.type, n: fl.n } : null };
    }
    startRound() {
      if (this.active || this.over || this.round >= PD.MAX_ROUND) return false;
      if (this.era3 && this.pactoPendiente()) return false;   // primero hay que elegir pacto
      const r = this.round + 1;
      const R = this.rounds[r - 1];
      const q = [];
      for (const g of R.groups) {
        for (let i = 0; i < g.n; i++) {
          let path = g.path === -1 ? (i % this.paths.length) : Math.min(g.path, this.paths.length - 1);
          q.push({ t: g.start + i * g.interval, type: g.type, path, tier: g.bossTier, hpX: g.hpX || 1, mod: g.mod, flota: g.flota });
        }
      }
      q.sort((a, b) => a.t - b.t);
      this.queue = q; this.qi = 0; this.rt = 0;
      this.hurryT = (q.length ? q[q.length - 1].t : 0) + 90;
      this.active = true;
      if (this.era3) {
        // el evento de la ronda: sus relojes empiezan a la mitad (el primero llega pronto)
        this.evento = R.evento ? { id: R.evento, a: 2, b: 3.5, n: 0 } : null;
        this.vendavalT = 0; this.apagonT = 0;
        if (this.era4) { this.escritoT = 0; this.pozos = []; }
        if (this.era5) this.empiezaQuinta(r);
      }
      this.emit({ type: 'roundStart', round: r, special: R.special, boss: R.boss, evento: R.evento || null });
      return true;
    }
    endRound() {
      this.active = false;
      this.walls = []; this.saws = []; this.rangs = [];
      for (const p of this.spikes) p.hit = [];
      this.round++;
      const r = this.round;
      let bonus = PD.roundBonus(r);
      if (this.era3) {
        bonus = Math.round(bonus * this.mods.bono * (this.evento && this.evento.id === 'bendicion' ? 1.5 : 1));
        if (this.mods.usura) {
          const u = Math.round(Math.min(this.money * this.mods.usura, 400 + 30 * r));
          if (u > 0) { bonus += u; this.fx.push({ k: 'text', x: W / 2, y: 60, t: 0, T: 1.6, text: '🏦 +' + u, color: '#ffd84d' }); }
        }
        this.evento = null; this.vendavalT = 0; this.apagonT = 0;
        this.zonas = []; this.caidos = []; this.alzar = [];
        if (this.era4) { this.escritoT = 0; this.pozos = []; for (const t of this.towers) { t.robadoT = 0; t.paradojaT = 0; } }
        this.telas = [];
        if (this.era5) this.terminaQuinta();
      }
      let farm = 0;
      for (const t of this.towers) if (t.def.kind === 'farm') {
        const inc = t.s.income * (t.s.incomeMult || 1);
        farm += inc;
        this.fx.push({ k: 'text', x: t.x, y: t.y - 20, t: 0, T: 1.4, text: '+' + Math.round(inc), color: '#7dffcf' });
      }
      let interest = 0;
      for (const t of this.towers) if (t.def.kind === 'farm' && t.s.interest) interest = Math.max(interest, t.s.interest);
      const intAmt = interest ? Math.min(360, this.money * interest) : 0;
      for (const t of this.towers) if (t.s.lifeRegen && this.lives < this.L.lives) {
        const n = Math.min(t.s.lifeRegen, this.L.lives - this.lives);
        this.lives += n;
        this.fx.push({ k: 'text', x: t.x, y: t.y - 24, t: 0, T: 1.4, text: '+' + n + ' ❤', color: '#ff9aa8' });
      }
      this.money += bonus + farm + intAmt;
      this.emit({ type: 'roundEnd', round: r, bonus, farm: Math.round(farm + intAmt) });
      if (r === PD.UNLOCK_ROUND) this.emit({ type: 'unlock', round: r });
      if (r >= PD.MAX_ROUND) { this.won = true; this.emit({ type: 'victory' }); }
    }

    // ----------------------------- Enemigos -------------------------------
    // Reinos 12-15 (levels.js `vidaTarde: {desde, hasta, x}`): la vida de los enemigos crece de
    // x1 en la ronda `desde` a `x` en la `hasta`, y sigue así. El comienzo no cambia (sin oro
    // todavía, cualquier extra rompía la apertura) y el final deja de ser un paseo: quien ganó la
    // Necrópolis llegó a la ronda 80 con 286 000 de oro sin gastar.
    vidaTarde() {
      const V = this.L.vidaTarde;
      if (!V) return 1;
      const r = this.curRound() || 1;
      // `inicio` (versión 9, cuarta era): lo que valen los enemigos hasta la ronda `desde` (x0.65: más
      // blandos que en los otros reinos), en vez de x1
      const a = V.inicio || 1;
      return a + (V.x - a) * Math.max(0, Math.min(1, (r - V.desde) / (V.hasta - V.desde)));
    }
    spawn(type, path, dist, hpM, tier) {
      const d = PD.ENEMIES[type];
      const boost = PD.hpBoost(this.curRound() || 1, d.boss);
      let hp = d.hp * hpM * boost;
      if (d.boss) hp = d.hp * PD.BOSS_SCALE[tier || 2] * PD.BOSS_GROW[tier || 2] * this.L.diff * boost * (this.ve >= 5 ? JEFE.vida : 1);
      const fv = this.era3 ? (d.boss ? this.mods.vidaJefe : this.mods.vidaEnem) * this.vidaTarde() : 1;   // pactos y reino
      hp *= fv;
      const shield = (d.shield || 0) * hpM * boost * fv;
      const e = {
        id: this.uid++, d, type, path, dist: Math.max(0, dist), hp, maxHp: hp, shield, maxShield: shield, shieldT: 0,
        x: 0, y: 0, a: 0, vx: 0, vy: 0, hpM, tier: tier || 0,
        slowF: 0, slowT: 0, frozenT: 0, freezeImm: 0, stunT: 0, stunImm: 0, brittleT: 0, brittle: 0, holdT: 0, pulled: 0, kb: null, rifted: false,
        burnDps: 0, burnT: 0, burnSrc: null, poisDps: 0, poisT: 0, poisSrc: null,
        burrowed: false, burrowT: d.burrow ? d.burrow.every * (0.5 + this.rnd() * 0.5) : 0,
        phased: false, phaseT: d.phase ? d.phase.every * (0.3 + this.rnd() * 0.7) : 0,
        healT: d.heal ? d.heal.every : 0, sabT: d.sabotage ? d.sabotage.every * 0.7 : 0,
        spawnT: d.spawn ? d.spawn.every * (d.boss ? jefeEsbirros(this.ve) : 1) : 0, tpT: d.teleport ? d.teleport.every : 0,
        revived: false, enraged: false, blinked: false, haste: 1, auraSlow: 0, invulnT: 0,
        corr: 0, corrT: 0, corrAmp: 0, wetT: 0, wetElec: 1.5, wetAmp: 0, liftT: 0, goldT: 0, goldMult: 1,
        hexT: 0, hexAmp: 0, hexExec: 0, hexSpread: 0, hexDps: 0, hexArmor: 0, hexReveal: false, hexSrc: null,
        lit: false, lightAmp: 0, lightPhase: false, shred: 0, blockT: 0, engaged: null,
        dead: false, leaked: false, flash: 0, wob: this.rnd() * TAU
      };
      // segunda era (sin azar para los enemigos de siempre: la partida no cambia)
      e.golpes = 0; e.eco = 0; e.sapoT = 0; e.sapoImm = 0; e.sapoAmp = 0; e.burbujaT = 0; e.burbujaImm = 0; e.burbujaAmp = 0;
      if (d.hop) e.hopT = d.hop.every * (0.5 + this.rnd() * 0.5);
      if (d.heads) e.headI = 0;
      if (d.adapt) { e.adaptDmg = {}; e.res = {}; }
      if (d.ink) e.inkT = d.ink.every * 0.6;
      if (d.grab) { e.grabT = d.grab.every * 0.5; e.agarres = []; }
      if (d.thunder) e.thT = d.thunder.every * 0.6;
      if (d.shieldAura) e.saT = 1;
      if (d.cleanse) e.clT = d.cleanse.every;
      if (d.silence) e.silT = d.silence.every * 0.5;
      if (d.cycle) { e.cicloT = d.cycle.every; e.inmune = CICLO[0]; }
      // tercera era (los relojes de sus mecánicas; azar solo para los suyos)
      if (d.raise) e.raiseT = d.raise.every * 0.6;
      if (d.root) e.raizCd = d.root.every * (0.5 + this.rnd() * 0.5);
      if (d.infect) e.infT = d.infect.every * 0.6;
      if (d.swap) e.swapT = d.swap.every;
      if (d.gust) e.gustT = d.gust.every * 0.6;
      if (d.pumpkins) e.calT = d.pumpkins.every * 0.5;
      if (d.charge) e.cargaCd = d.charge.every * 0.7;
      if (d.phylactery) { e.filI = 0; e.filas = []; }
      // cuarta era (sus relojes; solo con sus campos)
      if (d.malabares) e.malabCd = d.malabares.every * (0.4 + this.rnd() * 0.6);
      if (d.contra) e.contraT = d.contra.every * 0.5;
      if (d.clona) { e.clonaT = d.clona.every; e.clones = 0; }
      if (d.abduce) e.abduceT = d.abduce.every * 0.6;
      if (d.cuerda) e.cuerdaT = 0;
      if (d.formas) { e.forma = 'tierra'; e.formaT = d.formas.every; }
      if (d.barajar) e.barajaT = d.barajar.every * 0.6;
      if (d.roba) e.robaT = d.roba.every * 0.6;
      if (d.capitulos) e.capI = 0;
      if (d.pozo) e.pozoT = d.pozo.every * 0.4;
      if (d.rebobina) { e.rebT = d.rebobina.every; e.hist = []; e.histT = 0; }
      if (d.paradoja) e.paraT = d.paradoja.every * 0.6;
      if (this.era5) this.naceQuinta(e, d);
      e.camo = !!d.camo && !(d.boss && tier === 1);
      if (d.boss) e.name = d.name + (tier === 1 ? ' (Joven)' : tier === 3 ? ' (Furioso)' : tier === 4 ? ' (Supremo)' : '');
      posAt(this.paths[path], e.dist, tmp);
      e.x = tmp.x; e.y = tmp.y; e.a = tmp.a;
      this.enemies.push(e);
      if (d.boss) this.emit({ type: 'boss', enemy: e });
      return e;
    }

    // grandes de las rondas especiales tardías (levels.js): camuflados o acelerados; sus hijos también
    modifica(e, mod) {
      e.mod = mod;
      if (mod === 'camo') e.camo = true;
      else if (mod === 'fast') e.fast = 1.35;
    }

    // camuflado visible si la torre lo detecta, un Faro lo ilumina o una Marca del Vacío lo delata
    revealed(e) { return e.lit || (e.hexT > 0 && e.hexReveal); }
    canSee(t, e) {
      if (e.dead || e.burrowed) return false;
      if (e.huesosT > 0 && !REMATA[t.s.dtype]) return false;   // huesos: solo los ve quien puede rematarlos
      if ((e.camo || e.niebla || this.apagonT > 0) && !(e.sapoT > 0) && !t.s.camo && !this.revealed(e) && !(this.escritoT > 0)) return false;
      if (e.d.flying && t.s.noFlying) return false;
      return true;
    }
    pick(t, x, y, range, mode, exclude) {
      // Espantapájaros: las torres cerca de él tienen que dispararle (si lo ven y lo alcanzan)
      if (this.provoca) {
        let pv = null, pd = Infinity;
        for (const e of this.provoca) {
          if (e.dead || !this.canSee(t, e) || (exclude && exclude.indexOf(e) >= 0) || Math.hypot(e.x - t.x, e.y - t.y) > e.d.taunt) continue;
          const dd = Math.hypot(e.x - x, e.y - y);
          if (dd <= range + e.d.r * 0.6 && dd < pd) { pd = dd; pv = e; }
        }
        if (pv) return pv;
      }
      if (t.pintadaT > 0) mode = 'last';   // Grafitero: la torre pintada apunta al último
      let best = null, bv = -Infinity;
      const r2base = range;
      for (const e of this.enemies) {
        if (!this.canSee(t, e)) continue;
        if (exclude && exclude.indexOf(e) >= 0) continue;
        const rr = r2base + e.d.r * 0.6;
        const dx = e.x - x, dy = e.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 > rr * rr) continue;
        let v;
        const rem = this.paths[e.path].len - e.dist;
        if (mode === 'first') v = -rem;
        else if (mode === 'last') v = rem;
        else if (mode === 'close') v = -d2;
        else v = (e.d.boss ? 1e9 : 0) + e.maxHp + e.maxShield - rem * 0.001;
        if (v > bv) { bv = v; best = e; }
      }
      return best;
    }

    applySlow(e, f, dur) {
      if (e.d.slowImmune || (e.d.boss && this.ve >= 5) || e.elite) return;   // jefes (v5) y élites: no se frenan
      if (e.d.boss) f *= 0.5;
      if (f > e.slowF || e.slowT <= 0) { e.slowF = Math.max(f, e.slowT > 0 ? e.slowF : 0); e.slowT = Math.max(e.slowT, dur); }
      else if (f === e.slowF) e.slowT = Math.max(e.slowT, dur);
    }
    applyFreeze(e, dur) {
      if (e.d.freezeImmune || e.d.boss || e.freezeImm > 0 || e.elite) { this.applySlow(e, 0.6, dur); return; }
      e.frozenT = Math.max(e.frozenT, dur);
      e.freezeImm = e.frozenT + FREEZE_IMM;
    }
    // congelar/sabotear una torre; después queda inmune 2 s para evitar bloqueos en cadena
    disableTower(t, dur) {
      if (t.disImm > 0 || this.protegida(t)) return;
      t.disabledT = Math.max(t.disabledT, dur);
      t.disImm = t.disabledT + 2;
    }
    // ¿la cubre un Pararrayos? (nada la apaga, congela, ciega ni atrapa)
    protegida(t) {
      for (const r of this.towers) if (r.def.kind === 'rod' && Math.hypot(r.x - t.x, r.y - t.y) <= r.s.range) return true;
      return false;
    }
    // Choza de la Bruja: sapo (lento, sin blindaje ni camuflaje ni poderes); luego 1.5 s inmune
    sapifica(e, dur, amp) {
      if (e.dead || e.d.boss || e.sapoImm > 0 || !(dur > 0)) return;
      e.sapoT = dur; e.sapoAmp = amp || 0; e.sapoImm = dur + 1.5;
      this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.4, color: '#8ae05a', r: e.d.r });
    }
    applyStun(e, dur) {
      if (e.stunImm > 0 || e.d.sinTiempo) return;   // inmunidad breve tras un aturdimiento (evita bloqueos eternos)
      if (e.d.boss && this.ve >= 5) return;   // jefes (v5): no se frenan
      if (e.d.boss) dur *= 0.25;
      e.stunT = Math.max(e.stunT, dur);
      e.stunImm = e.stunT + 0.8;
    }
    applyBurn(e, dps, dur, src) {
      const res = e.d.resist && e.d.resist.fire !== undefined ? e.d.resist.fire : 1;
      if (res === 0 && !(src && src.s && src.s.fireFloor)) return;
      if (dps >= e.burnDps || e.burnT <= 0) { e.burnDps = dps; e.burnSrc = src; }
      e.burnT = Math.max(e.burnT, dur);
    }
    applyPoison(e, dps, dur, src) {
      if (dps >= e.poisDps || e.poisT <= 0) { e.poisDps = dps; e.poisSrc = src; }
      e.poisT = Math.max(e.poisT, dur);
    }

    damage(e, amt, dtype, src, o) {
      if (e.dead || e.burrowed || e.invulnT > 0 || amt <= 0) return 0;
      if (e.huesosT > 0 && !REMATA[dtype]) return 0;   // huesos: solo los rematan fuego, explosivo y arcano
      if (e.filas && e.filas.length && !(this.rt > this.hurryT) && e.filas.some(f => !f.dead)) return 0;   // el Liche, con su alma a salvo
      if (e.phased && dtype !== 'arcane' && !e.lightPhase) return 0;
      if (e.d.absorb === dtype) {   // Elemental de Tormenta: la electricidad lo cura
        if (e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + amt * 0.5);
        return 0;
      }
      if (e.contraOn && !(o && o.dot) && src && src.def) {   // Erudito: contrahechizo
        e.contraOn = false; e.contraT = e.d.contra.every;
        this.disableTower(src, e.d.contra.dur);
        this.fx.push({ k: 'bolt', pts: [[e.x, e.y], [src.x, src.y]], t: 0, T: 0.35, color: '#9ab4ff', w: 3 });
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.4, r0: 4, r1: e.d.r + 14, color: '#9ab4ff', w: 3 });
        return 0;
      }
      let m = e.d.resist && e.d.resist[dtype] !== undefined ? e.d.resist[dtype] : 1;
      if (this.era5) { m *= this.golpeQuinta(e, dtype, src, o); if (m === 0) return 0; }
      if (e.inmune && FAMILIA[dtype] === e.inmune) m *= 0.15;   // Mecatitán
      if (e.res && e.res[dtype]) m *= e.res[dtype];             // Autómata adaptado
      if (e.d.frontShield && src && src.x !== undefined) {       // Templario: de frente casi nada
        const vx = src.x - e.x, vy = src.y - e.y, l = Math.hypot(vx, vy) || 1;
        if ((Math.cos(e.a) * vx + Math.sin(e.a) * vy) / l > 0.3) m *= e.d.frontShield;
      }
      if (dtype === 'fire' && o && o.fireFloor && m < o.fireFloor) m = o.fireFloor;
      if (e.wetT > 0) {
        // mojado: pierde la protección contra el fuego y conduce la electricidad
        if (dtype === 'fire' && m < 1) m = 1;
        else if (dtype === 'elec') m *= e.wetElec;
        else if (dtype === 'ice') m *= 1.3;
      }
      if (this.escritoT > 0 && m < 1) m = 1;   // Todo Está Escrito (Lumen): sin resistencias
      let dmg = amt * m;
      if (dmg <= 0) return 0;
      const dot = o && o.dot;
      if (!dot && e.brittleT > 0) dmg += e.brittle * Math.max(m, 0.3);
      if (e.d.boss && o && o.bossMult) dmg *= o.bossMult;
      if (o && o.armorMult && e.d.armor) dmg *= o.armorMult;
      let arm = e.d.armor || 0;
      if (e.d.shellHits && e.golpes >= e.d.shellHits) arm = 0;   // caparazón roto
      if (e.sapoT > 0) arm = 0;
      if (e.raizT > 0) arm += e.d.root.armor;   // Enredadera con raíces
      if (e.forma === 'tierra') arm += e.d.formas.armor;   // Emperador Dragón en tierra
      if (e.elite) arm += 5;   // Legión de Élite
      if (e.arm5) arm += e.arm5;   // quinta era: bola del Erizo, hielo del Ciervo, invierno
      if (!dot) e.golpes++;
      const armor = Math.max(0, arm - e.corr - (e.hexT > 0 ? e.hexArmor : 0) - e.shred);
      if (armor > 0 && !dot && dtype !== 'arcane' && dtype !== 'fire' && dtype !== 'poison') {
        const ap = this.escritoT > 0 ? 1 : Math.min(1, (o && o.ap) || 0);
        dmg = Math.max(dmg * 0.15, dmg - armor * (1 - ap));
      }
      // vulnerabilidades: maldición, corrosión, luz del faro y agua salada
      const amp = (e.hexT > 0 ? e.hexAmp : 0) + e.corr * e.corrAmp + e.lightAmp + (e.wetT > 0 ? e.wetAmp : 0) + (e.sapoT > 0 ? e.sapoAmp : 0) + (e.burbujaT > 0 ? e.burbujaAmp : 0);
      if (amp > 0) dmg *= 1 + amp;
      if (this.era4) {
        const amp4 = (e.edad || 0) + (this.escritoT > 0 ? this.escritoAmp : 0)   // Cronos y Lumen
          + (e.telaHasta > this.rt ? e.telaAmp : 0);                          // Hilo Pegajoso (Telar de Ámbar)
        if (amp4 > 0) dmg *= 1 + amp4;
        if (e.falangeOn) dmg *= 1 - e.d.falange.f;   // Guerreros de Terracota en formación
      }
      if (e.campo > 0) dmg *= 1 - e.campo;   // campo de fuerza del Mecatitán
      if (e.d.maxHit && !dot) dmg = Math.min(dmg, e.maxHp * e.d.maxHit);   // Prisma Viviente
      if (this.ley === 'cristal' && !dot) dmg = Math.min(dmg, Math.max(CRISTAL.minimo, e.maxHp * (e.d.boss ? CRISTAL.jefe : CRISTAL.tope)));
      let dealt = 0;
      if (e.shield > 0) {
        const sm = (o && o.shieldMult) || 1;
        const sd = dmg * sm;
        if (sd >= e.shield) { dealt += e.shield; dmg -= e.shield / sm; e.shield = 0; this.snd('shield', e.x); }
        else { e.shield -= sd; dealt += sd; dmg = 0; }
        e.shieldT = 0;
      }
      if (dmg > 0) { e.hp -= dmg; dealt += dmg; }
      // ejecución (Condena / Guadaña de la Muerte): nunca a jefes
      if (e.hp > 0 && !e.d.boss) {
        const ex = Math.max(e.hexT > 0 ? e.hexExec : 0, (o && o.exec) || 0);
        if (ex && e.hp < e.maxHp * ex) {
          dealt += e.hp; e.hp = 0;
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.4, r0: 4, r1: e.d.r + 16, color: '#d08bff', w: 3 });
        }
      }
      e.flash = 0.06;
      if (src) src.dealt += dealt;
      if (!(o && o.noEco)) e.eco += dealt;   // lo que repite el Campanario
      if (e.d.adapt && dealt > 0) this.adapta(e, dtype, dealt);
      if (e.d.blink && !e.blinked && e.hp > 0) {
        e.blinked = true;
        this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.4, color: '#f3d9a4' });
        this.snd('teleport', e.x);
        e.dist = Math.min(this.paths[e.path].len - 30, e.dist + e.d.blink.dist);
      }
      if (e.d.rise || this.ley === 'purga') e.ultimo = dtype;
      if (e.d.mirror && !e.desdoblado && e.hp > 0 && e.hp < e.maxHp * e.d.mirror) this.desdobla(e);
      if (this.era4) {
        // el tiempo detenido: lo recibido se cobra al volver (cobra)
        if ((e.paradoT > 0 || e.cobraT > 0) && !(o && o.noAcum)) e.paradoAcum += dealt;
        // Eco del Pasado: cada golpe le suma recarga a la torre que lo dio
        if (e.d.pesado && src && src.def && !(o && o.dot) && src.cdT !== undefined) src.cdT = Math.min(3, src.cdT + e.d.pesado);
        // Meteorito: lo explosivo lo parte en dos, una vez
        if (e.d.fragmenta && dtype === 'explosive' && !e.partido && e.hp > 0) this.fragmenta(e);
      }
      if (this.era5) this.trasGolpeQuinta(e, dealt, dtype, src, o);
      if (e.hp <= 0) this.kill(e, src);
      return dealt;
    }
    // Reflejo: al bajar de la mitad aparece una copia con la vida que le queda
    desdobla(e) {
      e.desdoblado = true;
      const c = this.spawn(e.type, e.path, Math.max(0, e.dist - 16), e.hpM);
      c.desdoblado = true; c.copia = true; c.hp = e.hp; c.maxHp = e.maxHp;
      c.slowF = e.slowF; c.slowT = e.slowT; c.pulled = e.pulled; c.kb = e.kb ? { ...e.kb } : null; c.rifted = e.rifted;
      if (e.mod) this.modifica(c, e.mod);
      this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.5, r0: 4, r1: e.d.r + 20, color: '#c8e8ff', w: 3 });
      this.snd('teleport', e.x);
    }
    // lo que multiplica el oro de un enemigo en la tercera era (pactos, eventos, dorados)
    oroDe(e) {
      if (e.falso || e.d.ilusion) return 0;
      let m = this.mods.oro;
      const ev = this.evento && this.evento.id;
      if (ev === 'lunaSangre') m *= 1.6; else if (ev === 'bendicion') m *= 1.25;
      if (e.dorado) m *= 8;
      if (e.clon) m *= 0.25;
      if (e.flota) m *= 0.25;   // la flota de la cuarta era (y sus hijos): si pagara entero, más flota sería más oro
      if (e.elite) m *= 2;
      if (e.fus > 1) m *= e.fus;   // Gomitas pegadas: el oro de todas
      return m;
    }
    // al caer (tercera era): carga el Poder del Reino y queda en la lista de caídos (Nigromante,
    // Noche de los Muertos)
    alCaer(e) {
      const d = e.d;
      if (!e.falso && !d.ilusion) this.energia = Math.min(PD.ENERGIA_MAX, this.energia + (d.boss ? 25 : d.big ? 4 : d.minor ? 0.4 : 1) * this.mods.energia);
      if (d.boss || d.big || e.zombi || e.falso || d.ilusion) return;
      const c = { type: e.type, path: e.path, dist: e.dist, x: e.x, y: e.y, t: this.time, hpM: e.hpM };
      this.caidos.push(c);
      if (this.caidos.length > 40) this.caidos.shift();
      if (this.evento && this.evento.id === 'muertos' && this.rnd() < 0.25) this.alzar.push({ ...c, espera: 1.5 });
    }
    // un caído que vuelve como zombi (con esa parte de su vida); los zombis no vuelven dos veces
    levanta(c, f) {
      const z = this.spawn(c.type, c.path, c.dist, c.hpM);
      z.zombi = true; z.hp = z.maxHp * f;
      this.fx.push({ k: 'puff', x: c.x, y: c.y, t: 0, T: 0.5, color: '#7affb0', r: z.d.r * 1.3 });
      return z;
    }

    adapta(e, dtype, dealt) {
      const A = e.d.adapt;
      e.adaptDmg[dtype] = (e.adaptDmg[dtype] || 0) + dealt;
      if (e.res[dtype] || Object.keys(e.res).length >= A.max || e.adaptDmg[dtype] < e.maxHp * A.after) return;
      e.res[dtype] = A.res;
      this.fx.push({ k: 'text', x: e.x, y: e.y - 18, t: 0, T: 1.2, text: '⚙ adaptado', color: '#5ad1ff' });
    }

    kill(e, src) {
      if (e.dead) return;
      if (e.d.twins && !e.split) { this.parte(e); return; }
      // Esqueleto: se queda en huesos y se levanta (salvo que lo remate fuego, explosivo o arcano)
      const rise = e.d.rise || (this.ley === 'purga' && !e.d.boss && !e.d.big && !e.zombi && !e.falso && !e.d.ilusion && !e.copia ? PURGA : null);
      if (rise && !e.risen && !REMATA[e.ultimo]) {
        e.risen = true; e.huesosT = rise.dur; e.hp = e.maxHp * rise.hp;
        e.burnT = 0; e.poisT = 0; e.slowT = 0; e.slowF = 0;
        if (e.engaged) this.release(e);
        this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.4, color: '#e8e0c8', r: e.d.r });
        this.snd('golemHit', e.x);
        return;
      }
      if (e.d.revive && !e.revived) {
        e.revived = true; e.hp = e.maxHp * 0.5; e.invulnT = 1.5;
        e.burnT = 0; e.poisT = 0;
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 1, r0: 10, r1: 120, color: '#ffb347', w: 6 });
        this.emit({ type: 'revive', enemy: e });
        this.snd('revive', e.x);
        return;
      }
      e.dead = true;
      this.stats.kills++;
      const cur = this.curRound() || 1;
      this.money += e.d.bounty * PD.incomeMult(cur) * (e.goldT > 0 ? e.goldMult : 1) * (this.era3 ? this.oroDe(e) : 1);
      const d = e.d;
      if (this.era3) this.alCaer(e);
      if (this.era4) this.alCaerCuarta(e, src);
      if (this.era5) this.caeQuinta(e, src);
      if (e.engaged) this.release(e);
      if (e.hexT > 0 && e.hexSpread) {
        // Plaga: la maldición salta a los enemigos más cercanos
        const near = this.enemies.filter(o => !o.dead && o !== e && !(o.hexT > 1) && Math.hypot(o.x - e.x, o.y - e.y) < 110)
          .sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, e.hexSpread);
        for (const o of near) {
          this.curse(o, e.hexSrc, e.hexT + 1);
          this.fx.push({ k: 'bolt', pts: [[e.x, e.y], [o.x, o.y]], t: 0, T: 0.25, color: '#c07bff', w: 2 });
        }
      }
      if (d.children) {
        let k = 0;
        for (const [c, n] of d.children) for (let i = 0; i < n; i++) {
          const ch = this.spawn(c, e.path, e.dist - k * 9 + 4, e.hpM);
          ch.slowF = e.slowF * 0.5; ch.slowT = e.slowT;
          ch.pulled = e.pulled; ch.kb = e.kb ? { ...e.kb } : null; ch.rifted = e.rifted;   // el retroceso ya gastado se hereda
          if (e.mod) this.modifica(ch, e.mod);
          if (e.flota) ch.flota = true;
          k++;
        }
      }
      if (d.ward) {
        const W2 = d.ward;
        for (const o of this.enemies) if (!o.dead && o !== e && !o.d.boss && Math.hypot(o.x - e.x, o.y - e.y) < W2.radius) o.invulnT = Math.max(o.invulnT, W2.dur);
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 8, r1: W2.radius, color: '#ffe08a', w: 4 });
      }
      if (e.agarres) this.suelta(e);
      if (d.deathSpores) {
        // Seta: las torres de alrededor atacan a la mitad de velocidad un rato
        for (const t of this.towers) if (Math.hypot(t.x - e.x, t.y - e.y) < d.deathSpores.radius && !this.protegida(t)) t.esporaT = Math.max(t.esporaT || 0, d.deathSpores.dur);
        this.fx.push({ k: 'splash', x: e.x, y: e.y, t: 0, T: 0.9, r: d.deathSpores.radius, color: '#d85aa8' });
        this.snd('acidHit', e.x);
      }
      if (d.deathFreeze) {
        for (const t of this.towers) if (Math.hypot(t.x - e.x, t.y - e.y) < d.deathFreeze.radius) this.disableTower(t, d.deathFreeze.dur);
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 10, r1: d.deathFreeze.radius, color: '#dff4ff', w: 5 });
        this.snd('freezeBurst', e.x);
      }
      if (e.burnT > 0 && e.burnSrc && e.burnSrc.s && e.burnSrc.s.napalm) {
        const src2 = e.burnSrc, bd = e.burnDps;
        this.grid.query(e.x, e.y, 70, o => { if (!o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 70) this.applyBurn(o, bd, 2.5, src2); });
        this.fx.push({ k: 'boom', x: e.x, y: e.y, t: 0, T: 0.35, r: 55, color: '#ff7a2f' });
      }
      this.fx.push({ k: 'pop', x: e.x, y: e.y, t: 0, T: d.boss ? 1.2 : 0.5, r: d.r, color: d.color, big: !!(d.big || d.boss) });
      this.snd(d.boss ? 'bossDeath' : d.big ? 'bigPop' : 'pop', e.x);
      if (d.boss) this.emit({ type: 'bossDown', enemy: e });
    }

    leak(e) {
      e.dead = true; e.leaked = true;
      if (e.engaged) this.release(e);
      this.stats.leaked++;
      // un grande que se escapa quita mucho, pero nunca más del 60 % de las vidas del reino de
      // un golpe (con la escalera de tanques, un Titán perdido eran 90 vidas: fin de la partida)
      let l = e.d.boss ? PD.BOSS_LEAK[e.tier || 2] : Math.min(e.d._leak, Math.ceil(this.L.lives * (this.L.fugaMax || 0.6)));   // fugaMax: versión 9, cuarta era
      if (this.era3) l = e.falso ? 1 : e.d.boss ? l : Math.max(1, Math.ceil(l * (e.fus || 1) * this.mods.fuga));
      this.lives -= l;
      if (e.agarres) this.suelta(e);
      if (e.d.steal && this.money > 0) {
        const robo = Math.floor(this.money * e.d.steal);
        this.money -= robo;
        this.fx.push({ k: 'text', x: Math.min(W - 40, e.x), y: e.y - 20, t: 0, T: 1.5, text: '−' + robo + ' oro', color: '#ffd84d' });
        this.emit({ type: 'robo', amount: robo });
      }
      this.emit({ type: 'leak', amount: l });
      this.snd('leak', e.x);
      if (this.lives <= 0) {
        this.lives = 0;
        if (!this.over) { this.over = true; this.emit({ type: 'gameover' }); }
      }
    }

    updateEnemies(dt) {
      const cur = this.curRound() || 1;
      const sm = PD.speedMult(cur);
      const hurry = this.rt > (this.hurryT || 1e9);
      const list = this.enemies;
      // auras
      for (const e of list) { e.haste = 1; e.auraSlow = 0; e.lit = false; e.lightAmp = 0; e.lightPhase = false; e.shred = 0; e.niebla = false; e.campo = 0; }
      if (this.era3) this.aurasTercera(list);
      if (this.era4) this.aurasCuarta(list, dt);
      // auras de los héroes: quitar blindaje (Dunas) y daño recibido (Dunas, Vacío; suma como la luz del faro)
      for (const t of this.towers) if (t.def.hero && t.disabledT <= 0 && (t.s.shredAura || t.s.ampAura || t.s.goldAura || t.s.purgeAura)) {
        const s = t.s, R = (s.goldAura || s.purgeAura) ? s.range : s.aura || s.range;
        for (const e of list) if (!e.dead && Math.abs(e.x - t.x) < R + 30 && Math.hypot(e.x - t.x, e.y - t.y) < R + e.d.r * 0.5) {
          if (s.shredAura) e.shred = Math.max(e.shred, s.shredAura);
          if (s.ampAura) e.lightAmp = Math.max(e.lightAmp, s.ampAura * (e.d.boss ? 0.5 : 1));
          if (s.goldAura) { e.goldT = Math.max(e.goldT, 0.1); e.goldMult = Math.max(e.goldMult, s.goldAura); }   // Morgana
          if (s.purgeAura) { e.lit = true; if (!e.d.boss && e.invulnT > 0) e.invulnT = 0; }                     // Solenne
        }
      }
      // niebla (Bruma) y campo de fuerza (Mecatitán): sobre los aliados que los rodean
      for (const e of list) {
        if (e.dead || !(e.d.fogAura || e.d.field) || e.sapoT > 0) continue;
        const R = e.d.fogAura || e.d.field.radius;
        for (const o of list) if (o !== e && !o.dead && Math.abs(o.x - e.x) < R && Math.hypot(o.x - e.x, o.y - e.y) < R) {
          if (e.d.fogAura) o.niebla = true;
          else o.campo = Math.max(o.campo, e.d.field.f);
        }
      }
      // Faro Boreal: ilumina (revela camuflados), debilita y puede anular fases
      for (const t of this.towers) if (t.def.kind === 'beacon' && t.disabledT <= 0) {
        const s = t.s, R = s.range;
        for (const e of list) if (!e.dead && Math.abs(e.x - t.x) < R + 20 && Math.hypot(e.x - t.x, e.y - t.y) < R + e.d.r * 0.5) {
          e.lit = true;
          if (s.lightAmp) e.lightAmp = Math.max(e.lightAmp, s.lightAmp * (e.d.boss ? 0.5 : 1));
          if (s.lightPhase) e.lightPhase = true;
        }
      }
      for (const e of list) {
        if (e.dead || !e.d.haste) continue;
        const h = e.d.haste;
        for (const o of list) if (o !== e && !o.dead && Math.abs(o.x - e.x) < h.radius && Math.hypot(o.x - e.x, o.y - e.y) < h.radius) o.haste = Math.max(o.haste, h.mult);
      }
      for (const t of this.towers) if (t.s.slowAura && t.disabledT <= 0) {
        const r = t.s.range;
        for (const e of list) if (!e.dead && Math.hypot(e.x - t.x, e.y - t.y) < r + e.d.r * 0.5) e.auraSlow = Math.max(e.auraSlow, t.s.slowAura);
      }
      for (const e of list) {
        if (e.dead) continue;
        const d = e.d;
        e.flash -= dt;
        if (e.eco > 0) e.eco *= Math.max(0, 1 - dt / 2.5);
        if (e.sapoImm > 0) e.sapoImm -= dt;
        if (e.sapoT > 0) e.sapoT -= dt;
        if (e.burbujaImm > 0) e.burbujaImm -= dt;
        if (e.burbujaT > 0) { e.burbujaT -= dt; if (e.burbujaT <= 0) this.revienta(e); }
        if (e.piedraT > 0) { e.piedraT -= dt; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * d.stone.heal * dt / d.stone.dur); }
        const mudo = e.sapoT > 0 || e.callado || e.calladoT > 0;   // un sapo (o un silenciado) no usa sus poderes
        if (e.invulnT > 0) e.invulnT -= dt;
        if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowF = 0; }
        if (e.frozenT > 0) e.frozenT -= dt;
        if (e.freezeImm > 0) e.freezeImm -= dt;
        if (e.stunT > 0) e.stunT -= dt;
        if (e.stunImm > 0) e.stunImm -= dt;
        if (e.healCd > 0) e.healCd -= dt;
        if (e.wetT > 0) e.wetT -= dt;
        if (e.liftT > 0) e.liftT -= dt;
        if (e.goldT > 0) e.goldT -= dt;
        if (e.corrT > 0) { e.corrT -= dt; if (e.corrT <= 0) e.corr = 0; }
        if (e.hexT > 0) {
          e.hexT -= dt;
          if (e.hexDps) { this.damage(e, e.hexDps * dt, 'arcane', e.hexSrc, { dot: true }); if (e.dead) continue; }
        }
        if (e.brittleT > 0) e.brittleT -= dt;
        if (e.holdT > 0) e.holdT -= dt;
        // DoTs
        if (e.burnT > 0) {
          e.burnT -= dt;
          const ff = e.burnSrc && e.burnSrc.s ? e.burnSrc.s.fireFloor : 0;
          this.damage(e, e.burnDps * dt, 'fire', e.burnSrc, { dot: true, fireFloor: ff });
          if (e.dead) continue;
        }
        if (e.poisT > 0) {
          e.poisT -= dt;
          this.damage(e, e.poisDps * dt, 'poison', e.poisSrc, { dot: true });
          if (e.dead) continue;
        }
        if (d.regen && e.poisT <= 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * d.regen * dt);
        if (e.maxShield > 0 && e.shield < e.maxShield) {
          e.shieldT += dt;
          if (e.shieldT > 3) e.shield = Math.min(e.maxShield, e.shield + e.maxShield * 0.5 * dt);
        }
        if (d.burrow && !mudo) {
          e.burrowT -= dt;
          if (e.burrowT <= 0) {
            e.burrowed = !e.burrowed;
            e.burrowT = e.burrowed ? d.burrow.dur : d.burrow.every;
            this.fx.push({ k: 'dust', x: e.x, y: e.y, t: 0, T: 0.5, r: d.r * 1.6 });
          }
        }
        if (d.phase && !mudo) {
          e.phaseT -= dt;
          if (e.phaseT <= 0) { e.phased = !e.phased; e.phaseT = e.phased ? d.phase.dur : d.phase.every; }
        }
        if (d.heal && !mudo) {
          e.healT -= dt;
          if (e.healT <= 0) {
            e.healT = d.heal.every;
            const R = d.heal.radius;
            // las curas no se acumulan: cada enemigo recibe como mucho una cada 2.5 s
            for (const o of list) if (!o.dead && !o.d.boss && !(o.healCd > 0) && Math.hypot(o.x - e.x, o.y - e.y) < R) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * d.heal.pct); o.healCd = 2.5; }
            this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 6, r1: R, color: '#5dff8a', w: 3 });
            this.snd('heal', e.x);
          }
        }
        if (d.sabotage && !e.burrowed && !mudo) {
          e.sabT -= dt;
          if (e.sabT <= 0) {
            e.sabT = d.sabotage.every;
            const R = d.sabotage.radius;
            for (const t of this.towers) if (Math.hypot(t.x - e.x, t.y - e.y) < R) this.disableTower(t, d.sabotage.dur);
            this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.7, r0: 8, r1: R, color: d.boss && this.li === 2 ? '#bfe6ff' : '#b47cff', w: 4 });
            this.snd('sabotage', e.x);
          }
        }
        if (d.spawn) {
          e.spawnT -= dt;
          if (e.spawnT <= 0) {
            e.spawnT = d.spawn.every * (d.boss ? jefeEsbirros(this.ve) : 1);
            const hpM = PD.hpMult(this.L, cur);
            for (let i = 0; i < d.spawn.n; i++) this.spawn(d.spawn.type, e.path, e.dist - 20 - i * 14, hpM);
          }
        }
        if (d.teleport) {
          e.tpT -= dt;
          if (e.tpT <= 0) {
            e.tpT = d.teleport.every;
            this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.6, color: '#8a5bff', r: d.r * 1.5 });
            this.snd('teleport', e.x);
            e.dist = Math.min(this.paths[e.path].len - 60, e.dist + d.teleport.dist);
          }
        }
        if (d.enrage && !e.enraged && e.hp < e.maxHp * d.enrage.below) e.enraged = true;
        if (this.segundaEra(e, d, dt, mudo, cur)) continue;
        if (this.era3 && this.terceraEra(e, d, dt, mudo, cur, hurry)) continue;
        if (this.era4 && this.cuartaEra(e, d, dt, mudo, cur, hurry)) continue;
        if (this.era5 && this.enemigoQuinta(e, e.d, dt, mudo, cur, hurry)) continue;
        // movimiento
        let sp = 0;
        const vel = d.speed * sm * (e.fast || 1) * (this.era3 ? this.velTercera(e, hurry) : 1) * (d.boss ? jefeVel(this.ve) : 1);
        const cc5 = this.ve >= 5 && CC.nuevo, jefe5 = d.boss && this.ve >= 5;
        if (hurry && !cc5) { sp = vel; if (e.engaged) this.release(e); }   // ronda eterna: los rezagados avanzan sin frenos
        else {
          if (e.frozenT <= 0 && e.stunT <= 0) {
            sp = vel * (1 - e.slowF) * e.haste;
            if (e.auraSlow && !d.slowImmune && !jefe5) sp *= 1 - e.auraSlow * (d.boss ? 0.5 : 1);
            if (e.burrowed) sp *= d.burrow ? d.burrow.speed : d.hop.speed;
            if (e.sapoT > 0) sp *= 0.5;
            if (e.piedraT > 0 || e.burbujaT > 0 || e.paradoT > 0) sp = 0;
            if (e.enraged) sp *= d.enrage.mult;
            if (e.holdT > 0 && !jefe5) sp *= d.boss ? 0.4 : 0.05;
            if (sp > 0 && this.blocked(e, dt)) sp = 0;
          }
          // v5: pasada la ronda, el control se suelta de a poco (ccF) en vez de cortarse
          if (cc5) {
            const f = this.ccF();
            if (f < 1) { sp = vel * (e.enraged ? d.enrage.mult : 1) * (1 - f) + sp * f; if (f <= 0.5 && e.engaged) this.release(e); }
          }
        }
        e.dist += sp * dt;
        const path = this.paths[e.path];
        if (e.dist >= path.len) { this.leak(e); continue; }
        const ox = e.x, oy = e.y;
        posAt(path, e.dist, tmp);
        e.x = tmp.x; e.y = tmp.y; e.a = tmp.a;
        if (dt > 0) {
          const jx = (e.x - ox) / dt, jy = (e.y - oy) / dt;
          if (Math.abs(jx) < 600 && Math.abs(jy) < 600) { e.vx = jx; e.vy = jy; }
        }
      }
    }

    // ---- las mecánicas de los enemigos de la segunda era (solo con sus campos) ----
    // Devuelve true si el enemigo dejó de existir (el Eclipse que se parte).
    segundaEra(e, d, dt, mudo, cur) {
      if (d.hop) {
        e.hopT -= dt;
        if (e.hopping && e.hopT <= 0) { e.hopping = false; e.burrowed = false; e.hopT = d.hop.every; this.fx.push({ k: 'dust', x: e.x, y: e.y, t: 0, T: 0.4, r: d.r * 1.3 }); }
        else if (!e.hopping && e.hopT <= 0 && !mudo && !e.burrowed) { e.hopping = true; e.burrowed = true; e.hopT = d.hop.dur; if (e.engaged) this.release(e); }
      }
      if (d.stone && !e.stoned && !mudo && e.hp < e.maxHp * d.stone.below) {
        e.stoned = true; e.piedraT = d.stone.dur; e.invulnT = Math.max(e.invulnT, d.stone.dur);
        this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.5, color: '#a8acb4', r: d.r * 1.4 });
        this.snd('golemHit', e.x);
      }
      if (d.regenFuego && e.burnT <= 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * d.regenFuego * dt);
      if (d.heads) {
        const H2 = d.heads;
        while (e.headI < H2.at.length && e.hp < e.maxHp * H2.at[e.headI]) {
          e.headI++;
          const hpM = PD.hpMult(this.L, cur);
          for (let i = 0; i < H2.n; i++) this.spawn(H2.type, e.path, e.dist - 10 - i * 16, hpM);
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.7, r0: 10, r1: 90, color: '#c8ff5a', w: 5 });
          this.emit({ type: 'heads', enemy: e });
          this.snd('revive', e.x);
        }
      }
      if (d.twins && !e.split && e.hp < e.maxHp * 0.5) { this.parte(e); return true; }
      if (d.ink && !mudo) {
        e.inkT -= dt;
        if (e.inkT <= 0) {
          e.inkT = d.ink.every;
          for (const t of this.towers) if (Math.hypot(t.x - e.x, t.y - e.y) < d.ink.radius && !this.protegida(t)) t.tintaT = Math.max(t.tintaT || 0, d.ink.dur);
          this.fx.push({ k: 'splash', x: e.x, y: e.y, t: 0, T: 0.8, r: d.ink.radius, color: '#2a1040' });
          this.snd('acidHit', e.x);
        }
      }
      if (d.thunder) {
        e.thT -= dt;
        if (e.thT <= 0) {
          e.thT = d.thunder.every;
          const cands = this.towers.filter(t => !(t.disImm > 0) && !this.protegida(t)).sort((a, b) => b.spent - a.spent || a.id - b.id).slice(0, d.thunder.n);
          for (const t of cands) {
            this.disableTower(t, d.thunder.dur);
            this.fx.push({ k: 'bolt', pts: [[t.x + 30, -10], [t.x - 10, t.y * 0.5], [t.x, t.y]], t: 0, T: 0.4, color: '#fff27a', w: 5 });
          }
          if (cands.length) { this.fx.push({ k: 'flashscreen', t: 0, T: 0.3, color: 'rgba(255,250,200,' }); this.snd('zapBig', e.x); }
        }
      }
      if (d.grab) {
        if (e.agarres.length && e.agarres.some(a => e.hp <= a.hp || a.t.disabledT <= 0)) this.suelta(e, true);
        e.grabT -= dt;
        if (e.grabT <= 0 && !e.burrowed) {
          e.grabT = d.grab.every;
          const libres = this.towers.filter(t => !(t.disImm > 0) && !(t.disabledT > 0) && !this.protegida(t))
            .sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y) || a.id - b.id).slice(0, d.grab.n);
          for (const t of libres) {
            this.disableTower(t, d.grab.dur);
            e.agarres.push({ t, hp: e.hp - e.maxHp * d.grab.hp });
            this.fx.push({ k: 'bolt', pts: [[e.x, e.y], [(e.x + t.x) / 2 + 20, (e.y + t.y) / 2 - 20], [t.x, t.y]], t: 0, T: 0.6, color: '#c060ff', w: 6 });
          }
          if (libres.length) this.snd('gravity', e.x);
        }
      }
      if (d.shieldAura && !mudo) {
        e.saT -= dt;
        if (e.saT <= 0) {
          e.saT = d.shieldAura.every;
          const R = d.shieldAura.radius;
          for (const o of this.enemies) if (!o.dead && o !== e && !o.d.boss && Math.hypot(o.x - e.x, o.y - e.y) < R) {
            const v = o.maxHp * d.shieldAura.pct;
            if (o.maxShield === 0) o.escudoDado = true;   // escudo regalado: no se recarga solo
            o.maxShield = Math.max(o.maxShield, v); o.shield = Math.max(o.shield, v);
          }
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 6, r1: R, color: '#7cc4ff', w: 3 });
        }
      }
      if (d.cleanse && !mudo) {
        e.clT -= dt;
        if (e.clT <= 0) {
          e.clT = d.cleanse.every;
          const R = d.cleanse.radius;
          for (const o of this.enemies) if (!o.dead && Math.hypot(o.x - e.x, o.y - e.y) < R) {
            o.slowT = 0; o.slowF = 0; o.burnT = 0; o.poisT = 0; o.hexT = 0; o.corr = 0; o.corrT = 0; o.wetT = 0; o.brittleT = 0;
            o.sapoT = 0; o.frozenT = 0; o.burbujaT = 0;
          }
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 6, r1: R, color: '#fff6c0', w: 4 });
          this.snd('heal', e.x);
        }
      }
      if (d.silence) {
        e.silT -= dt;
        if (e.silT <= 0) {
          e.silT = d.silence.every;
          for (const t of this.towers) if (t.s.ability && Math.hypot(t.x - e.x, t.y - e.y) < d.silence.radius) t.abilityCd = Math.max(t.abilityCd, 10);
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.8, r0: 10, r1: d.silence.radius, color: '#ffcf4d', w: 6 });
          this.snd('sabotage', e.x);
        }
      }
      if (d.cycle) {
        e.cicloT -= dt;
        if (e.cicloT <= 0) {
          e.cicloT = d.cycle.every;
          e.inmune = CICLO[(CICLO.indexOf(e.inmune) + 1) % CICLO.length];
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: d.r, r1: d.r + 30, color: e.inmune === 'fisico' ? '#d8dee6' : e.inmune === 'magia' ? '#c07bff' : '#ff8a3d', w: 5 });
          this.emit({ type: 'ciclo', enemy: e });
        }
      }
      return false;
    }
    // Kraken: suelta las torres que atrapó (todas al morir o escaparse; si no, las que ya pagó)
    suelta(e, soloPagadas) {
      const quedan = [];
      for (const a of e.agarres) {
        if (!soloPagadas || e.hp <= a.hp || a.t.disabledT <= 0) a.t.disabledT = 0;
        else quedan.push(a);
      }
      e.agarres = quedan;
    }
    // Eclipse: a la mitad de su vida (o si cae de golpe) se parte en el Sol y la Luna
    parte(e) {
      e.split = true; e.dead = true;
      if (e.agarres) this.suelta(e);
      const hpM = PD.hpMult(this.L, this.curRound() || 1);
      e.d.twins.forEach((id, i) => {
        const g = this.spawn(id, e.path, e.dist - i * 30, hpM, e.tier);
        g.hp = g.maxHp = e.maxHp * 0.32;
        g.name = this.L.boss === e.type ? g.d.name + (e.name ? e.name.slice(e.d.name.length) : '') : g.d.name;
      });
      this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 1, r0: 10, r1: 160, color: '#ffcf4d', w: 8 });
      this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(255,220,140,' });
      this.emit({ type: 'split', enemy: e });
      this.snd('bossDeath', e.x);
    }
    // Cañón de Burbujas: atrapa (o frena a los grandes) a los que toca la burbuja
    atrapa(e0, t, x, y) {
      const s = t.s, list = [];
      if (s.trapR) this.grid.query(x, y, s.trapR + 40, o => { if (!o.dead && Math.hypot(o.x - x, o.y - y) < s.trapR + o.d.r * 0.5) list.push(o); });
      else list.push(e0);
      for (const e of list) {
        if (e.dead) continue;
        if (s.wetDur) { e.wetT = Math.max(e.wetT, s.wetDur); }
        if (e.d.boss) { this.applySlow(e, 0.3, 1); continue; }
        const dur = e.d.big ? s.trapBig || 0 : s.trapDur;
        if (!dur) { this.applySlow(e, 0.4, 1.5); continue; }
        if (e.burbujaImm > 0) continue;
        e.burbujaT = dur; e.burbujaImm = dur + 1; e.burbujaAmp = s.trapAmp || 0; e.burbujaPop = s.popDmg || 0; e.burbujaSrc = t;
        if (e.engaged) this.release(e);
      }
    }
    revienta(e) {
      this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.35, r0: e.d.r, r1: e.d.r + 18, color: '#bff4ff', w: 3 });
      if (e.burbujaPop && e.burbujaSrc) {
        const pop = e.burbujaPop * PD.hpMult(this.L, this.curRound() || 1) * 0.6;
        this.explode(e.x, e.y, 46, pop, 'phys', e.burbujaSrc, { ap: 1 });
        this.snd('boomSmall', e.x);
      }
    }

    // ------------------------------- Torres --------------------------------
    fireProjectile(t, x, y, ang, o) {
      const sp = o.speed || 500;
      this.projs.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: o.life || 1.2, r: o.r || 4,
        dmg: o.dmg, dtype: o.dtype || 'phys', pierce: o.pierce || 1, hit: [], src: t, kind: o.kind || 'thorn',
        opt: o.opt || {}, poison: o.poison, splash: o.splash, homing: o.homing, target: o.target, noFlying: o.noFlying, ang
      });
    }
    aim(t, e, speed) {
      const d = Math.hypot(e.x - t.x, e.y - t.y);
      const time = d / speed;
      return Math.atan2(e.y + e.vy * time - t.y, e.x + e.vx * time - t.x);
    }
    inRange(t, range, fn) {
      for (const e of this.enemies) {
        if (e.dead || e.burrowed) continue;
        const rr = range + e.d.r * 0.6;
        const dx = e.x - t.x, dy = e.y - t.y;
        if (dx * dx + dy * dy <= rr * rr) fn(e);
      }
    }
    anyInRange(t, range) {
      for (const e of this.enemies) {
        if (e.dead || e.burrowed) continue;
        const rr = range + e.d.r * 0.6;
        const dx = e.x - t.x, dy = e.y - t.y;
        if (dx * dx + dy * dy <= rr * rr) return true;
      }
      return false;
    }
    explode(x, y, radius, dmg, dtype, src, o, opts) {
      const hitsFlying = opts && opts.hitsFlying;
      this.grid.query(x, y, radius + 44, e => {
        if (e.dead || (e.d.flying && !hitsFlying)) return;
        if (Math.hypot(e.x - x, e.y - y) > radius + e.d.r * 0.5) return;
        this.damage(e, dmg, dtype, src, o);
        if (opts) {
          if (opts.slow) this.applySlow(e, opts.slow, opts.slowDur || 1.5);
          if (opts.stun) this.applyStun(e, opts.stun);
          if (opts.freeze) this.applyFreeze(e, opts.freeze);
        }
      });
    }

    updateTowers(dt) {
      const rm = this.wardrum > 0 ? 2 : 1;
      // nivel de peligro para las habilidades automáticas
      let n = 0, maxProg = 0, boss = false;
      for (const e of this.enemies) {
        if (e.dead) continue;
        n++;
        const pr = e.dist / this.paths[e.path].len;
        if (pr > maxProg) maxProg = pr;
        if (e.d.boss) boss = true;
      }
      this.threat = { n, maxProg, boss };
      if (this.towers.some(t => t.def.kind === 'pilon')) this.enlazaPilones();
      for (const t of this.towers) {
        const s = t.s;
        if (t.flash > 0) t.flash -= dt;
        if (t.flameOn > 0) t.flameOn -= dt;
        if (this.active && t.abilityCd > 0) t.abilityCd -= dt;
        if (t.disImm > 0) t.disImm -= dt;
        if (t.disabledT > 0) { t.disabledT -= dt; t.beams.length = 0; continue; }
        if (s.ability) this.autoAbility(t);
        const kind = t.def.kind;
        // segunda era: Sobrecarga de Ada (x2) y la tinta del Pulpo (alcance x0.55 mientras dura)
        let rmT = t.sobreT > 0 ? rm * 2 : rm;
        if (t.sobreT > 0) t.sobreT -= dt;
        // tercera era: esporas (x0.5), Viento a Favor (x1.2); niebla y vendaval acortan el alcance
        let rf = 1;
        if (this.era3) {
          if (t.esporaT > 0) { t.esporaT -= dt; rmT *= 0.5; }
          if (this.evento && this.evento.id === 'viento') rmT *= 1.2;
          if (!SIN_TINTA[kind] && (this.vendavalT > 0 || (this.evento && this.evento.id === 'niebla')) && !this.protegida(t)) {
            if (this.vendavalT > 0) rf *= 1 - this.vendavalF;
            if (this.evento && this.evento.id === 'niebla') rf *= 0.8;
          }
          // cuarta era: el Códice les roba el saber y la Paradoja de Aion las frena (x0.5 cada una)
          if (t.robadoT > 0) { t.robadoT -= dt; rmT *= 0.5; }
          if (t.paradojaT > 0) { t.paradojaT -= dt; rmT *= 0.5; }
          if (this.era5) { rmT *= this.ritmoQuinta(t, dt); rf *= this.mu.alcance; }
        }
        const tdt = dt * rmT;
        const r0 = s.range, ciega = t.tintaT > 0 && !SIN_TINTA[kind];
        if (t.tintaT > 0) t.tintaT -= dt;
        if (ciega) s.range = r0 * 0.55;
        if (rf !== 1) s.range *= rf;
        switch (kind) {
          case 'projectile': this.tProjectile(t, s, tdt); break;
          case 'pulse': this.tPulse(t, s, tdt); break;
          case 'chain': this.tChain(t, s, tdt); break;
          case 'mortar': this.tMortar(t, s, tdt); break;
          case 'beam': this.tBeam(t, s, dt, rmT); break;
          case 'hive': this.tHive(t, s, dt, rmT); break;
          case 'gravity': this.tGravity(t, s, tdt); break;
          case 'sniper': this.tSniper(t, s, tdt); break;
          case 'mines': this.tMines(t, s, tdt); break;
          case 'flame': this.tFlame(t, s, tdt); break;
          case 'boomerang': this.tBoomerang(t, s, tdt); break;
          case 'barrier': this.tBarrier(t, s, tdt); break;
          case 'barracks': this.tBarracks(t, s, tdt); break;
          case 'saw': this.tSaw(t, s, tdt); break;
          case 'acid': this.tAcid(t, s, tdt); break;
          case 'beacon': this.tBeacon(t, s, tdt); break;
          case 'rail': this.tRail(t, s, tdt); break;
          case 'geyser': this.tGeyser(t, s, tdt); break;
          case 'hex': this.tHex(t, s, tdt); break;
          case 'blades': this.tBlades(t, s, tdt); break;
          case 'hero': this.tHero(t, s, tdt); break;
          case 'frog': this.tFrog(t, s, tdt); break;
          case 'rod': this.tRod(t, s, tdt); break;
          case 'bubble': this.tBubble(t, s, tdt); break;
          case 'disint': this.tDisint(t, s, dt, rmT); break;
          case 'bell': this.tBell(t, s, tdt); break;
          case 'jade': case 'luck': this.tProjectile(t, s, tdt); break;
          case 'tome': this.tTome(t, s, tdt); break;
          case 'orbital': this.tOrbital(t, s, dt, rmT); break;
          case 'crono': this.tCrono(t, s, tdt); break;
          case 'telar': this.tTelar(t, s, tdt); break;
          case 'yunque': this.tYunque(t, s, tdt); break;
          case 'pilon': this.tPilon(t, s, dt, rmT); break;
          default: if (this.era5) this.torreQuinta(t, s, tdt);
        }
        if (ciega || rf !== 1) s.range = r0;
      }
    }
    tProjectile(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const base = this.aim(t, e, s.projSpeed);
      t.ang = base;
      const o = { ap: s.armorPierce, bossMult: s.bossMult };
      if (s.frogChance) { o.frogChance = s.frogChance; o.frogDur = s.frogDur; }
      if (s.jadePct) o.jade = true;                    // Pagoda de Jade y Kaito: marcan
      if (s.suerteCrit !== undefined) o.suerte = true; // Ruleta del Payaso: cada golpe tira la ruleta
      const common = { speed: s.projSpeed, dmg: s.dmg, pierce: s.pierce, dtype: s.dtype, life: (s.range + 60) / s.projSpeed, opt: o, kind: s.spear ? 'spear' : s.jadePct ? 'jadeDart' : o.suerte ? 'card' : 'thorn', r: s.spear ? 9 : 4 };
      if (s.poisonDps) common.poison = [s.poisonDps, s.poisonDur];
      if (s.radial) {
        t.spin += 0.37;
        for (let i = 0; i < s.count; i++) this.fireProjectile(t, t.x, t.y, t.spin + i * TAU / s.count, common);
      } else {
        for (let i = 0; i < s.count; i++) this.fireProjectile(t, t.x, t.y, base + (i - (s.count - 1) / 2) * s.spread, common);
      }
      t.flash = 0.08;
      this.snd(s.spear ? 'spear' : 'thorn', t.x);
      t.cdT = s.cd;
    }
    tPulse(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT <= 0) {
        if (this.anyInRange(t, s.range)) {
          const o = { ap: s.armorPierce };
          this.inRange(t, s.range, e => {
            this.damage(e, s.dmg, 'ice', t, o);
            if (e.dead) return;
            if (!(e.d.resist && e.d.resist.ice === 0)) {
              this.applySlow(e, s.slow, s.slowDur);
              if (s.freezeChance && this.rnd() < s.freezeChance) this.applyFreeze(e, s.freezeDur);
              if (s.brittle) { e.brittleT = 3; e.brittle = Math.max(e.brittle, s.brittle); }
            }
          });
          this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.45, r0: 10, r1: s.range, color: '#bfefff', w: 3 });
          this.snd('frost', t.x);
          t.cdT = s.cd;
        } else t.cdT = 0;
      }
      if (s.shardDmg) {
        t.shT -= dt;
        if (t.shT <= 0) {
          const e = this.pick(t, t.x, t.y, s.range + 40, 'first');
          if (e) {
            const a = this.aim(t, e, 600);
            t.ang = a;
            this.snd('shard', t.x);
            this.fireProjectile(t, t.x, t.y, a, { speed: 600, dmg: s.shardDmg, pierce: 3, dtype: 'ice', life: 0.6, kind: 'shard', r: 5, opt: { ap: s.armorPierce } });
            t.shT = s.shardCd;
          } else t.shT = 0;
        }
      }
    }
    tChain(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      t.ang = Math.atan2(e.y - t.y, e.x - t.x);
      const hits = [e];
      let cur = e;
      for (let j = 0; j < s.jumps; j++) {
        let best = null, bd = s.chainRange;
        this.grid.query(cur.x, cur.y, s.chainRange, o => {
          if (o.dead || hits.indexOf(o) >= 0) return;
          const dd = Math.hypot(o.x - cur.x, o.y - cur.y);
          if (dd < bd) { bd = dd; best = o; }
        });
        if (!best) break;
        hits.push(best); cur = best;
      }
      const pts = [[t.x, t.y - 10]];
      const o = { shieldMult: s.shieldMult, ap: s.armorPierce };
      for (const h of hits) {
        pts.push([h.x, h.y]);
        this.damage(h, s.dmg, 'elec', t, o);
        if (s.stun && !h.dead) this.applyStun(h, s.stun);
      }
      this.fx.push({ k: 'bolt', pts, t: 0, T: 0.15, color: '#fff27a', w: s.dmg > 20 ? 4 : 2 });
      this.snd('zap', t.x);
      t.shots++;
      if (s.pulseEvery && t.shots % s.pulseEvery === 0) {
        this.inRange(t, s.range, h => this.damage(h, s.pulseDmg, 'elec', t, o));
        this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.35, r0: 10, r1: s.range, color: '#fff27a', w: 4 });
        this.snd('zapBig', t.x);
      }
      t.flash = 0.1;
      t.cdT = s.cd;
    }
    tMortar(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const T = 0.7;
      const tx = e.x + e.vx * T, ty = e.y + e.vy * T;
      t.ang = Math.atan2(ty - t.y, tx - t.x);
      const shells = s.shells || 1;
      for (let k = 0; k < shells; k++) {
        const ox = k ? (this.rnd() - 0.5) * 70 : 0, oy = k ? (this.rnd() - 0.5) * 70 : 0;
        this.shells.push({ x0: t.x, y0: t.y, x1: tx + ox, y1: ty + oy, t: 0, T: T + k * 0.08, src: t, dmg: s.dmg, radius: s.radius, cluster: s.cluster || 0, mini: false });
      }
      t.flash = 0.12;
      this.snd('mortar', t.x);
      t.cdT = s.cd;
    }
    landShell(sh) {
      if (sh.yunque) { this.landYunque(sh); return; }
      if (sh.cohete) { this.caeCohete(sh); return; }
      if (sh.calabaza) {   // calabaza del Jinete: apaga la torre a la que cae
        if (this.towers.indexOf(sh.torre) >= 0) this.disableTower(sh.torre, sh.dur);
        this.fx.push({ k: 'boom', x: sh.x1, y: sh.y1, t: 0, T: 0.5, r: 34, color: '#ff7a1a' });
        this.snd('boomSmall', sh.x1);
        return;
      }
      if (sh.estrella) {   // Lluvia de Estrellas: daña a los enemigos y apaga las torres de al lado
        const cur = this.curRound() || 1, k = PD.hpMult(this.L, cur) * PD.hpBoost(cur, false);
        this.explode(sh.x1, sh.y1, sh.radius, 25 * k, 'explosive', null, { ap: 1 }, { hitsFlying: true });
        for (const t of this.towers) if (Math.hypot(t.x - sh.x1, t.y - sh.y1) < 45 + t.def.size && !this.protegida(t)) this.disableTower(t, 2);
        this.fx.push({ k: 'boom', x: sh.x1, y: sh.y1, t: 0, T: 0.6, r: sh.radius, color: '#ffd84d' });
        this.snd('boom', sh.x1);
        return;
      }
      const t = sh.src, s = t.s;
      if (sh.acid) { this.landAcid(sh); return; }
      if (sh.sun) { this.landSun(sh); return; }
      if (sh.frog) { this.landFrog(sh); return; }
      if (sh.meteor) {
        this.explode(sh.x1, sh.y1, sh.radius, sh.dmg, 'explosive', t, { ap: 1 }, { hitsFlying: true, stun: 0.5 });
        this.fx.push({ k: 'boom', x: sh.x1, y: sh.y1, t: 0, T: 0.6, r: sh.radius, color: '#ff8a3d' });
        this.snd('boom', sh.x1);
        return;
      }
      const o = { ap: s.armorPierce };
      const opts = { slow: s.slow, slowDur: s.slowDur, stun: s.stun, freeze: sh.freeze };
      this.explode(sh.x1, sh.y1, sh.radius, sh.dmg, 'explosive', t, o, opts);
      this.fx.push({ k: 'boom', x: sh.x1, y: sh.y1, t: 0, T: 0.35, r: sh.radius, color: sh.freeze ? '#bfefff' : '#ffb35c' });
      this.snd(sh.mini ? 'boomSmall' : 'boom', sh.x1);
      if (!sh.mini && !sh.mine && s.puddleDps) this.puddles.push({ x: sh.x1, y: sh.y1, r: sh.radius * 0.8, dps: s.puddleDps, t: s.puddleDur, T: s.puddleDur, src: t });
      if (sh.cluster) for (let i = 0; i < sh.cluster; i++) {
        const a = this.rnd() * TAU, d = 25 + this.rnd() * 35;
        this.shells.push({ x0: sh.x1, y0: sh.y1, x1: sh.x1 + Math.cos(a) * d, y1: sh.y1 + Math.sin(a) * d, t: 0, T: 0.25 + this.rnd() * 0.15, src: t, dmg: sh.dmg * 0.5, radius: 30, cluster: 0, mini: true, freeze: sh.freeze, mine: sh.mine });
      }
    }
    tBeam(t, s, dt, rm) {
      const prev = t.beams;
      const keep = [];
      for (const b of prev) {
        const e = b.e;
        if (!e.dead && this.canSee(t, e) && Math.hypot(e.x - t.x, e.y - t.y) <= s.range + e.d.r * 0.6) keep.push(b);
      }
      while (keep.length > s.beams) keep.pop();
      while (keep.length < s.beams) {
        const e = this.pick(t, t.x, t.y, s.range, t.mode, keep.map(b => b.e));
        if (!e) break;
        keep.push({ e, ramp: 1 });
        this.snd('beam', t.x);
      }
      t.beams = keep;
      if (!keep.length) return;
      const o = { bossMult: s.bossMult, dot: true };
      for (const b of keep) {
        b.ramp = Math.min(s.rampMax, b.ramp + (s.rampMax - 1) * dt / s.rampTime);
        const dmg = s.dps * b.ramp * rm * dt;
        const e = b.e;
        if (s.line) {
          const a = Math.atan2(e.y - t.y, e.x - t.x);
          const ex = t.x + Math.cos(a) * s.range * 1.4, ey = t.y + Math.sin(a) * s.range * 1.4;
          b.ex = ex; b.ey = ey;
          for (const o2 of this.enemies) {
            if (o2.dead || o2.burrowed || o2 === e) continue;
            if (distSeg(o2.x, o2.y, t.x, t.y, ex, ey) < o2.d.r + 6) this.damage(o2, dmg * 0.6, 'arcane', t, o);
          }
        } else { b.ex = e.x; b.ey = e.y; }
        this.damage(e, dmg, 'arcane', t, o);
      }
      t.ang = Math.atan2(keep[0].e.y - t.y, keep[0].e.x - t.x);
    }
    tHive(t, s, dt, rm) {
      while (t.drones.length < s.drones) {
        const i = t.drones.length;
        t.drones.push({ ang: i * TAU / Math.max(1, s.drones) + this.rnd(), x: t.x, y: t.y, cdT: this.rnd() * 0.5, state: 0, tx: 0, ty: 0, kamiT: (s.kamiEvery || 5) * this.rnd(), respawn: 0 });
      }
      if (t.drones.length > s.drones) t.drones.length = s.drones;
      const orbitR = Math.min(s.range * 0.55, 90);
      for (let i = 0; i < t.drones.length; i++) {
        const dr = t.drones[i];
        if (dr.state === 2) { dr.respawn -= dt; if (dr.respawn <= 0) { dr.state = 0; dr.x = t.x; dr.y = t.y; } continue; }
        if (dr.state === 1) {
          const dx = dr.tx - dr.x, dy = dr.ty - dr.y, dd = Math.hypot(dx, dy);
          const step = 460 * dt;
          if (dd <= step) {
            this.explode(dr.tx, dr.ty, s.kamiRadius, s.kamikaze, 'explosive', t, { ap: 0.5 }, { hitsFlying: true });
            this.fx.push({ k: 'boom', x: dr.tx, y: dr.ty, t: 0, T: 0.3, r: s.kamiRadius, color: '#ffd84d' });
            this.snd('boomSmall', dr.tx);
            dr.state = 2; dr.respawn = 1.4; dr.kamiT = s.kamiEvery;
          } else { dr.x += dx / dd * step; dr.y += dy / dd * step; }
          continue;
        }
        dr.ang += dt * (i % 2 ? -1.3 : 1.1);
        const rr = orbitR * (0.75 + 0.25 * Math.sin(this.time * 1.7 + i));
        const gx = t.x + Math.cos(dr.ang) * rr, gy = t.y + Math.sin(dr.ang) * rr;
        dr.x += (gx - dr.x) * Math.min(1, dt * 6); dr.y += (gy - dr.y) * Math.min(1, dt * 6);
        dr.cdT -= dt * rm;
        if (s.kamikaze) dr.kamiT -= dt * rm;
        if (dr.cdT <= 0 || (s.kamikaze && dr.kamiT <= 0)) {
          const e = this.pick(t, dr.x, dr.y, s.droneRange, t.mode);
          if (!e) { dr.cdT = 0; continue; }
          if (s.kamikaze && dr.kamiT <= 0) { dr.state = 1; dr.tx = e.x; dr.ty = e.y; continue; }
          const a = this.aim({ x: dr.x, y: dr.y }, e, 650);
          this.snd('drone', dr.x);
          this.fireProjectile(t, dr.x, dr.y, a, { speed: 650, dmg: s.droneDmg, pierce: s.pierce, dtype: s.dtype, life: 0.4, kind: s.dtype === 'arcane' ? 'laser' : 'dart', r: 3, opt: { ap: s.armorPierce } });
          dr.cdT = s.droneCd;
        }
      }
      if (s.mothership) {
        if (!t.ship) t.ship = { ang: 0, x: t.x, y: t.y, cdT: 0 };
        const sh = t.ship;
        sh.ang += dt * 0.6;
        sh.x = t.x + Math.cos(sh.ang) * 34; sh.y = t.y + Math.sin(sh.ang) * 20 - 18;
        sh.cdT -= dt * rm;
        if (sh.cdT <= 0) {
          const e = this.pick(t, sh.x, sh.y, s.range * 1.6, 'strong');
          if (e) {
            const a = Math.atan2(e.y - sh.y, e.x - sh.x);
            this.snd('missile', sh.x);
            this.fireProjectile(t, sh.x, sh.y, a, { speed: 380, dmg: 60 * (s.droneDmg / 2), dtype: 'explosive', life: 2.5, kind: 'missile', r: 6, homing: true, target: e, splash: 55, opt: { ap: 1 } });
            sh.cdT = 0.8;
          } else sh.cdT = 0;
        }
      } else t.ship = null;
    }
    tGravity(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      if (!this.anyInRange(t, s.range)) { t.cdT = 0; return; }
      const o = { armorMult: s.armorMult };
      this.inRange(t, s.range, e => {
        // retroceso con tope por torre (retrocede): la gravedad frena, pero nunca bloquea una ronda para siempre
        this.retrocede(e, e.d.boss ? (s.bossPull ? s.pull * s.bossPull : 0) : s.pull, t);
        this.damage(e, s.dmg, s.dtype, t, o);
        if (s.stun && !e.dead) this.applyStun(e, s.stun);
      });
      this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.5, r0: s.range, r1: 8, color: '#b48cff', w: 4 });
      this.snd('gravity', t.x);
      t.flash = 0.2;
      t.cdT = s.cd;
    }
    tSniper(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      t.ang = Math.atan2(e.y - t.y, e.x - t.x);
      const o = { ap: s.armorPierce, bossMult: s.bossMult, shieldMult: s.shieldMult, exec: s.exec };
      const pts = [[t.x + Math.cos(t.ang) * 16, t.y + Math.sin(t.ang) * 16], [e.x, e.y]];
      const hit = [e];
      this.damage(e, s.dmg, s.dtype, t, o);
      let cur = e;
      for (let b = 0; b < (s.bounces || 0); b++) {
        let best = null, bd = 140;
        this.grid.query(cur.x, cur.y, 140, q => {
          if (q.dead || hit.indexOf(q) >= 0 || (q.camo && !s.camo)) return;
          const dd = Math.hypot(q.x - cur.x, q.y - cur.y);
          if (dd < bd) { bd = dd; best = q; }
        });
        if (!best) break;
        hit.push(best); pts.push([best.x, best.y]);
        this.damage(best, s.dmg, s.dtype, t, o);
        cur = best;
      }
      this.fx.push({ k: 'tracer', pts, t: 0, T: 0.12, color: s.dtype === 'arcane' ? '#b9a8ff' : '#fff6c9' });
      this.snd(s.dtype === 'arcane' ? 'sniperArc' : 'sniper', t.x);
      t.flash = 0.08;
      t.cdT = s.cd;
    }
    mineSpots(t) {
      if (t.spots && t.spotsRange === t.s.range) return t.spots;
      const spots = [];
      for (const p of this.paths) {
        for (let d = 0; d < p.len; d += 8) {
          posAt(p, d, tmp);
          if (Math.hypot(tmp.x - t.x, tmp.y - t.y) < t.s.range && tmp.x > 0 && tmp.x < W && tmp.y > 0 && tmp.y < H) spots.push([tmp.x, tmp.y, tmp.a]);
        }
      }
      t.spots = spots; t.spotsRange = t.s.range;
      return spots;
    }
    tMines(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      if (t.mineCount >= s.maxMines) { t.cdT = 0; return; }
      const spots = this.mineSpots(t);
      if (!spots.length) { t.cdT = 1; return; }
      const sp = spots[Math.floor(this.rnd() * spots.length)];
      const off = (this.rnd() - 0.5) * 22;
      const mx = sp[0] + Math.cos(sp[2] + Math.PI / 2) * off, my = sp[1] + Math.sin(sp[2] + Math.PI / 2) * off;
      this.mines.push({ x: t.x, y: t.y, tx: mx, ty: my, fly: 0, src: t, armed: false });
      t.mineCount++;
      this.snd('mineSet', t.x);
      t.cdT = s.cd;
    }
    updateMines(dt) {
      const out = [];
      for (const m of this.mines) {
        if (!m.armed) {
          m.fly += dt * 2.5;
          if (m.fly >= 1) { m.armed = true; m.x = m.tx; m.y = m.ty; }
          out.push(m); continue;
        }
        let trig = false;
        this.grid.query(m.x, m.y, 50, e => {
          if (e.dead || e.d.flying) return;
          if (Math.hypot(e.x - m.x, e.y - m.y) < 10 + e.d.r) { trig = true; return true; }
        });
        if (trig) {
          const t = m.src, s = t.s;
          this.explode(m.x, m.y, s.mineRadius, s.mineDmg, 'explosive', t, { ap: s.armorPierce }, { stun: s.stun, freeze: s.mineFreeze });
          this.fx.push({ k: 'boom', x: m.x, y: m.y, t: 0, T: 0.35, r: s.mineRadius, color: s.mineFreeze ? '#bfefff' : '#ff8a5c' });
          this.snd(s.mineRadius > 60 ? 'boom' : 'boomSmall', m.x);
          if (s.mineCluster) for (let i = 0; i < s.mineCluster; i++) {
            const a = this.rnd() * TAU, d = 20 + this.rnd() * 30;
            this.shells.push({ x0: m.x, y0: m.y, x1: m.x + Math.cos(a) * d, y1: m.y + Math.sin(a) * d, t: 0, T: 0.2 + this.rnd() * 0.15, src: t, dmg: s.mineDmg * 0.5, radius: 28, cluster: 0, mini: true, mine: true, freeze: s.mineFreeze });
          }
          t.mineCount = Math.max(0, t.mineCount - 1);
        } else out.push(m);
      }
      this.mines = out;
    }
    tFlame(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const a = Math.atan2(e.y - t.y, e.x - t.x);
      t.ang = a; t.flameOn = 0.2;
      this.snd('flame', t.x);
      const o = { fireFloor: s.fireFloor };
      this.inRange(t, s.range, q => {
        let da = Math.atan2(q.y - t.y, q.x - t.x) - a;
        while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        const near = Math.hypot(q.x - t.x, q.y - t.y) < 22;
        if (Math.abs(da) > s.cone && !near) return;
        this.damage(q, s.dmg, 'fire', t, o);
        if (!q.dead) this.applyBurn(q, s.burnDps, s.burnDur, t);
      });
      t.cdT = s.cd;
    }

    // ======================= DEFENSAS DE REINO =======================
    // puntos del camino dentro del alcance, con su recorrido (cacheado por alcance)
    pathSpots(t) {
      if (t.pspots && t.pspotsRange === t.s.range) return t.pspots;
      const out = [];
      this.paths.forEach((p, pi) => {
        for (let d = 0; d < p.len; d += 8) {
          posAt(p, d, tmp);
          if (Math.hypot(tmp.x - t.x, tmp.y - t.y) < t.s.range && tmp.x > 0 && tmp.x < W && tmp.y > 0 && tmp.y < H)
            out.push({ x: tmp.x, y: tmp.y, a: tmp.a, pi, d, prog: d / p.len });
        }
      });
      t.pspots = out; t.pspotsRange = t.s.range;
      return out;
    }
    // empuje hacia atrás de la torre `src` (igual que la gravedad: frena, nunca bloquea para siempre)
    push(e, amt, src) { this.retrocede(e, e.d.boss ? amt * 0.25 : amt, src); }
    // cuánto rinde el control (frenos y empujes): 1 durante la ronda; pasada la «ronda eterna»
    // (hurryT), en la versión 5 baja en CC.rampa s hasta CC.piso; en la 4, a cero de golpe
    ccF() {
      const x = this.rt - (this.hurryT || 1e9);
      if (x <= 0) return 1;
      if (this.ve < 5 || !CC.nuevo) return 0;
      return Math.max(CC.piso, 1 - x / CC.rampa);
    }
    // todo retroceso pasa por aquí: rinde menos con lo que ya empujaron otras (KB_SUAVE), gasta del
    // tope de esa torre para ese enemigo (KB_TORRE × topeX) y devuelve cuánto retrocedió
    retrocede(e, want, src, topeX) {
      if (!(want > 0)) return 0;
      const id = src ? src.id : -1, usado = (e.kb && e.kb[id]) || 0;
      const suave = KB_SUAVE(e), otras = Math.max(0, e.pulled - usado);
      let back;
      if (this.ve >= 5 && CC.nuevo) {
        // v5: sin tope en seco; cada torre rinde menos cuanto más empujó a este enemigo, en curva
        const K = KB_TORRE(e) * (topeX || 1), f = CC.kbPiso + (1 - CC.kbPiso) * Math.exp(-usado / K);
        back = Math.min(want * suave / (suave + otras) * f * this.ccF(), e.dist);
      } else back = Math.min(want * suave / (suave + otras), KB_TORRE(e) * (topeX || 1) - usado, e.dist);
      if (!(back > 0)) return 0;
      e.dist -= back; e.pulled += back;
      (e.kb || (e.kb = {}))[id] = usado + back;
      return back;
    }

    // ---- Cazador de Bumeranes: golpea a la ida y a la vuelta ----
    tBoomerang(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const ang = Math.atan2(e.y - t.y, e.x - t.x);
      const D = Math.min(s.range + 15, Math.hypot(e.x - t.x, e.y - t.y) + 25);
      t.ang = ang;
      for (let i = 0; i < s.count; i++) {
        const wd = D * (i === 2 ? 0.16 : 0.5);
        const T = (Math.PI * (D + wd) / 2) / s.rangSpeed;
        this.rangs.push({
          src: t, ox: t.x, oy: t.y, x: t.x, y: t.y, ang, D, wd, side: i % 2 ? -1 : 1, u: 0, T, rot: 0,
          dmg: s.dmg, pierce: s.pierce, hitA: [], hitB: [], push: s.push || 0, big: !!s.big, opt: { ap: s.armorPierce, bossMult: s.bossMult }
        });
      }
      t.flash = 0.1;
      this.snd('rang', t.x);
      t.cdT = s.cd;
    }
    updateRangs(dt) {
      if (!this.rangs.length) return;
      const out = [];
      for (const b of this.rangs) {
        b.u += dt / b.T; b.rot += dt * 16;
        if (b.u >= 1) continue;
        const ph = b.u * TAU, c = Math.cos(b.ang), sn = Math.sin(b.ang);
        const lx = b.D / 2 * (1 - Math.cos(ph)), ly = b.side * b.wd / 2 * Math.sin(ph);
        b.x = b.ox + lx * c - ly * sn; b.y = b.oy + lx * sn + ly * c;
        if (b.pierce > 0) {
          const hit = b.u < 0.5 ? b.hitA : b.hitB, R = b.big ? 14 : 9;
          this.grid.query(b.x, b.y, R + 46, e => {
            if (b.pierce <= 0) return true;
            if (e.dead || hit.indexOf(e.id) >= 0) return;
            if (Math.hypot(e.x - b.x, e.y - b.y) > R + e.d.r) return;
            hit.push(e.id); b.pierce -= e.d.boss ? 4 : 1;
            this.damage(e, b.dmg, 'phys', b.src, b.opt);
            if (b.push && !e.dead) this.push(e, b.push, b.src);
          });
        }
        out.push(b);
      }
      this.rangs = out;
    }

    // ---- Guardabosques: murallas de raíces que detienen el avance ----
    tBarrier(t, s, dt) {
      if (!this.active) return;
      t.cdT -= dt;
      if (t.cdT > 0) return;
      let mine = 0;
      for (const w of this.walls) if (w.src === t) mine++;
      if (mine >= s.maxWalls) { t.cdT = 0.3; return; }
      const spots = this.pathSpots(t);
      if (!spots.length) { t.cdT = 1; return; }
      let best = null;
      for (const sp of spots) {
        if (best && sp.prog <= best.prog) continue;
        let ok = true;
        for (const w of this.walls) if (Math.abs(w.x - sp.x) < 44 && Math.hypot(w.x - sp.x, w.y - sp.y) < 44) { ok = false; break; }
        if (!ok) continue;
        // nunca brota encima de un enemigo (quedaría atrapado dentro)
        let busy = false;
        this.grid.query(sp.x, sp.y, 60, e => { if (!e.dead && Math.hypot(e.x - sp.x, e.y - sp.y) < e.d.r + 18) { busy = true; return true; } });
        if (!busy) best = sp;
      }
      if (!best) { t.cdT = 0.4; return; }
      this.walls.push({ src: t, x: best.x, y: best.y, a: best.a, r: 15, hp: s.wallHp, maxHp: s.wallHp, life: s.wallLife, T: s.wallLife, grow: 0, held: 0 });
      this.snd('roots', best.x);
      t.flash = 0.2;
      t.cdT = s.cd;
    }
    updateWalls(dt) {
      if (!this.walls.length) return;
      const out = [];
      for (const w of this.walls) {
        w.grow = Math.min(1, w.grow + dt * 3);
        w.life -= dt;
        if (w.hp > 0 && w.life > 0) { out.push(w); continue; }
        const s = w.src.s;
        this.fx.push({ k: 'puff', x: w.x, y: w.y, t: 0, T: 0.5, color: '#8a6a32', r: 16 });
        if (w.hp <= 0) {
          this.snd('rootsBreak', w.x);
          if (s.sap) {
            this.grid.query(w.x, w.y, 80, e => { if (!e.dead && Math.hypot(e.x - w.x, e.y - w.y) < 62) { this.applySlow(e, 0.5, 2); this.applyPoison(e, s.sap, 3, w.src); } });
            this.fx.push({ k: 'ring', x: w.x, y: w.y, t: 0, T: 0.45, r0: 6, r1: 62, color: '#b8f060', w: 3 });
          }
        }
      }
      this.walls = out;
    }
    // ¿está detenido este enemigo por una muralla o un gólem? (cada enemigo solo puede ser frenado blockCap s en total)
    blocked(e, dt) {
      const d = e.d;
      if (d.flying || e.burrowed) return false;
      if (e.engaged) {
        const g = e.engaged;
        if (g.dead) { e.engaged = null; return false; }
        e.blockT += dt;
        if (e.blockT > (d.boss ? g.src.s.bossBlock || 0 : g.src.s.blockCap)) { this.release(e); return false; }
        return true;
      }
      for (const w of this.walls) {
        if (w.hp <= 0) continue;
        const dx = e.x - w.x, dy = e.y - w.y, rr = w.r + d.r;
        if (dx * dx + dy * dy > rr * rr) continue;
        const s = w.src.s;
        if (d.boss) {
          if (!s.bossHold || w.held >= s.bossHold) { w.hp = 0; continue; }   // los jefes la arrasan
          w.held += dt;
        } else {
          if (e.blockT >= s.blockCap) continue;
          e.blockT += dt;
        }
        w.hp -= chew(e) * dt;
        if (s.thornDps) this.damage(e, s.thornDps * dt, 'phys', w.src, { dot: true });
        return true;
      }
      return false;
    }
    release(e) {
      const g = e.engaged;
      e.engaged = null;
      if (g) g.engaged = g.engaged.filter(o => o !== e);
    }

    // ---- Forja de Gólems: soldados que bloquean y golpean ----
    tBarracks(t, s, dt) {
      if (!t.rally || t.rallyRange !== s.range) {
        const spots = this.pathSpots(t).slice().sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y));
        const pts = [];
        for (const sp of spots) { if (pts.every(p => Math.hypot(p.x - sp.x, p.y - sp.y) > 30)) pts.push(sp); if (pts.length >= 8) break; }
        t.rally = pts; t.rallyRange = s.range;
      }
      if (!t.rally.length) return;
      if (t.forgeT === undefined) t.forgeT = 0;
      const mine = this.golems.filter(g => g.src === t && !g.dead);
      if (mine.length < s.golems) {
        t.forgeT -= dt;
        if (t.forgeT <= 0) {
          const used = mine.map(g => g.slot);
          let slot = 0; while (used.indexOf(slot) >= 0) slot++;
          const rp = t.rally[slot % t.rally.length], k = Math.floor(slot / t.rally.length);
          const g = { src: t, slot, x: t.x, y: t.y, hx: rp.x + k * 9, hy: rp.y - k * 7, hp: s.golemHp, maxHp: s.golemHp, engaged: [], atkT: 0.3, dead: false, face: 1, swing: 0, wob: this.rnd() * 6 };
          this.golems.push(g); mine.push(g);
          this.snd('forge', t.x);
          t.flash = 0.3;
          t.forgeT = 0.8;
        }
      }
      const o = { ap: s.armorPierce };
      for (const g of mine) {
        g.maxHp = s.golemHp;
        if (g.swing > 0) g.swing -= dt;
        g.engaged = g.engaged.filter(e => !e.dead && e.engaged === g);
        if (!g.engaged.length) {
          const dx = g.hx - g.x, dy = g.hy - g.y, dd = Math.hypot(dx, dy);
          if (dd > 1) { const st = Math.min(dd, 75 * dt); g.x += dx / dd * st; g.y += dy / dd * st; g.face = dx >= 0 ? 1 : -1; }
          g.hp = Math.min(g.maxHp, g.hp + g.maxHp * 0.12 * dt);   // se recompone si no lucha
        }
        if (g.engaged.length < s.block) {
          this.grid.query(g.x, g.y, 50, e => {
            if (g.engaged.length >= s.block) return true;
            if (e.dead || e.engaged || e.d.flying || e.burrowed) return;
            if (e.d.boss ? !s.bossBlock : e.blockT >= s.blockCap) return;
            if (e.d.boss && e.blockT >= s.bossBlock) return;
            if (Math.hypot(e.x - g.x, e.y - g.y) > 11 + e.d.r) return;
            e.engaged = g; g.engaged.push(e);
            g.face = e.x >= g.x ? 1 : -1;
          });
        }
        if (!g.engaged.length) continue;
        let ch = 0;
        for (const e of g.engaged) ch += chew(e);
        g.hp -= ch * dt;
        if (s.golemBurn) for (const e of g.engaged) this.applyBurn(e, s.golemBurn, 1, t);
        g.atkT -= dt;
        if (g.atkT <= 0) {
          g.atkT = 0.6; g.swing = 0.22;
          if (s.golemSplash) this.grid.query(g.x, g.y, 70, e => { if (!e.dead && !e.d.flying && Math.hypot(e.x - g.x, e.y - g.y) < 26 + e.d.r) this.damage(e, s.golemDmg, 'phys', t, o); });
          else this.damage(g.engaged[0], s.golemDmg, 'phys', t, o);
          this.snd('golemHit', g.x);
        }
        if (g.hp <= 0) this.golemDie(g);
      }
    }
    golemDie(g, silent) {
      if (g.dead) return;
      g.dead = true;
      for (const e of g.engaged) if (e.engaged === g) e.engaged = null;
      g.engaged = [];
      if (silent) return;
      const t = g.src, s = t.s;
      this.fx.push({ k: 'puff', x: g.x, y: g.y, t: 0, T: 0.5, color: '#ff8a3d', r: 14 });
      if (s.golemBoom) {
        this.explode(g.x, g.y, 62, s.golemBoom, 'explosive', t, { ap: 1 });
        this.fx.push({ k: 'boom', x: g.x, y: g.y, t: 0, T: 0.4, r: 62, color: '#ff7a2f' });
        this.snd('boomSmall', g.x);
      }
      t.forgeT = Math.max(t.forgeT || 0, s.golemCd);
    }

    // ---- Taller de Sierras: sierras que ruedan contra la corriente ----
    tSaw(t, s, dt) {
      if (t.sawQ > 0) { t.sawQT -= dt; if (t.sawQT <= 0) { this.launchSaw(t, s); t.sawQ--; t.sawQT = 0.22; } }
      t.cdT -= dt;
      if (t.cdT > 0) return;
      let any = false;
      this.inRange(t, s.range + 90, e => { if (!e.d.flying) any = true; });
      if (!any) { t.cdT = 0; return; }
      this.launchSaw(t, s);
      t.sawQ = s.saws - 1; t.sawQT = 0.22;
      t.cdT = s.cd;
    }
    launchSaw(t, s) {
      const spots = this.pathSpots(t);
      if (!spots.length) return;
      let best = spots[0];
      for (const sp of spots) if (sp.prog > best.prog) best = sp;
      this.saws.push({ src: t, pi: best.pi, dist: best.d, x: best.x, y: best.y, a: best.a, sp: s.sawSpeed, left: s.sawDist, dmg: s.dmg, pierce: s.pierce, hit: [], r: s.big ? 15 : 10, rot: 0, bleed: s.bleed || 0, opt: { ap: s.armorPierce, bossMult: s.bossMult } });
      this.snd('saw', best.x);
      t.flash = 0.12;
    }
    updateSaws(dt) {
      if (!this.saws.length) return;
      const out = [];
      for (const w of this.saws) {
        const step = w.sp * dt;
        w.dist -= step; w.left -= step; w.rot += dt * 22;
        if (w.dist <= 0 || w.left <= 0 || w.pierce <= 0) { this.fx.push({ k: 'puff', x: w.x, y: w.y, t: 0, T: 0.3, color: '#d8dee6', r: 8 }); continue; }
        posAt(this.paths[w.pi], w.dist, tmp); w.x = tmp.x; w.y = tmp.y; w.a = tmp.a;
        this.grid.query(w.x, w.y, w.r + 46, e => {
          if (w.pierce <= 0) return true;
          if (e.dead || e.d.flying || w.hit.indexOf(e.id) >= 0) return;
          if (Math.hypot(e.x - w.x, e.y - w.y) > w.r + e.d.r) return;
          w.hit.push(e.id); w.pierce -= e.d.boss ? 8 : e.d.big ? 3 : 1;
          this.damage(e, w.dmg, 'phys', w.src, w.opt);
          if (w.bleed && !e.dead) this.applyPoison(e, w.bleed, 3, w.src);
        });
        out.push(w);
      }
      this.saws = out;
    }

    // ---- Alquimista Corrosivo ----
    tAcid(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const T = 0.55, tx = e.x + e.vx * T, ty = e.y + e.vy * T;
      t.ang = Math.atan2(ty - t.y, tx - t.x);
      const n = s.shells || 1;
      for (let k = 0; k < n; k++) {
        const ox = k ? (this.rnd() - 0.5) * 80 : 0, oy = k ? (this.rnd() - 0.5) * 80 : 0;
        this.shells.push({ x0: t.x, y0: t.y, x1: tx + ox, y1: ty + oy, t: 0, T: T + k * 0.1, src: t, dmg: s.dmg, radius: s.radius, acid: true });
      }
      t.flash = 0.1;
      this.snd('acid', t.x);
      t.cdT = s.cd;
    }
    corrode(e, s) {
      e.corr = Math.min(e.corr + s.corr, Math.max(e.corr, s.corrMax));
      e.corrT = 6; e.corrAmp = Math.max(e.corrAmp, s.corrAmp);
      if (s.goldMult) { e.goldT = 6; e.goldMult = Math.max(e.goldMult, s.goldMult); }
    }
    landAcid(sh) {
      const t = sh.src, s = t.s, o = { shieldMult: s.shieldMult };
      this.grid.query(sh.x1, sh.y1, sh.radius + 44, e => {
        if (e.dead || Math.hypot(e.x - sh.x1, e.y - sh.y1) > sh.radius + e.d.r * 0.5) return;
        this.corrode(e, s);
        this.damage(e, sh.dmg, 'poison', t, o);
        if (!e.dead && s.acidDps) this.applyPoison(e, s.acidDps, s.acidDur, t);
      });
      this.fx.push({ k: 'splash', x: sh.x1, y: sh.y1, t: 0, T: 0.45, r: sh.radius, color: '#9be04a' });
      this.snd('acidHit', sh.x1);
      if (s.puddleDps) this.puddles.push({ x: sh.x1, y: sh.y1, r: sh.radius * 0.8, dps: s.puddleDps, t: 3, T: 3, src: t, dtype: 'poison', look: 'acid' });
    }

    // ---- Faro Boreal: la luz se calcula en updateEnemies; aquí el destello ----
    tBeacon(t, s, dt) {
      if (!s.flashDmg) return;
      t.flashT -= dt;
      if (t.flashT > 0) return;
      if (!this.anyInRange(t, s.range)) { t.flashT = 0; return; }
      const o = { bossMult: s.bossMult };
      this.inRange(t, s.range, e => { this.damage(e, s.flashDmg, 'arcane', t, o); if (s.flashStun && !e.dead) this.applyStun(e, s.flashStun); });
      this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.4, r0: 8, r1: s.range, color: '#fff6c0', w: 5 });
      this.snd('flashB', t.x);
      t.flash = 0.25;
      t.flashT = s.flashCd;
    }

    // ---- Balista Rúnica: virote que atraviesa en línea recta ----
    tRail(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const base = this.aim(t, e, 1400);
      t.ang = base;
      const len = s.range * 1.35, o = { ap: s.armorPierce, bossMult: s.bossMult };
      for (let i = 0; i < s.bolts; i++) {
        const a = base + (i - (s.bolts - 1) / 2) * 0.13, ca = Math.cos(a), sa = Math.sin(a);
        const x0 = t.x + ca * 14, y0 = t.y + sa * 14, x1 = t.x + ca * len, y1 = t.y + sa * len;
        for (const q of this.enemies) {
          if (q.dead || q.burrowed || distSeg(q.x, q.y, x0, y0, x1, y1) > s.width + q.d.r) continue;
          this.damage(q, s.dmg, s.dtype, t, o);
          if (q.dead) continue;
          if (s.slow) this.applySlow(q, s.slow, s.slowDur);
          if (s.freeze) this.applyFreeze(q, s.freeze);
          if (s.push) this.push(q, s.push, t);
        }
        this.fx.push({ k: 'rail', pts: [[x0, y0], [x1, y1]], t: 0, T: 0.3, w: s.width, color: s.freeze ? '#e8fbff' : '#9fdcff' });
      }
      this.snd('rail', t.x);
      t.flash = 0.12;
      t.cdT = s.cd;
    }

    // ---- Géiser Hirviente: levanta, moja y escalda ----
    tGeyser(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const targets = [];
      for (let k = 0; k < s.erupts; k++) {
        const e = this.pick(t, t.x, t.y, s.range, t.mode, targets);
        if (!e) break;
        targets.push(e);
      }
      if (!targets.length) { t.cdT = 0; return; }
      for (const e of targets) this.erupt(t, s, e.x, e.y);
      this.snd('geyser', t.x);
      t.flash = 0.2;
      t.cdT = s.cd;
    }
    erupt(t, s, x, y) {
      const o = { ap: s.armorPierce };
      this.grid.query(x, y, s.radius + 44, e => {
        if (e.dead || (e.d.flying && s.noFlying)) return;
        if (Math.hypot(e.x - x, e.y - y) > s.radius + e.d.r * 0.5) return;
        this.damage(e, s.dmg, 'steam', t, o);
        if (e.dead) return;
        e.wetT = Math.max(e.wetT, s.wetDur);
        e.wetElec = Math.max(e.wetElec, s.wetElec || 1.5);
        e.wetAmp = Math.max(e.wetAmp, s.wetAmp || 0);
        if (!e.d.flying) {
          if (!(e.stunImm > 0) && !e.d.boss) e.liftT = s.lift;
          this.applyStun(e, s.lift);
          if (s.push) this.push(e, s.push, t);
        }
      });
      this.fx.push({ k: 'geyser', x, y, t: 0, T: 0.7, r: s.radius });
      if (s.cloudDps) this.puddles.push({ x, y, r: s.radius * 0.9, dps: s.cloudDps, t: s.wetDur > 5 ? 3.5 : 2.5, T: s.wetDur > 5 ? 3.5 : 2.5, src: t, dtype: 'steam', look: 'steam', air: !s.noFlying });
    }

    // ---- Obelisco de la Maldición ----
    curse(e, t, dur) {
      if (!t || !t.s) return;
      const s = t.s, weak = e.d.boss && !s.hexBoss;
      e.hexT = Math.max(e.hexT, Math.min(dur, s.hexDur || dur)); e.hexSrc = t;
      e.hexAmp = Math.max(e.hexAmp, (s.hexAmp || 0) * (weak ? 0.5 : 1));
      e.hexExec = Math.max(e.hexExec, s.hexExec || 0);
      e.hexSpread = Math.max(e.hexSpread, s.hexSpread || 0);
      e.hexDps = Math.max(e.hexDps, s.hexDps || 0);
      e.hexArmor = Math.max(e.hexArmor, s.hexArmor || 0);
      if (s.hexReveal) e.hexReveal = true;
    }
    tHex(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const skip = this.enemies.filter(e => e.hexT > 1.2);
      const chosen = [];
      for (let k = 0; k < s.targets; k++) {
        const e = this.pick(t, t.x, t.y, s.range, t.mode, chosen.concat(skip));
        if (!e) break;
        chosen.push(e);
      }
      if (!chosen.length) { t.cdT = 0.2; return; }
      for (const e of chosen) {
        this.curse(e, t, s.hexDur);
        if (s.dmg) this.damage(e, s.dmg, 'arcane', t, {});
        this.fx.push({ k: 'bolt', pts: [[t.x, t.y - 16], [e.x, e.y]], t: 0, T: 0.22, color: '#c07bff', w: 2 });
      }
      this.snd('hex', t.x);
      t.flash = 0.2;
      t.cdT = s.cd;
    }

    // ---- Segador del Vacío: guadañas giratorias de corto alcance ----
    tBlades(t, s, dt) {
      t.spin += dt * s.spinSpd;
      const n = s.blades, R = s.range, now = this.time;
      const o = { ap: s.armorPierce, bossMult: s.bossMult, exec: s.exec };
      let hits = 0;
      this.grid.query(t.x, t.y, R + 30, e => {
        if (e.dead) return;
        const dx = e.x - t.x, dy = e.y - t.y, dd = Math.hypot(dx, dy);
        if (dd > R + e.d.r * 0.6 || dd < 4) return;
        const last = t.hitMap.get(e.id);
        if (last !== undefined && now - last < s.hitCd) return;
        const ang = Math.atan2(dy, dx), tol = Math.atan2(7 + e.d.r, dd) + 0.06;
        let near = false;
        for (let k = 0; k < n; k++) {
          let da = (ang - t.spin - k * TAU / n) % TAU;
          if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
          if (Math.abs(da) < tol) { near = true; break; }
        }
        if (!near) return;
        t.hitMap.set(e.id, now);
        this.damage(e, s.dmg, s.dtype, t, o);
        if (s.slow && !e.dead) this.applySlow(e, s.slow, 1);
        hits++;
      });
      if (hits) this.snd('blade', t.x);
      if (t.hitMap.size > 400) for (const [id, tm] of t.hitMap) if (now - tm > 2) t.hitMap.delete(id);
    }

    // ======================= DEFENSAS DE LA SEGUNDA ERA =======================
    // ---- Choza de la Bruja: pociones que convierten en sapo ----
    tFrog(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const T = 0.6, tx = e.x + e.vx * T, ty = e.y + e.vy * T;
      t.ang = Math.atan2(ty - t.y, tx - t.x);
      const n = s.shells || 1;
      for (let k = 0; k < n; k++) {
        const ox = k ? (this.rnd() - 0.5) * 80 : 0, oy = k ? (this.rnd() - 0.5) * 80 : 0;
        this.shells.push({ x0: t.x, y0: t.y, x1: tx + ox, y1: ty + oy, t: 0, T: T + k * 0.1, src: t, dmg: s.dmg, radius: s.radius, frog: true });
      }
      t.flash = 0.15;
      this.snd('acid', t.x);
      t.cdT = s.cd;
    }
    landFrog(sh) {
      const t = sh.src, s = t.s;
      this.grid.query(sh.x1, sh.y1, sh.radius + 44, e => {
        if (e.dead || Math.hypot(e.x - sh.x1, e.y - sh.y1) > sh.radius + e.d.r * 0.5) return;
        this.damage(e, sh.dmg, 'poison', t, {});
        if (e.dead) return;
        if (s.acidDps) this.applyPoison(e, s.acidDps, s.acidDur || 3, t);
        this.sapifica(e, e.d.big ? s.frogBig || 0 : s.frogDur, s.frogAmp);
      });
      this.fx.push({ k: 'splash', x: sh.x1, y: sh.y1, t: 0, T: 0.45, r: sh.radius, color: '#8ae05a' });
      this.snd('acidHit', sh.x1);
      if (s.puddleDps) this.puddles.push({ x: sh.x1, y: sh.y1, r: sh.radius * 0.9, dps: s.puddleDps, t: 3, T: 3, src: t, dtype: 'poison', look: 'bog', slow: s.puddleSlow });
    }
    // ---- Pararrayos: protege (protegida) y descarga rayos que saltan ----
    tRod(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const golpeados = [];
      const o = { ap: s.armorPierce, bossMult: s.bossMult };
      for (let k = 0; k < (s.strikes || 1); k++) {
        const e = this.pick(t, t.x, t.y, s.range, t.mode, golpeados);
        if (!e) break;
        const hits = [e];
        let cur = e;
        for (let j = 0; j < s.jumps; j++) {
          let best = null, bd = s.chainRange;
          this.grid.query(cur.x, cur.y, s.chainRange, q => {
            if (q.dead || hits.indexOf(q) >= 0 || golpeados.indexOf(q) >= 0) return;
            const dd = Math.hypot(q.x - cur.x, q.y - cur.y);
            if (dd < bd) { bd = dd; best = q; }
          });
          if (!best) break;
          hits.push(best); cur = best;
        }
        const pts = [[e.x + 14, -10], [e.x - 8, e.y * 0.5], [e.x, e.y]];
        for (const h of hits.slice(1)) pts.push([h.x, h.y]);
        for (const h of hits) { golpeados.push(h); this.damage(h, s.dmg, s.dtype, t, o); if (s.stun && !h.dead) this.applyStun(h, s.stun); }
        this.fx.push({ k: 'bolt', pts, t: 0, T: 0.2, color: s.dtype === 'arcane' ? '#e0c8ff' : '#fff27a', w: 3 });
      }
      if (!golpeados.length) { t.cdT = 0; return; }
      this.snd('zapBig', t.x);
      t.flash = 0.15;
      t.cdT = s.cd;
    }
    // ---- Cañón de Burbujas ----
    tBubble(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const base = this.aim(t, e, s.projSpeed), n = s.count || 1;
      t.ang = base;
      for (let i = 0; i < n; i++) this.fireProjectile(t, t.x, t.y, base + (i - (n - 1) / 2) * 0.2, { speed: s.projSpeed, dmg: s.dmg, pierce: 1, dtype: s.dtype, life: (s.range + 60) / s.projSpeed, kind: 'bubble', r: 7, opt: { ap: s.armorPierce, burbuja: true } });
      t.flash = 0.1;
      this.snd('drone', t.x);
      t.cdT = s.cd;
    }
    // ---- Desintegrador: un porcentaje de la vida máxima por segundo ----
    tDisint(t, s, dt, rm) {
      const keep = [];
      for (const b of t.beams) { const e = b.e; if (!e.dead && this.canSee(t, e) && Math.hypot(e.x - t.x, e.y - t.y) <= s.range + e.d.r * 0.6) keep.push(b); }
      while (keep.length > s.beams) keep.pop();
      while (keep.length < s.beams) {
        const e = this.pick(t, t.x, t.y, s.range, t.mode, keep.map(b => b.e));
        if (!e) break;
        keep.push({ e });
        this.snd('beam', t.x);
      }
      t.beams = keep;
      if (!keep.length) return;
      const o = { dot: true, bossMult: s.bossMult, exec: s.exec };
      for (const b of keep) {
        const e = b.e, f = e.d.boss ? 0.08 : e.d.big ? 0.4 : 1;
        b.ex = e.x; b.ey = e.y;
        this.damage(e, (s.dps + e.maxHp * s.pct * f) * rm * dt, s.dtype, t, o);
      }
      t.ang = Math.atan2(keep[0].e.y - t.y, keep[0].e.x - t.x);
    }
    // ---- Campanario del Ocaso: repite parte del daño reciente (e.eco) ----
    tBell(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      if (!this.anyInRange(t, s.range)) { t.cdT = 0; return; }
      const o = { dot: true, noEco: true, bossMult: s.bossMult };
      this.inRange(t, s.range, e => {
        if (s.purge) { if (!e.d.boss) e.invulnT = 0; if (e.escudoDado) e.shield = 0; }
        this.damage(e, s.dmg + e.eco * s.eco, s.dtype, t, o);
        if (s.stun && !e.dead) this.applyStun(e, s.stun);
      });
      this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.6, r0: 8, r1: s.range, color: '#ffd88a', w: 4 });
      this.snd('flashB', t.x);
      t.flash = 0.3;
      t.cdT = s.cd;
    }

    // ---- Cuarta era: Grimorio Viviente (misiles que persiguen y saben más con cada muerte) ----
    tTome(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      t.ang = Math.atan2(e.y - t.y, e.x - t.x);
      const f = 1 + Math.min(t.saber || 0, s.saberTope) * s.saberX;
      const o = { ap: s.armorPierce, bossMult: s.bossMult };
      for (let i = 0; i < s.count; i++) {
        this.fireProjectile(t, t.x, t.y, t.ang + (i - (s.count - 1) / 2) * s.spread, {
          speed: s.projSpeed, dmg: s.dmg * f, pierce: s.pierce, dtype: 'arcane', life: (s.range + 120) / s.projSpeed * 1.6,
          opt: o, kind: 'runa', r: 5, homing: true, target: e, splash: s.splash
        });
      }
      t.flash = 0.1;
      this.snd('sniperArc', t.x);
      t.cdT = s.cd;
    }
    // ---- Satélite Orbital: haces que barren el suelo hacia su blanco, en todo el mapa ----
    tOrbital(t, s, dt, rm) {
      if (!t.haces) t.haces = [];
      while (t.haces.length < s.beams) t.haces.push({ x: t.x, y: t.y, e: null, on: false });
      if (t.haces.length > s.beams) t.haces.length = s.beams;
      const usados = [], o = { dot: true, bossMult: s.bossMult };
      for (const h of t.haces) {
        if (!h.e || h.e.dead || h.e.burrowed || !this.canSee(t, h.e) || usados.indexOf(h.e) >= 0) h.e = this.pick(t, h.x, h.y, s.range, t.mode, usados);
        if (h.e) usados.push(h.e);
        const tx = h.e ? h.e.x : t.x, ty = h.e ? h.e.y : t.y;
        const dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy), st = s.beamSpeed * dt * (h.e ? 1 : 2.5);
        if (d <= st) { h.x = tx; h.y = ty; } else { h.x += dx / d * st; h.y += dy / d * st; }
        h.on = !!h.e;
        if (!h.e) continue;
        const dmg = s.dps * rm * dt;
        this.grid.query(h.x, h.y, s.radius + 46, q => {
          if (q.dead || Math.hypot(q.x - h.x, q.y - h.y) > s.radius + q.d.r * 0.5) return;
          this.damage(q, dmg, s.dtype, t, o);
        });
      }
      const h0 = t.haces[0];
      if (h0 && h0.on) t.ang = Math.atan2(h0.y - t.y, h0.x - t.x);
    }
    // ---- Cronotorre: detiene el tiempo en su alcance y cobra después lo recibido ----
    tCrono(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      if (!this.anyInRange(t, s.range)) { t.cdT = 0; return; }
      this.inRange(t, s.range, e => this.detiene(e, s.stopDur, s.stopX, t, !!s.stopBoss));
      this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.7, r0: 8, r1: s.range, color: '#ffcf4d', w: 5 });
      this.snd('freezeBurst', t.x);
      t.flash = 0.3;
      t.cdT = s.cd;
    }

    // ============ VERSIÓN 7: Telar de Ámbar, Yunque Estelar, Pilón de la Aurora ============
    // ---- Telar de Ámbar: teje telarañas sobre el camino, un poco por delante de un enemigo
    // que todavía no está en una suya (y que la tela puede atrapar) ----
    tTelar(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const mias = this.telas.filter(w => w.src === t);
      const fuera = this.enemies.filter(e => !e.dead && ((e.d.flying && !s.webAir) || mias.some(w => Math.hypot(e.x - w.x, e.y - w.y) < w.r)));
      const e = this.pick(t, t.x, t.y, s.range, t.mode, fuera);
      if (!e) { t.cdT = 0.25; return; }
      if (mias.length >= s.webs) this.telas.splice(this.telas.indexOf(mias[0]), 1);   // la más vieja
      const x = e.x + e.vx * 0.5, y = e.y + e.vy * 0.5;
      this.telas.push({ x, y, r: s.webR, t: s.webDur, T: s.webDur, slow: s.webSlow, dps: s.webDps, amp: s.webAmp, air: !!s.webAir, hold: s.webHold || 0, bossMult: s.bossMult, src: t, hit: [] });
      t.ang = Math.atan2(y - t.y, x - t.x);
      this.fx.push({ k: 'ring', x, y, t: 0, T: 0.5, r0: 6, r1: s.webR, color: '#ffc860', w: 3 });
      this.snd('acid', t.x);
      t.flash = 0.2;
      t.cdT = s.cd;
    }
    // ---- Yunque Estelar: cae del cielo sobre los más fuertes; el blindaje se vuelve daño ----
    tYunque(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const blancos = [];
      for (let k = 0; k < s.anvils; k++) { const e = this.pick(t, t.x, t.y, s.range, t.mode, blancos); if (!e) break; blancos.push(e); }
      if (!blancos.length) { t.cdT = 0; return; }
      blancos.forEach((e, k) => {
        const T = 0.6 + k * 0.08, x = e.x + e.vx * T, y = e.y + e.vy * T;
        this.shells.push({ x0: x, y0: y - 260, x1: x, y1: y, t: 0, T, src: t, yunque: true, blanco: e });
      });
      t.ang = Math.atan2(blancos[0].y - t.y, blancos[0].x - t.x);
      t.flash = 0.15;
      this.snd('mortar', t.x);
      t.cdT = s.cd;
    }
    landYunque(sh) {
      const t = sh.src, s = t.s, o = { ap: s.armorPierce, bossMult: s.bossMult };
      const b = sh.blanco;
      // el golpe entero, al blanco si está debajo; si se movió, al más cercano al punto
      let e0 = b && !b.dead && Math.hypot(b.x - sh.x1, b.y - sh.y1) < s.radius + b.d.r ? b : null;
      if (!e0) {
        let bd = s.radius;
        this.grid.query(sh.x1, sh.y1, s.radius + 44, e => { if (e.dead || e.burrowed) return; const d = Math.hypot(e.x - sh.x1, e.y - sh.y1) - e.d.r * 0.5; if (d < bd) { bd = d; e0 = e; } });
      }
      if (e0) {
        const arm = (e0.d.armor || 0) + (e0.elite ? 5 : 0);
        this.damage(e0, s.dmg * (e0.d.big || e0.d.boss ? s.bigMult : 1) + arm * s.armorX, s.dtype, t, o);
        if (!e0.dead && s.crack) { e0.corr = Math.max(e0.corr, s.crack); e0.corrT = Math.max(e0.corrT, 6); }
      }
      // la onda: una parte del golpe a los de alrededor (también voladores); aturde a los chicos
      this.grid.query(sh.x1, sh.y1, s.radius + 44, e => {
        if (e === e0 || e.dead || e.burrowed || Math.hypot(e.x - sh.x1, e.y - sh.y1) > s.radius + e.d.r * 0.5) return;
        this.damage(e, s.dmg * s.splash, s.dtype, t, o);
        if (s.stun && !e.dead && !e.d.big) this.applyStun(e, s.stun);
      });
      this.fx.push({ k: 'boom', x: sh.x1, y: sh.y1, t: 0, T: 0.45, r: s.radius, color: '#d8e0ff' });
      this.fx.push({ k: 'ring', x: sh.x1, y: sh.y1, t: 0, T: 0.5, r0: 8, r1: s.radius * 1.3, color: '#ffffff', w: 4 });
      this.snd(s.radius > 70 ? 'boom' : 'boomSmall', sh.x1);
    }
    // ---- Pilón de la Aurora: cada pilón se une a los `links` más cercanos a su alcance. Una
    // valla la quema el más fuerte de sus dos pilones (empate: el de id menor), una sola vez ----
    enlazaPilones() {
      const P = this.towers.filter(t => t.def.kind === 'pilon');
      for (const t of P) {
        const c = [];
        for (const o of P) if (o !== t) { const d = Math.hypot(o.x - t.x, o.y - t.y); if (d <= t.s.range) c.push([d, o]); }
        c.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id);
        t.enlaces = c.slice(0, t.s.links).map(x => x[1]);
        t.vallas = [];
      }
    }
    tPilon(t, s, dt, rm) {
      // chispa: al más cercano (sirve sola, antes de tener pareja)
      t.shT -= dt * rm;
      if (t.shT <= 0) {
        const e = this.pick(t, t.x, t.y, Math.min(s.range, 140), 'close');
        if (e) {
          this.damage(e, s.zapDmg, s.dtype, t, {});
          this.fx.push({ k: 'bolt', pts: [[t.x, t.y - 14], [e.x, e.y]], t: 0, T: 0.12, color: '#9affd8', w: 2 });
          t.shT = s.zapCd;
        } else t.shT = 0.2;
      }
      let destello = false;
      if (s.flashCd) { t.flashT -= dt * rm; if (t.flashT <= 0) { destello = true; t.flashT = s.flashCd; } }
      for (const o of t.enlaces || []) {
        if ((o.enlaces || []).indexOf(t) >= 0) {
          const dueno = o.s.dps > s.dps || (o.s.dps === s.dps && o.id < t.id) ? o : t;
          if (dueno !== t) continue;
        }
        t.vallas.push([t.x, t.y - 14, o.x, o.y - 14, destello]);
        const ax = t.x, ay = t.y, bx = o.x, by = o.y, mx = (ax + bx) / 2, my = (ay + by) / 2;
        const half = Math.hypot(bx - ax, by - ay) / 2, dmg = s.dps * rm * dt;
        this.grid.query(mx, my, half + s.width + 44, e => {
          if (e.dead || e.burrowed || distSeg(e.x, e.y, ax, ay, bx, by) > s.width + e.d.r * 0.5) return;
          this.damage(e, dmg, s.dtype, t, { dot: true });
          if (e.dead) return;
          if (s.fenceSlow) this.applySlow(e, s.fenceSlow, 0.4);
          if (s.fenceBurn) this.applyBurn(e, s.fenceBurn, 3, t);
          if (destello) {
            this.damage(e, s.flashDmg * (e.d.big ? s.flashBig || 1 : 1), s.dtype, t, {});
            if (s.flashStun && !e.dead && !e.d.big) this.applyStun(e, s.flashStun);
          }
        });
      }
      if (destello && t.vallas.length) this.snd('zapBig', t.x);
    }

    // ---- Héroes: cada uno ataca con su arma (s.atk) ----
    tHero(t, s, dt) {
      switch (s.atk) {
        case 'proj': this.tProjectile(t, s, dt); break;   // Sylva: semillas
        case 'orb': this.tSun(t, s, dt); break;           // Ra'kesh: soles
        case 'lance': this.tRail(t, s, dt); break;        // Freya: lanzas que atraviesan
        case 'slam': this.tSlam(t, s, dt); break;         // Vulkar: martillazo en área
        case 'bolt': this.tSniper(t, s, dt); break;       // Nyx: rayos que rebotan
      }
    }
    tSun(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      const e = this.pick(t, t.x, t.y, s.range, t.mode);
      if (!e) { t.cdT = 0; return; }
      const T = 0.5, tx = e.x + e.vx * T, ty = e.y + e.vy * T;
      t.ang = Math.atan2(ty - t.y, tx - t.x);
      const n = s.shells || 1;
      for (let k = 0; k < n; k++) {
        const ox = k ? (this.rnd() - 0.5) * 70 : 0, oy = k ? (this.rnd() - 0.5) * 70 : 0;
        this.shells.push({ x0: t.x, y0: t.y, x1: tx + ox, y1: ty + oy, t: 0, T: T + k * 0.08, src: t, dmg: s.dmg, radius: s.radius, sun: true });
      }
      t.flash = 0.12;
      this.snd('mortar', t.x);
      t.cdT = s.cd;
    }
    landSun(sh) {
      const t = sh.src, s = t.s, o = { ap: s.armorPierce, bossMult: s.bossMult };
      this.grid.query(sh.x1, sh.y1, sh.radius + 44, e => {
        if (e.dead || Math.hypot(e.x - sh.x1, e.y - sh.y1) > sh.radius + e.d.r * 0.5) return;
        this.damage(e, sh.dmg, s.dtype === 'steam' ? 'steam' : 'explosive', t, o);
        if (!e.dead && s.burnDps) this.applyBurn(e, s.burnDps, 3, t);
        if (!e.dead && s.wetDur) { e.wetT = Math.max(e.wetT, s.wetDur); e.wetAmp = Math.max(e.wetAmp, s.wetAmp || 0); }
      });
      this.fx.push({ k: 'boom', x: sh.x1, y: sh.y1, t: 0, T: 0.4, r: sh.radius, color: '#ffd84d' });
      this.snd('boomSmall', sh.x1);
    }
    tSlam(t, s, dt) {
      t.cdT -= dt;
      if (t.cdT > 0) return;
      if (!this.anyInRange(t, s.range)) { t.cdT = 0; return; }
      const o = { ap: s.armorPierce, bossMult: s.bossMult, fireFloor: 0.5 };
      this.inRange(t, s.range, e => {
        this.damage(e, s.dmg, 'fire', t, o);
        if (e.dead) return;
        this.applyBurn(e, s.burnDps, s.burnDur, t);
        if (s.stun) this.applyStun(e, s.stun);
      });
      this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.45, r0: 12, r1: s.range, color: '#ff8a3d', w: 6 });
      this.fx.push({ k: 'boom', x: t.x, y: t.y, t: 0, T: 0.3, r: 26, color: '#ffb35c' });
      this.snd('golemHit', t.x);
      t.flash = 0.25;
      t.cdT = s.cd;
    }

    // Habilidades automáticas: se lanzan solas cuando hay suficiente peligro
    autoAbility(t) {
      const id = t.s.ability;
      if (!id || !this.active || t.abilityCd > 0 || t.disabledT > 0 || this.abLock[id] > 0) return;
      const T = this.threat;
      if (!T || !T.n) return;
      let go;
      if (id === 'treasure') go = true;
      else if (id === 'supernova' || id === 'inferno' || id === 'blackhole') {
        const R = id === 'supernova' ? 260 : t.s.range + 50;
        let k = 0, b = false;
        this.inRange(t, R, e => { k++; if (e.d.boss) b = true; });
        go = k >= 6 || b || (k >= 2 && T.maxProg > 0.7);
      } else if (id === 'grieta' || id === 'tormenta' || id === 'maremoto') go = T.boss || T.maxProg > 0.5 || T.n >= 25;
      else go = T.n >= 8 || T.boss || T.maxProg > 0.6;
      if (go && this.useAbility(t)) this.abLock[id] = 2.5;   // dos torres iguales no la gastan a la vez
    }

    // ----------------------------- Habilidades -----------------------------
    useAbility(t) {
      const id = t.s.ability;
      if (!id || t.abilityCd > 0 || t.disabledT > 0) return false;
      const A = PD.ABILITIES[id];
      t.abilityCd = t.s.abCd || A.cd;
      const s = t.s, hurry = this.rt > (this.hurryT || 1e9);   // ronda eterna: nada los devuelve
      switch (id) {
        case 'absolute':
          for (const e of this.enemies) if (!e.dead) this.applyFreeze(e, 4);
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(190,240,255,' });
          break;
        case 'judgement': {
          const list = this.enemies.filter(e => !e.dead && !e.burrowed).sort((a, b) => (b.maxHp + (b.d.boss ? 1e9 : 0)) - (a.maxHp + (a.d.boss ? 1e9 : 0))).slice(0, 30);
          for (const e of list) {
            this.fx.push({ k: 'bolt', pts: [[e.x + (this.rnd() - 0.5) * 40, -10], [e.x, e.y]], t: 0, T: 0.35, color: '#fff27a', w: 5 });
            this.damage(e, 250, 'arcane', t, { bossMult: 6 });
          }
          break;
        }
        case 'meteors': {
          const live = this.enemies.filter(e => !e.dead && !e.burrowed);
          for (let i = 0; i < 12; i++) {
            const e = live.length ? live[Math.floor(this.rnd() * live.length)] : null;
            const tx = e ? e.x : 100 + this.rnd() * 800, ty = e ? e.y : 100 + this.rnd() * 440;
            this.shells.push({ x0: tx - 200, y0: ty - 500, x1: tx, y1: ty, t: -i * 0.12, T: 0.8, src: t, dmg: 300, radius: 70, meteor: true });
          }
          break;
        }
        case 'supernova':
          this.inRange(t, 260, e => this.damage(e, 1500, 'arcane', t, {}));
          this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.8, r0: 10, r1: 260, color: '#ffe08a', w: 14 });
          break;
        case 'blackhole': {
          const spots = this.mineSpots(t);
          const sp = spots.length ? spots[Math.floor(spots.length / 2)] : [t.x, t.y];
          this.holes.push({ x: sp[0], y: sp[1], r: 100, t: 5, T: 5, src: t });
          break;
        }
        case 'treasure':
          this.money += 1500;
          this.fx.push({ k: 'text', x: t.x, y: t.y - 24, t: 0, T: 1.6, text: '+1500', color: '#7dffcf' });
          break;
        // ------------------------------ héroes ------------------------------
        case 'selva':
          // raíces: los terrestres quedan clavados (los jefes solo con Bosque Eterno, y frenados)
          for (const e of this.enemies) {
            if (e.dead || (e.d.flying && !s.selvaAir) || (e.d.boss && !s.selvaBoss)) continue;
            e.holdT = Math.max(e.holdT, s.selvaDur);
            this.applyPoison(e, s.selvaDps, s.selvaDur, t);
            this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.6, r0: 4, r1: e.d.r + 14, color: '#7ae05a', w: 3 });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(120,230,90,' });
          break;
        case 'tormenta':
          if (hurry && !(this.ve >= 5 && CC.nuevo)) break;
          for (const e of this.enemies) {
            if (e.dead || Math.hypot(e.x - t.x, e.y - t.y) > s.stormR) continue;
            const back = this.retrocede(e, s.stormPush * (e.d.boss ? 0.25 : 1), t, 1.5);
            if (back > 0) { this.fx.push({ k: 'dust', x: e.x, y: e.y, t: 0, T: 0.5, r: e.d.r * 1.6 }); if (e.engaged) this.release(e); }
            this.applyStun(e, s.stormStun);
          }
          this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.8, r0: 20, r1: Math.min(700, s.stormR), color: '#ffd38a', w: 12 });
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(255,210,130,' });
          break;
        case 'invierno':
          for (const e of this.enemies) {
            if (e.dead) continue;
            this.applySlow(e, 0.6, s.winterDur);
            e.brittleT = Math.max(e.brittleT, s.winterDur); e.brittle = Math.max(e.brittle, s.winterBrittle);
            if (s.winterFreeze && !e.d.boss) this.applyFreeze(e, s.winterFreeze);
            if (s.winterDmg) this.damage(e, s.winterDmg, 'ice', t, { ap: 1 });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.7, color: 'rgba(190,240,255,' });
          break;
        case 'erupcion': {
          const list = this.enemies.filter(e => !e.dead && !e.burrowed).sort((a, b) => (b.maxHp + (b.d.boss ? 1e9 : 0)) - (a.maxHp + (a.d.boss ? 1e9 : 0))).slice(0, s.eruptN);
          list.forEach((e, i) => {
            this.shells.push({ x0: e.x - 120, y0: e.y - 420, x1: e.x, y1: e.y, t: -i * 0.1, T: 0.7, src: t, dmg: s.eruptDmg, radius: 60, meteor: true });
          });
          break;
        }
        case 'grieta':
          if (hurry && !(this.ve >= 5 && CC.nuevo)) break;
          for (const e of this.enemies) {
            // una sola vez por enemigo (y sus hijos tampoco): antes cada Grieta los volvía a
            // devolver y con la recarga corta una ronda podía no terminar nunca
            if (e.dead || e.rifted) continue;
            const back = e.dist * (e.d.boss ? s.riftBoss : s.riftBack) * (this.ve >= 5 && CC.nuevo ? this.ccF() : 1);
            if (back <= 1) continue;
            e.rifted = true;
            this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.6, color: '#c07bff', r: e.d.r * 1.5 });
            e.dist -= back;
            posAt(this.paths[e.path], e.dist, tmp); e.x = tmp.x; e.y = tmp.y; e.a = tmp.a;
            if (e.engaged) this.release(e);
            if (s.riftStun) this.applyStun(e, s.riftStun);
            if (s.riftHex) { e.hexT = Math.max(e.hexT, 6); e.hexAmp = Math.max(e.hexAmp, s.riftHex * (e.d.boss ? 0.5 : 1)); e.hexSrc = e.hexSrc || t; }
            if (s.riftDmg) this.damage(e, s.riftDmg, 'arcane', t, { bossMult: 2 });
            this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.6, color: '#8a5bff', r: e.d.r * 1.5 });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.7, color: 'rgba(170,110,255,' });
          break;
        // ------------------------ héroes de la segunda era ------------------------
        case 'cienaga': {
          // charcos sobre puntos del camino (de la segunda mitad), elegidos con el azar de la partida
          for (let i = 0; i < s.bogN; i++) {
            const p = this.paths[Math.floor(this.rnd() * this.paths.length)];
            posAt(p, p.len * (0.25 + this.rnd() * 0.65), tmp);
            this.puddles.push({ x: tmp.x, y: tmp.y, r: 34, dps: s.bogDps, t: s.bogDur, T: s.bogDur, src: t, dtype: 'poison', look: 'bog', slow: s.bogSlow, frog: s.bogFrog, air: s.bogAir });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(120,200,80,' });
          break;
        }
        case 'tempestad': {
          const list = this.enemies.filter(e => !e.dead && !e.burrowed).sort((a, b) => (b.maxHp + (b.d.boss ? 1e9 : 0)) - (a.maxHp + (a.d.boss ? 1e9 : 0))).slice(0, s.tempN);
          for (const e of list) {
            this.fx.push({ k: 'bolt', pts: [[e.x + (this.rnd() - 0.5) * 60, -10], [e.x + (this.rnd() - 0.5) * 20, e.y * 0.5], [e.x, e.y]], t: 0, T: 0.35, color: '#e0d8ff', w: 4 });
            this.damage(e, s.tempDmg, 'arcane', t, { bossMult: s.tempBoss || 1 });
            if (!e.dead) this.applyStun(e, s.tempStun);
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.4, color: 'rgba(220,220,255,' });
          break;
        }
        case 'maremoto':
          if (hurry && !(this.ve >= 5 && CC.nuevo)) break;
          for (const e of this.enemies) {
            if (e.dead) continue;
            const back = this.retrocede(e, s.wavePush * (e.d.boss ? 0.25 : 1), t, 1.5);
            if (back > 0 && e.engaged) this.release(e);
            e.wetT = Math.max(e.wetT, 5); e.wetAmp = Math.max(e.wetAmp, s.wetAmp || 0);
            this.damage(e, s.waveDmg, 'steam', t, { ap: 1 });
            if (s.waveStun && !e.dead) this.applyStun(e, s.waveStun);
            this.fx.push({ k: 'splash', x: e.x, y: e.y, t: 0, T: 0.5, r: e.d.r + 10, color: '#6fd8ff' });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(90,190,240,' });
          break;
        case 'sobrecarga':
          for (const o2 of this.towers) if (o2 !== t && Math.hypot(o2.x - t.x, o2.y - t.y) <= s.aura) o2.sobreT = Math.max(o2.sobreT || 0, s.overDur);
          this.fx.push({ k: 'ring', x: t.x, y: t.y, t: 0, T: 0.8, r0: 10, r1: s.aura, color: '#ffb84d', w: 8 });
          break;
        case 'amanecer':
          for (const e of this.enemies) {
            if (e.dead) continue;
            e.shield = 0; e.camo = false;
            if (!e.d.boss) e.invulnT = 0;
            this.damage(e, s.dawnDmg, 'arcane', t, { bossMult: s.dawnBoss || 1 });
            if (s.dawnStun && !e.dead) this.applyStun(e, s.dawnStun);
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.8, color: 'rgba(255,240,190,' });
          break;
        // ------------------------ héroes de la cuarta era ------------------------
        case 'dragonJade':
          for (const e of this.enemies) {
            if (e.dead || e.burrowed) continue;
            this.marcaJade(e, s, t);
            this.damage(e, s.dragonDmg, 'phys', t, { ap: 1, bossMult: s.dragonBoss || 1 });
            if (s.dragonStun && !e.dead) this.applyStun(e, s.dragonStun);
            this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.5, r0: 4, r1: e.d.r + 12, color: '#5affb0', w: 3 });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.6, color: 'rgba(90,255,170,' });
          break;
        case 'granEscape': {
          if (hurry && !(this.ve >= 5 && CC.nuevo)) break;
          const prog = e => e.dist / this.paths[e.path].len;
          const vivos = this.enemies.filter(e => !e.dead && !e.d.boss && !e.burrowed && !e.escapado && !(e.huesosT > 0)).sort((a, b) => prog(b) - prog(a) || a.id - b.id);
          const n = Math.min(s.escapeN, Math.floor(vivos.length / 2));
          for (let i = 0; i < n; i++) {
            const a = vivos[i], b = vivos[vivos.length - 1 - i];
            if (prog(a) <= prog(b)) break;
            const pa = a.path, da = a.dist;
            a.path = b.path; a.dist = b.dist; b.path = pa; b.dist = da;
            for (const q of [a, b]) {
              q.escapado = true;
              posAt(this.paths[q.path], q.dist, tmp); q.x = tmp.x; q.y = tmp.y; q.a = tmp.a;
              if (q.engaged) this.release(q);
              this.fx.push({ k: 'puff', x: q.x, y: q.y, t: 0, T: 0.6, color: '#ff9ad8', r: q.d.r * 1.4 });
              this.damage(q, s.escapeDmg, 'arcane', t, {});
              if (s.escapeStun && !q.dead) this.applyStun(q, s.escapeStun);
            }
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(255,120,190,' });
          break;
        }
        case 'escrito':
          this.escritoT = s.escritoDur; this.escritoAmp = s.escritoAmp || 0;
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.7, color: 'rgba(170,130,255,' });
          break;
        case 'orbital':
          for (const e of this.enemies) {
            if (e.dead || e.burrowed) continue;
            this.fx.push({ k: 'bolt', pts: [[e.x + 30, -10], [e.x, e.y]], t: 0, T: 0.4, color: '#8affff', w: 5 });
            this.damage(e, s.orbDmg * (0.5 + e.dist / this.paths[e.path].len), 'explosive', t, { ap: 1, bossMult: s.orbBoss || 1 });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.4, color: 'rgba(150,255,255,' });
          break;
        case 'detener':
          for (const e of this.enemies) this.detiene(e, s.detDur, s.detX, t, true);
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.8, color: 'rgba(255,220,120,' });
          break;
        case 'wardrum':
          this.wardrum = 8;
          break;
        case 'inferno':
          this.rings.push({ x: t.x, y: t.y, r: t.s.range + 30, t: 6, T: 6, dps: 400, src: t });
          break;
      }
      this.emit({ type: 'ability', id });
      this.snd('ab_' + id, t.x);
      return true;
    }

    // ---------------------------- Bucle principal --------------------------
    update(dt) {
      if (this.over) return;
      this.time += dt;
      if (this.wardrum > 0) this.wardrum -= dt;
      if (this.active) {
        this.rt += dt;
        while (this.qi < this.queue.length && this.queue[this.qi].t <= this.rt) {
          const q = this.queue[this.qi++];
          const e = this.spawn(q.type, q.path, 0, PD.hpMult(this.L, this.round + 1) * q.hpX, q.tier);   // hpX: grupo reforzado
          if (q.mod) this.modifica(e, q.mod);
          if (q.flota) e.flota = true;   // cuarta era: la flota paga poco oro (oroDe)
          if (this.evento) this.alAparecer(e);
        }
        if (this.era3) this.tickTercera(dt);
      }
      this.grid.clear();
      for (const e of this.enemies) if (!e.dead && !e.burrowed) this.grid.add(e);

      this.updateEnemies(dt);
      if (this.over) return;
      this.updateTowers(dt);
      this.updateProjectiles(dt);
      this.updateShells(dt);
      this.updateMines(dt);
      this.updateSpikes();
      this.updateSaws(dt);
      this.updateRangs(dt);
      this.updateWalls(dt);
      if (this.golems.length && this.golems.some(g => g.dead)) this.golems = this.golems.filter(g => !g.dead);
      for (const k in this.abLock) if (this.abLock[k] > 0) this.abLock[k] -= dt;
      this.updateAreas(dt);
      if (this.jadeQ && this.jadeQ.length) this.estallidos();
      // fx, enemigos y jefes se compactan sin crear arreglos en cada paso (el bot corre millones)
      const fx = this.fx;
      let n = 0;
      for (let i = 0; i < fx.length; i++) { const f = fx[i]; f.t += dt; if (f.t < f.T) fx[n++] = f; }
      fx.length = n;
      if (fx.length > 700) fx.splice(0, fx.length - 700);

      const en = this.enemies, B = this.bosses;
      let muertos = false, nb = 0, igual = true;
      for (let i = 0; i < en.length; i++) {
        const e = en[i];
        if (e.dead) muertos = true;
        else if (e.d.boss) { if (B[nb] !== e) igual = false; nb++; }
      }
      if (muertos) this.enemies = en.filter(e => !e.dead);
      if (!igual || nb !== B.length) this.bosses = this.enemies.filter(e => e.d.boss);
      if (this.active && this.qi >= this.queue.length && this.enemies.length === 0) this.endRound();
    }
    updateProjectiles(dt) {
      const out = [];
      let desv = this.era4 && this.bosses.length ? this.bosses.filter(b => !b.dead && b.d.desvia) : null;
      if (desv && !desv.length) desv = null;
      for (const p of this.projs) {
        if (p.homing && p.target && !p.target.dead) {
          const a = Math.atan2(p.target.y - p.y, p.target.x - p.x);
          const sp = Math.hypot(p.vx, p.vy);
          let cur = Math.atan2(p.vy, p.vx), da = a - cur;
          while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
          cur += Math.max(-6 * dt, Math.min(6 * dt, da));
          p.vx = Math.cos(cur) * sp; p.vy = Math.sin(cur) * sp;
        }
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (desv && !p.desv) this.desvia(p, desv);   // la gravedad de Vórtex
        p.ang = Math.atan2(p.vy, p.vx);
        if (p.life <= 0 || p.x < -60 || p.x > W + 60 || p.y < -60 || p.y > H + 60) continue;
        let alive = true;
        this.grid.query(p.x, p.y, p.r + 46, e => {
          if (e.dead || p.hit.indexOf(e.id) >= 0) return;
          if (p.noFlying && e.d.flying) return;
          if (e.d.intangible) return;   // Alma en Pena: los proyectiles la atraviesan
          const rr = p.r + e.d.r;
          const dx = e.x - p.x, dy = e.y - p.y;
          if (dx * dx + dy * dy > rr * rr) return;
          if (this.era4) {
            // Malabarista: lo atrapa; Monje y Emperador en el cielo: lo esquivan
            if (e.malabT > 0) { this.fx.push({ k: 'puff', x: e.x, y: e.y - e.d.r, t: 0, T: 0.25, color: '#ffe08a', r: 5 }); alive = false; return true; }
            const esq = e.forma === 'cielo' ? e.d.formas.esquiva : e.d.esquiva;
            if (esq && this.rnd() < esq) { p.hit.push(e.id); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.25, color: '#fff1c8', r: e.d.r * 0.8 }); return; }
          }
          if (p.splash) {
            this.explode(p.x, p.y, p.splash, p.dmg, p.dtype, p.src, p.opt, { hitsFlying: true });
            this.fx.push({ k: 'boom', x: p.x, y: p.y, t: 0, T: 0.35, r: p.splash, color: '#ffb35c' });
            this.snd('boomSmall', p.x);
            alive = false; return true;
          }
          p.hit.push(e.id);
          let dm = p.dmg;
          if (p.opt.jade) this.marcaJade(e, p.src.s, p.src);
          if (p.opt.suerte) dm = this.ruleta(e, p, dm);
          this.damage(e, dm, p.dtype, p.src, p.opt);
          if (p.opt.q5) this.impactoQuinta(p, e);
          if (p.poison && !e.dead) this.applyPoison(e, p.poison[0], p.poison[1], p.src);
          if (p.opt.burbuja && !e.dead) this.atrapa(e, p.src, p.x, p.y);
          if (p.opt.frogChance && !e.dead && !e.d.big && this.rnd() < p.opt.frogChance) this.sapifica(e, p.opt.frogDur, 0.2);
          p.pierce--;
          if (p.pierce <= 0) { alive = false; return true; }
        });
        if (alive) out.push(p);
      }
      this.projs = out;
    }
    updateShells(dt) {
      const out = [];
      for (const sh of this.shells) {
        sh.t += dt;
        if (sh.t >= sh.T) this.landShell(sh);
        else out.push(sh);
      }
      this.shells = out;
    }
    updateAreas(dt) {
      for (const pd of this.puddles) {
        pd.t -= dt;
        this.grid.query(pd.x, pd.y, pd.r + 40, e => {
          if (e.dead || (e.d.flying && !pd.air)) return;
          if (Math.hypot(e.x - pd.x, e.y - pd.y) < pd.r + e.d.r * 0.5) {
            this.damage(e, pd.dps * dt, pd.dtype || 'fire', pd.src, { dot: true });
            if (pd.slow && !e.dead) this.applySlow(e, pd.slow, 0.4);
            if (pd.frog && !e.dead && !e.d.big) this.sapifica(e, 1.5, 0.2);
          }
        });
      }
      this.puddles = this.puddles.filter(p => p.t > 0);
      for (const h of this.holes) {
        h.t -= dt;
        for (const e of this.enemies) {
          if (e.dead) continue;
          const dd = Math.hypot(e.x - h.x, e.y - h.y);
          if (dd < h.r) {
            e.holdT = 0.15;
            this.damage(e, 300 * dt, 'arcane', h.src, { dot: true, bossMult: 2 });
          }
        }
      }
      this.holes = this.holes.filter(h => h.t > 0);
      for (const r of this.rings) {
        r.t -= dt;
        this.inRange(r, r.r, e => this.damage(e, r.dps * dt, 'fire', r.src, { dot: true, fireFloor: 0.5 }));
      }
      this.rings = this.rings.filter(r => r.t > 0);
      if (this.telas.length) {
        // Telar de Ámbar: frenan, envenenan, hacen recibir más daño y enredan al entrar
        for (const w of this.telas) {
          w.t -= dt;
          this.grid.query(w.x, w.y, w.r + 44, e => {
            if (e.dead || e.burrowed || (e.d.flying && !w.air) || Math.hypot(e.x - w.x, e.y - w.y) > w.r + e.d.r * 0.5) return;
            if (w.dps) this.damage(e, w.dps * dt, 'poison', w.src, { dot: true, bossMult: w.bossMult });
            if (e.dead) return;
            this.applySlow(e, w.slow, 0.4);
            if (w.amp) { e.telaAmp = e.telaHasta > this.rt ? Math.max(e.telaAmp, w.amp) : w.amp; e.telaHasta = this.rt + 0.3; }
            if (w.hold && !e.d.big && !e.d.boss && w.hit.indexOf(e.id) < 0) { w.hit.push(e.id); e.holdT = Math.max(e.holdT, w.hold); }
          });
        }
        this.telas = this.telas.filter(w => w.t > 0 && this.towers.indexOf(w.src) >= 0);
      }
      if (this.zonas.length) {
        // Poderes del Reino que se quedan en el suelo (Floración, Hoguera)
        for (const z of this.zonas) {
          z.t -= dt;
          this.grid.query(z.x, z.y, z.r + 44, e => {
            if (e.dead || (e.d.flying && !z.air) || Math.hypot(e.x - z.x, e.y - z.y) > z.r + e.d.r * 0.5) return;
            this.damage(e, z.dps * dt, z.dtype, null, { dot: true, fireFloor: z.fireFloor });
            if (e.dead) return;
            if (z.slow) this.applySlow(e, z.slow, 0.4);
            if (z.retiene && !e.d.boss) e.holdT = Math.max(e.holdT, 0.15);
            if (z.empuja && z.hit.indexOf(e.id) < 0) { z.hit.push(e.id); this.retrocede(e, z.empuja * (e.d.boss ? 0.3 : 1), null); if (e.engaged) this.release(e); }
          });
        }
        this.zonas = this.zonas.filter(z => z.t > 0);
      }
    }

    // ================== TERCERA ERA: mecánicas y eventos ==================
    // auras: el polen (cura a los cercanos) y la lista de Espantapájaros que provocan
    aurasTercera(list) {
      let prov = null;
      for (const e of list) e.polen = 0;
      for (const e of list) {
        if (e.dead || e.sapoT > 0) continue;
        const P = e.d.pollen;
        if (P) for (const o of list) if (o !== e && !o.dead && !o.d.boss && Math.abs(o.x - e.x) < P.radius && Math.hypot(o.x - e.x, o.y - e.y) < P.radius) o.polen = Math.max(o.polen, P.heal);
        if (e.d.taunt && !e.burrowed && !(e.huesosT > 0)) (prov || (prov = [])).push(e);
      }
      this.provoca = prov;
    }
    // multiplicador de velocidad (pactos, Luna de Sangre, embestida; 0 con raíces)
    velTercera(e, hurry) {
      if (e.raizT > 0 && !hurry) return 0;
      let v = this.mods.velEnem;
      if (this.evento && this.evento.id === 'lunaSangre') v *= 1.2;
      if (e.cargaT > 0) v *= e.d.charge.mult;
      if (e.filas && e.filas.length && !hurry) v *= 0.35;   // el Liche anda despacio mientras lo protegen
      if (this.era4) v *= this.velCuarta(e);
      if (this.era5) v *= this.velQuinta(e, hurry);
      return v;
    }
    // Devuelve true si el enemigo no se mueve este paso (huesos en el suelo).
    terceraEra(e, d, dt, mudo, cur, hurry) {
      if (e.huesosT > 0) {
        e.huesosT -= dt;
        if (e.huesosT <= 0) { e.huesosT = 0; this.fx.push({ k: 'dust', x: e.x, y: e.y, t: 0, T: 0.5, r: d.r * 1.4 }); this.snd('roots', e.x); }
        return true;
      }
      if (e.polen > 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * e.polen * dt);
      if (d.root && !mudo) {
        if (e.raizT > 0) {
          e.raizT -= dt;
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * d.root.regen * dt);
          if (e.raizT <= 0) { e.raizT = 0; e.raizCd = d.root.every; }
        } else if (!hurry && (e.raizCd -= dt) <= 0) {
          e.raizT = d.root.dur;
          if (e.engaged) this.release(e);
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.5, r0: d.r, r1: d.r + 16, color: '#7ad85a', w: 3 });
        }
      }
      if (d.raise && !mudo && (e.raiseT -= dt) <= 0) {
        e.raiseT = d.raise.every;
        const R = d.raise, cand = this.caidos.filter(c => Math.hypot(c.x - e.x, c.y - e.y) < R.radius).sort((a, b) => b.t - a.t).slice(0, R.n);
        for (const c of cand) { this.caidos.splice(this.caidos.indexOf(c), 1); this.levanta(c, R.hp); }
        if (cand.length) { this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.7, r0: 8, r1: R.radius, color: '#7affb0', w: 4 }); this.snd('revive', e.x); }
      }
      if (d.phylactery) {
        const F = d.phylactery;
        while (e.filI < F.at.length && e.hp < e.maxHp * F.at[e.filI]) {
          e.filI++;
          const hpM = PD.hpMult(this.L, cur), L2 = this.paths[e.path].len;
          for (let i = 0; i < F.n; i++) e.filas.push(this.spawn(F.type, e.path, Math.min(L2 - 60, e.dist + (i - 1) * 45 + 30), hpM));
          this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 1, r0: 10, r1: 150, color: '#7affb0', w: 6 });
          this.emit({ type: 'filacteria', enemy: e });
          this.snd('revive', e.x);
        }
        if (e.filas.length && e.filas.every(f => f.dead)) e.filas = [];
      }
      if (d.infect && (e.infT -= dt) <= 0) {
        e.infT = d.infect.every;
        const libres = this.towers.filter(t => !(t.esporaT > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
        for (let i = 0; i < d.infect.n && libres.length; i++) {
          const t = libres.splice(Math.floor(this.rnd() * libres.length), 1)[0];
          t.esporaT = d.infect.dur;
          this.fx.push({ k: 'bolt', pts: [[e.x, e.y], [(e.x + t.x) / 2, (e.y + t.y) / 2 - 30], [t.x, t.y]], t: 0, T: 0.5, color: '#5affc8', w: 3 });
        }
        this.snd('acidHit', e.x);
      }
      if (d.swap && !hurry && (e.swapT -= dt) <= 0) {
        e.swapT = d.swap.every;
        const ils = this.enemies.filter(o => !o.dead && o.d.ilusion).sort((a, b) => a.id - b.id);
        if (ils.length) {
          const o = ils[Math.floor(this.rnd() * ils.length)];
          const p0 = e.path, d0 = e.dist;
          e.path = o.path; e.dist = o.dist; o.path = p0; o.dist = d0;
          for (const q of [e, o]) { posAt(this.paths[q.path], q.dist, tmp); q.x = tmp.x; q.y = tmp.y; q.a = tmp.a; if (q.engaged) this.release(q); this.fx.push({ k: 'puff', x: q.x, y: q.y, t: 0, T: 0.6, color: '#c8e8ff', r: q.d.r * 1.3 }); }
          this.emit({ type: 'swap', enemy: e });
          this.snd('teleport', e.x);
        }
      }
      if (d.gust && (e.gustT -= dt) <= 0) {
        e.gustT = d.gust.every;
        this.vendavalT = d.gust.dur; this.vendavalF = d.gust.f;
        this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(200,235,255,' });
        this.emit({ type: 'vendaval', enemy: e });
        this.snd('ab_tormenta', e.x);
      }
      if (d.drain) {
        const q = Math.min(this.money, d.drain * PD.roundBonus(cur) * dt);
        if (q > 0) this.money -= q;
      }
      if (d.pumpkins && (e.calT -= dt) <= 0) {
        e.calT = d.pumpkins.every;
        const libres = this.towers.filter(t => !(t.disImm > 0) && !(t.disabledT > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
        for (let i = 0; i < d.pumpkins.n && libres.length; i++) {
          const t = libres.splice(Math.floor(this.rnd() * libres.length), 1)[0];
          this.shells.push({ x0: e.x, y0: e.y, x1: t.x, y1: t.y, t: 0, T: 0.9, calabaza: true, torre: t, dur: d.pumpkins.dur });
        }
        this.snd('mortar', e.x);
      }
      if (d.charge) {
        if (e.cargaT > 0) e.cargaT -= dt;
        else if ((e.cargaCd -= dt) <= 0) {
          e.cargaCd = d.charge.every; e.cargaT = d.charge.dur;
          this.fx.push({ k: 'dust', x: e.x, y: e.y, t: 0, T: 0.6, r: d.r * 1.6 });
          this.emit({ type: 'embiste', enemy: e });
          this.snd('bossSpawn', e.x);
        }
      }
      return false;
    }
    // lo que trae el evento a cada enemigo de la oleada (los dorados, las copias falsas)
    alAparecer(e) {
      if (e.d.boss) return;
      const ev = this.evento;
      ev.n++;
      if (ev.id === 'oro' && ev.n % 6 === 0) { e.dorado = true; e.hp *= 3; e.maxHp *= 3; }
      else if (ev.id === 'espejismo' && ev.n % 3 === 0) {
        const c = this.spawn(e.type, e.path, Math.max(0, e.dist - 18), e.hpM);
        c.falso = true; c.hp = c.maxHp = c.maxHp * 0.3; c.shield = c.maxShield = 0;
        if (e.mod) this.modifica(c, e.mod);
      }
      // cuarta era: Legión de Élite y Escudos Rúnicos
      else if (ev.id === 'elite' && ev.n % 4 === 0) { e.elite = true; e.hp *= 2; e.maxHp *= 2; }
      else if (ev.id === 'runas') { e.maxShield = Math.max(e.maxShield, e.maxHp * 0.4); e.shield = e.maxShield; }
    }
    // relojes de la tercera era en cada paso de una ronda: eventos, los que se levantan, el vendaval
    tickTercera(dt) {
      if (this.era4) this.tickCuarta(dt);
      if (this.era5) this.tickQuinta(dt);
      if (this.vendavalT > 0) this.vendavalT -= dt;
      // Contagio: cada infectada pasa las esporas a las sanas que tiene cerca (los Pararrayos protegen)
      if (this.ley === 'contagio' && (this.contagioT -= dt) <= 0) {
        this.contagioT = CONTAGIO.cada;
        const enfermas = this.towers.filter(t => t.esporaT > 0.2);
        for (const a of enfermas) for (const t of this.towers) {
          if (t.esporaT > 0 || this.protegida(t) || Math.hypot(t.x - a.x, t.y - a.y) > CONTAGIO.r) continue;
          t.esporaT = CONTAGIO.dur;
          this.fx.push({ k: 'bolt', pts: [[a.x, a.y], [(a.x + t.x) / 2, (a.y + t.y) / 2 - 8], [t.x, t.y]], t: 0, T: 0.4, color: '#d85aa8', w: 2 });
        }
      }
      if (this.caidos.length && this.time - this.caidos[0].t > 4) this.caidos = this.caidos.filter(c => this.time - c.t <= 4);
      if (this.alzar.length) {
        for (const a of this.alzar) if ((a.espera -= dt) <= 0) this.levanta(a, 0.5);
        this.alzar = this.alzar.filter(a => a.espera > 0);
      }
      const ev = this.evento;
      if (!ev) return;
      const cur = this.curRound() || 1, k = PD.hpMult(this.L, cur) * PD.hpBoost(cur, false);
      if (ev.id === 'meteoros') {
        if ((ev.a -= dt) <= 0) {
          ev.a = 2.5;
          const p = this.paths[Math.floor(this.rnd() * this.paths.length)];
          posAt(p, p.len * (0.1 + this.rnd() * 0.85), tmp);
          this.shells.push({ x0: tmp.x - 160, y0: tmp.y - 420, x1: tmp.x, y1: tmp.y, t: 0, T: 0.9, estrella: true, meteor: true, radius: 70 });
        }
      } else if (ev.id === 'tormenta') {
        if ((ev.a -= dt) <= 0) {
          ev.a = 2;
          const vivos = this.enemies.filter(e => !e.dead && !e.burrowed && !(e.huesosT > 0));
          if (vivos.length) {
            const e = vivos[Math.floor(this.rnd() * vivos.length)];
            this.fx.push({ k: 'bolt', pts: [[e.x + 25, -10], [e.x - 10, e.y * 0.5], [e.x, e.y]], t: 0, T: 0.35, color: '#fff27a', w: 4 });
            this.damage(e, 15 * k, 'elec', null, {});
            if (!e.dead) this.applyStun(e, 0.5);
            this.snd('zap', e.x);
          }
        }
        if ((ev.b -= dt) <= 0) {
          ev.b = 7;
          const ts = this.towers.filter(t => !(t.disImm > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
          if (ts.length) {
            const t = ts[Math.floor(this.rnd() * ts.length)];
            this.disableTower(t, 2.5);
            this.fx.push({ k: 'bolt', pts: [[t.x + 30, -10], [t.x - 10, t.y * 0.5], [t.x, t.y]], t: 0, T: 0.4, color: '#fff27a', w: 5 });
            this.fx.push({ k: 'flashscreen', t: 0, T: 0.25, color: 'rgba(255,250,200,' });
            this.snd('zapBig', t.x);
          }
        }
      } else if (ev.id === 'apagon') {
        if (this.apagonT > 0) this.apagonT -= dt;
        if ((ev.a -= dt) <= 0) { ev.a = 8; this.apagonT = 3; this.snd('sabotage'); }
      } else if (ev.id === 'esporas') {
        if ((ev.a -= dt) <= 0) {
          ev.a = 5;
          const libres = this.towers.filter(t => !(t.esporaT > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
          for (let i = 0; i < 2 && libres.length; i++) {
            const t = libres.splice(Math.floor(this.rnd() * libres.length), 1)[0];
            t.esporaT = 4;
            this.fx.push({ k: 'splash', x: t.x, y: t.y, t: 0, T: 0.8, r: 30, color: '#d85aa8' });
          }
        }
      }
    }

    // ================== CUARTA ERA: mecánicas y eventos ==================
    // Todo esto corre solo con this.era4 (o con campos que solo tienen sus enemigos y torres).
    // Marca de jade (Pagoda, Kaito, Aliento de Jade): si muere marcado, estalla.
    marcaJade(e, s, src) {
      if (e.dead || !s) return;
      e.jadeT = Math.max(e.jadeT || 0, s.jadeDur || 4);
      if (!(e.jadePct >= s.jadePct)) { e.jadePct = s.jadePct; e.jadeR = s.jadeR; e.jadeChain = !!s.jadeChain; e.jadeStun = s.jadeStun || 0; e.jadeSrc = src; }
    }
    // los estallidos de jade se resuelven en cola (una cadena larga no apila llamadas)
    estallidos() {
      let n = 0;
      const o = { ap: 1, bossMult: 0.25 };
      while (this.jadeQ.length && n++ < 400) {
        const b = this.jadeQ.shift(), vict = [];
        this.fx.push({ k: 'splash', x: b.x, y: b.y, t: 0, T: 0.5, r: b.r, color: '#5affb0' });
        this.grid.query(b.x, b.y, b.r + 46, q => { if (!q.dead && q.id !== b.id && Math.hypot(q.x - b.x, q.y - b.y) <= b.r + q.d.r * 0.5) vict.push(q); });
        for (const q of vict) {
          if (q.dead) continue;
          if (b.chain) this.marcaJade(q, { jadePct: b.pct, jadeR: b.r, jadeDur: 2, jadeChain: true, jadeStun: b.stun }, b.src);
          this.damage(q, b.dmg, 'phys', b.src, o);
          if (b.stun && !q.dead) this.applyStun(q, b.stun);
        }
      }
      if (n) this.snd('boomSmall', 500);
      this.jadeQ.length = 0;
    }
    // Ruleta del Payaso: cada golpe tira la ruleta (el azar es el de la partida)
    ruleta(e, p, dm) {
      const s = p.src.s, x = this.rnd();
      let acc = s.suerteJack;
      if (x < acc) { this.fx.push({ k: 'text', x: e.x, y: e.y - 16, t: 0, T: 1, text: '¡PREMIO!', color: '#ffd84d' }); return dm * s.jackX; }
      if (x < (acc += s.suerteCrit)) return dm * s.critX;
      if (x < (acc += s.suerteStun)) { if (!e.d.boss) this.applyStun(e, 0.8); return dm; }
      if (x < (acc += s.suerteOro)) {
        const g = s.oroN * PD.incomeMult(this.curRound() || 1);
        this.money += g;
        this.fx.push({ k: 'text', x: e.x, y: e.y - 14, t: 0, T: 0.8, text: '+' + Math.max(1, Math.round(g)), color: '#ffe08a' });
      }
      return dm;
    }
    // lo que pasa al caer en la cuarta era: estallidos de jade, cajas sorpresa y el saber del Grimorio
    alCaerCuarta(e, src) {
      const d = e.d;
      if (e.jadeT > 0) {
        const cur = this.curRound() || 1, tope = JADE_TOPE * PD.hpMult(this.L, cur) * PD.hpBoost(cur, false) * this.vidaTarde();
        (this.jadeQ || (this.jadeQ = [])).push({ x: e.x, y: e.y, id: e.id, dmg: Math.min(e.maxHp * e.jadePct, tope), pct: e.jadePct, r: e.jadeR, chain: e.jadeChain, stun: e.jadeStun, src: e.jadeSrc });
      }
      if (d.sorpresa) {
        const T = d.sorpresa.tipos;
        for (let i = 0; i < d.sorpresa.n; i++) {
          const c = this.spawn(T[Math.floor(this.rnd() * T.length)], e.path, e.dist - i * 10 + 4, e.hpM);
          c.pulled = e.pulled; c.kb = e.kb ? { ...e.kb } : null; c.rifted = e.rifted;
          if (e.mod) this.modifica(c, e.mod);
        }
        this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.5, color: '#ff9ad8', r: d.r * 1.5 });
      }
      if (src && src.def && src.def.kind === 'tome') src.saber = (src.saber || 0) + 1;
    }
    // Meteorito: se parte en dos mitades con la mitad de la vida que le queda
    fragmenta(e) {
      e.partido = true; e.hp *= 0.5;
      const c = this.spawn(e.type, e.path, Math.max(0, e.dist - 14), e.hpM);
      c.partido = true; c.hp = e.hp; c.maxHp = e.maxHp; c.shield = c.maxShield = 0;
      c.pulled = e.pulled; c.kb = e.kb ? { ...e.kb } : null; c.rifted = e.rifted;
      if (e.mod) this.modifica(c, e.mod);
      this.fx.push({ k: 'boom', x: e.x, y: e.y, t: 0, T: 0.35, r: e.d.r * 1.4, color: '#ff8a3a' });
    }
    // detener el tiempo a un enemigo (a los jefes no: a ellos, con `conJefes`, solo se les cobra)
    detiene(e, dur, x, src, conJefes) {
      if (e.dead || e.d.sinTiempo) return;
      if (e.d.boss) { if (!conJefes) return; e.cobraT = Math.max(e.cobraT || 0, dur); }
      else { if (e.paradoImm > 0) return; e.paradoT = Math.max(e.paradoT || 0, dur); }
      if (!e.paradoAcum) e.paradoAcum = 0;
      e.paradoX = Math.max(e.paradoX || 0, x);
      if (!e.paradoSrc) e.paradoSrc = src;
    }
    // vuelve el tiempo: se cobra lo recibido mientras estuvo detenido
    cobra(e) {
      const a = e.paradoAcum * (e.paradoX || 0), src = e.paradoSrc;
      e.paradoAcum = 0; e.paradoX = 0; e.paradoSrc = null;
      if (!e.d.boss) e.paradoImm = PARADO_IMM;
      if (a > 0) {
        this.fx.push({ k: 'text', x: e.x, y: e.y - 18, t: 0, T: 0.9, text: '⏳ ' + Math.round(a), color: '#ffcf4d' });
        this.damage(e, a, 'arcane', src, { noAcum: true, noEco: true });
      }
    }
    // Carcajada: cambia de sitio dos torres
    baraja(e) {
      const ts = this.towers.filter(t => !this.protegida(t)).sort((a, b) => a.id - b.id);
      if (ts.length < 2) return;
      const a = ts.splice(Math.floor(this.rnd() * ts.length), 1)[0], b = ts[Math.floor(this.rnd() * ts.length)];
      const ax = a.x, ay = a.y;
      a.x = b.x; a.y = b.y; b.x = ax; b.y = ay;
      for (const t of [a, b]) { t.spots = null; t.pspots = null; this.fx.push({ k: 'puff', x: t.x, y: t.y, t: 0, T: 0.6, color: '#ff4a6a', r: 26 }); }
      this.recalcAll();
      this.emit({ type: 'baraja', enemy: e, a, b });
      this.snd('teleport', e.x);
    }
    // la gravedad de Vórtex: la primera vez que un proyectil pasa cerca, puede salir desviado
    desvia(p, jefes) {
      for (const b of jefes) {
        const D = b.d.desvia;
        if (Math.hypot(p.x - b.x, p.y - b.y) > D.r) continue;
        p.desv = true;
        if (this.rnd() < D.p) {
          const a = Math.atan2(p.vy, p.vx) + (this.rnd() < 0.5 ? -1.6 : 1.6), sp = Math.hypot(p.vx, p.vy);
          p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.homing = false;
          this.fx.push({ k: 'puff', x: p.x, y: p.y, t: 0, T: 0.3, color: '#8affff', r: 6 });
        }
        return;
      }
    }
    // auras: falange, el silencio de Lumen, el disruptor de Vega, la vejez de Cronos y los pozos
    aurasCuarta(list, dt) {
      for (const e of list) { e.callado = false; e.falangeOn = false; e.pozoF = 1; }
      for (const e of list) {
        const F = e.d.falange;
        if (!F || e.dead) continue;
        let n = 0;
        for (const o of list) if (o !== e && !o.dead && o.d.falange && Math.abs(o.x - e.x) < F.r && Math.hypot(o.x - e.x, o.y - e.y) < F.r) n++;
        e.falangeOn = n >= F.n;
      }
      for (const t of this.towers) if (t.def.hero && t.disabledT <= 0 && (t.s.silencio || t.s.disruptor || t.s.edadAura)) {
        const s = t.s, R = s.range;
        for (const e of list) if (!e.dead && Math.abs(e.x - t.x) < R + 30 && Math.hypot(e.x - t.x, e.y - t.y) < R + e.d.r * 0.5) {
          if (s.silencio && !e.d.boss) e.callado = true;
          if (s.disruptor && e.shield > 0) { e.shield = Math.max(0, e.shield - e.maxShield * s.disruptor * dt); e.shieldT = 0; }
          if (s.edadAura) e.edad = Math.min(s.edadTope, (e.edad || 0) + s.edadAura * dt);
        }
      }
      for (const p of this.pozos) for (const e of list) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < p.r + e.d.r * 0.5) e.pozoF = Math.max(e.pozoF, p.mult);
    }
    // multiplicador de velocidad de la cuarta era (formas, cuerda, pozos, Furia Ancestral)
    velCuarta(e) {
      let v = 1;
      if (e.forma) v *= e.forma === 'tierra' ? e.d.formas.lento : e.d.formas.rapido;
      if (e.d.cuerda) v *= Math.min(e.d.cuerda.max, 1 + Math.floor(e.cuerdaT / e.d.cuerda.cada) * e.d.cuerda.paso);
      if (e.pozoF > 1) v *= e.pozoF;
      if (this.evento && this.evento.id === 'furia' && e.hp < e.maxHp * 0.5) v *= 1.5;
      return v;
    }
    // las mecánicas por enemigo (relojes, umbrales de los jefes). true: dejó de existir este paso
    cuartaEra(e, d, dt, mudo, cur, hurry) {
      if (e.calladoT > 0) e.calladoT -= dt;
      if (e.jadeT > 0) e.jadeT -= dt;
      if (e.paradoImm > 0) e.paradoImm -= dt;
      if (e.paradoT > 0 || e.cobraT > 0) {
        if (e.paradoT > 0) e.paradoT -= dt;
        if (e.cobraT > 0) e.cobraT -= dt;
        if (!(e.paradoT > 0) && !(e.cobraT > 0)) { this.cobra(e); if (e.dead) return true; }
      }
      if (this.evento && this.evento.id === 'vital' && !d.boss && !hurry && e.poisT <= 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.015 * dt);
      if (d.malabares) {
        if (e.malabT > 0) { e.malabT -= dt; if (e.malabT <= 0) e.malabCd = d.malabares.every; }
        else if (!mudo && (e.malabCd -= dt) <= 0) e.malabT = d.malabares.dur;
      }
      if (d.contra && !e.contraOn && !mudo && (e.contraT -= dt) <= 0) {
        e.contraOn = true;
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.4, r0: e.d.r, r1: e.d.r + 10, color: '#9ab4ff', w: 2 });
      }
      if (d.clona && !e.clon && e.clones < d.clona.max && !mudo && !hurry && (e.clonaT -= dt) <= 0) {
        e.clonaT = d.clona.every; e.clones++;
        const c = this.spawn(e.type, e.path, Math.max(0, e.dist - 14), e.hpM);
        c.clon = true; c.hp = c.maxHp = e.maxHp * d.clona.f; c.shield = c.maxShield = 0;
        if (e.mod) this.modifica(c, e.mod);
        this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, T: 0.5, color: '#5aff6a', r: d.r * 1.4 });
      }
      if (d.abduce && !mudo && !hurry && (e.abduceT -= dt) <= 0) {
        e.abduceT = d.abduce.every;
        let o = null;
        for (const q of this.enemies) {
          if (q === e || q.dead || q.d.boss || q.d.big || q.burrowed || q.huesosT > 0 || Math.hypot(q.x - e.x, q.y - e.y) > d.abduce.radius) continue;
          if (!o || q.dist < o.dist || (q.dist === o.dist && q.id < o.id)) o = q;
        }
        if (o) {
          const P = this.paths[o.path];
          this.fx.push({ k: 'bolt', pts: [[e.x, e.y], [o.x, o.y]], t: 0, T: 0.4, color: '#5affd8', w: 3 });
          o.dist = Math.min(P.len - 60, o.dist + d.abduce.dist);
          posAt(P, o.dist, tmp); o.x = tmp.x; o.y = tmp.y; o.a = tmp.a;
          if (o.engaged) this.release(o);
          this.fx.push({ k: 'puff', x: o.x, y: o.y, t: 0, T: 0.5, color: '#5affd8', r: o.d.r * 1.4 });
        }
      }
      if (d.cuerda) e.cuerdaT += dt;
      // ---- jefes ----
      if (d.formas && (e.formaT -= dt) <= 0) {
        e.forma = e.forma === 'tierra' ? 'cielo' : 'tierra'; e.formaT = d.formas.every;
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.7, r0: 10, r1: d.r + 40, color: e.forma === 'cielo' ? '#bff8ff' : '#3ac88a', w: 5 });
        this.emit({ type: 'forma', enemy: e });
        this.snd('teleport', e.x);
      }
      if (d.perla && !e.perlaUsada && e.hp < e.maxHp * d.perla.at) {
        e.perlaUsada = true; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * d.perla.heal);
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 1, r0: 10, r1: 140, color: '#ffd84d', w: 6 });
        this.emit({ type: 'perla', enemy: e });
        this.snd('revive', e.x);
      }
      if (d.barajar && !hurry && (e.barajaT -= dt) <= 0) { e.barajaT = d.barajar.every; this.baraja(e); }
      if (d.gran && !e.granUsada && e.hp < e.maxHp * d.gran.at) {
        e.granUsada = true; e.invulnT = Math.max(e.invulnT, d.gran.dur);
        const hpM = PD.hpMult(this.L, cur);
        for (let i = 0; i < d.gran.n; i++) this.spawn(d.gran.type, e.path, Math.max(0, e.dist - 30 - i * 16), hpM);
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 1, r0: 10, r1: 160, color: '#ff4a6a', w: 6 });
        this.emit({ type: 'granFuncion', enemy: e });
        this.snd('bossSpawn', e.x);
      }
      if (d.roba && !hurry && (e.robaT -= dt) <= 0) {
        e.robaT = d.roba.every;
        const R = d.roba, ts = this.towers.filter(t => !this.protegida(t) && Math.hypot(t.x - e.x, t.y - e.y) < R.radius).sort((a, b) => b.dealt - a.dealt || a.id - b.id).slice(0, R.n);
        for (const t of ts) {
          t.robadoT = R.dur;
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * R.heal);
          this.fx.push({ k: 'bolt', pts: [[t.x, t.y], [(t.x + e.x) / 2, (t.y + e.y) / 2 - 30], [e.x, e.y]], t: 0, T: 0.5, color: '#ffd84d', w: 3 });
        }
        if (ts.length) this.snd('sabotage', e.x);
      }
      if (d.capitulos) {
        const C = d.capitulos;
        while (e.capI < C.at.length && e.hp < e.maxHp * C.at[e.capI]) {
          e.capI++;
          for (const o of this.enemies) if (!o.dead && o !== e && !o.d.boss) { o.maxShield = Math.max(o.maxShield, o.maxHp * C.escudo); o.shield = o.maxShield; o.shieldT = 0; }
          e.shield += e.maxHp * C.propio; e.maxShield = Math.max(e.maxShield, e.shield);
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.5, color: 'rgba(255,220,120,' });
          this.emit({ type: 'capitulo', enemy: e, n: e.capI });
          this.snd('shield', e.x);
        }
      }
      if (d.pozo && !hurry && (e.pozoT -= dt) <= 0) {
        e.pozoT = d.pozo.every;
        const P = this.paths[e.path];
        posAt(P, Math.min(P.len - 40, e.dist + d.pozo.delante), tmp);
        this.pozos.push({ x: tmp.x, y: tmp.y, r: d.pozo.r, mult: d.pozo.mult, t: d.pozo.dur, T: d.pozo.dur });
        this.fx.push({ k: 'ring', x: tmp.x, y: tmp.y, t: 0, T: 0.8, r0: d.pozo.r * 1.6, r1: 6, color: '#8affff', w: 4 });
        this.snd('ab_blackhole', tmp.x);
      }
      if (d.rebobina) {
        const RB = d.rebobina;
        if ((e.histT += dt) >= 0.5) { e.histT = 0; e.hist.push(e.hp); if (e.hist.length > RB.atras * 2) e.hist.shift(); }
        if (!hurry && (e.rebT -= dt) <= 0) {
          e.rebT = RB.every;
          const antes = e.hist.length ? e.hist[0] : e.hp;
          if (antes > e.hp) {
            e.hp = Math.min(e.maxHp, antes);
            this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 1, r0: 140, r1: 10, color: '#ffcf4d', w: 6 });
            this.emit({ type: 'rebobina', enemy: e });
            this.snd('revive', e.x);
          }
        }
      }
      if (d.paradoja && !hurry && (e.paraT -= dt) <= 0) {
        e.paraT = d.paradoja.every;
        for (const t of this.towers) if (!this.protegida(t) && Math.hypot(t.x - e.x, t.y - e.y) < d.paradoja.r) t.paradojaT = d.paradoja.dur;
        this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: 0.9, r0: 10, r1: d.paradoja.r, color: '#c8a0ff', w: 5 });
        this.snd('sabotage', e.x);
      }
      return false;
    }
    // relojes de la cuarta era en cada paso de una ronda: Todo Está Escrito, pozos y los eventos tardíos
    tickCuarta(dt) {
      if (this.escritoT > 0) this.escritoT -= dt;
      if (this.pozos.length) { for (const p of this.pozos) p.t -= dt; this.pozos = this.pozos.filter(p => p.t > 0); }
      const ev = this.evento;
      if (!ev) return;
      const hurry = this.rt > (this.hurryT || 1e9);
      if (ev.id === 'portales') {
        if ((ev.a -= dt) <= 0) {
          ev.a = 5;
          if (hurry) return;
          const vivos = this.enemies.filter(e => !e.dead && !e.d.boss && !e.burrowed && !(e.huesosT > 0)).sort((a, b) => a.id - b.id);
          for (let i = 0; i < 3 && vivos.length; i++) {
            const o = vivos.splice(Math.floor(this.rnd() * vivos.length), 1)[0], P = this.paths[o.path];
            this.fx.push({ k: 'puff', x: o.x, y: o.y, t: 0, T: 0.5, color: '#c87aff', r: o.d.r * 1.5 });
            o.dist = Math.min(P.len - 60, o.dist + 100);
            posAt(P, o.dist, tmp); o.x = tmp.x; o.y = tmp.y; o.a = tmp.a;
            if (o.engaged) this.release(o);
            this.fx.push({ k: 'puff', x: o.x, y: o.y, t: 0, T: 0.5, color: '#c87aff', r: o.d.r * 1.5 });
          }
          this.snd('teleport');
        }
      } else if (ev.id === 'terremoto') {
        if ((ev.a -= dt) <= 0) {
          ev.a = 9;
          const ts = this.towers.filter(t => !(t.disImm > 0) && !this.protegida(t)).sort((a, b) => a.id - b.id);
          for (let i = 0; i < 3 && ts.length; i++) {
            const t = ts.splice(Math.floor(this.rnd() * ts.length), 1)[0];
            this.disableTower(t, 2);
            this.fx.push({ k: 'dust', x: t.x, y: t.y, t: 0, T: 0.6, r: 30 });
          }
          this.fx.push({ k: 'flashscreen', t: 0, T: 0.3, color: 'rgba(160,110,60,' });
          this.snd('golemHit');
        }
      }
    }
  }

  // la versión del motor de las partidas nuevas (prueba.js: VERSION)
  PD.MOTOR_VE = 9;
  PD.Game = Game;
})();
