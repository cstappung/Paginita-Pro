// pk-88 (pedido del dueño: «algo que los motive a volver cada cierto tiempo y sea visualmente atractivo», «más de 20
// días y que se pueda adornar personalizado»): el Árbol del Reino. Un edificio de 3×3 que es solo tuyo (`local`: no viaja
// al servidor ni da nada a la economía). Se riega una vez al día y cada riego es un día de crecimiento: 30 riegos hasta
// el Árbol del Reino y 30 más de «edad de oro». Si faltas, solo espera: nunca se marchita. Con los riegos se abren
// adornos (en huecos que también crecen), colores de copa, suelos y extras, todos a elección del jugador.
// Este archivo tiene las reglas (sin `document`: las pruebas lo cargan en Node) y el dibujo, que es pixel por pixel
// con semilla, en cuatro cuadros de balanceo, con su caché.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D;
  const A = PK.Arbol = {};
  const G = () => PK.Game;

  // ---------- Tablas ----------
  A.CRECE = 30; // riegos hasta el tamaño completo
  A.MAX = 60;   // después ya no cambia nada (se sigue pudiendo regar: cuenta los anillos)
  A.ETAPAS = [
    { d: 0, name: 'Semilla', txt: 'Recién plantada. Riégala y mañana asoma el brote.' },
    { d: 1, name: 'Brote', txt: 'Dos hojitas. Cada riego la hace crecer.' },
    { d: 3, name: 'Plantón', txt: 'Ya tiene tallo y un tutor que lo sostiene.' },
    { d: 6, name: 'Arbolito', txt: 'Le sale copa: ya se puede adornar.' },
    { d: 10, name: 'Árbol joven', txt: 'Las ramas se abren y entran más adornos.' },
    { d: 15, name: 'Árbol frondoso', txt: 'Una copa grande donde anidan pájaros.' },
    { d: 20, name: 'Árbol florido', txt: 'Florece la copa entera.' },
    { d: 25, name: 'Árbol ancestral', txt: 'Tronco nudoso, raíces a la vista y musgo colgando.' },
    { d: 30, name: 'Árbol del Reino', txt: 'Creció del todo. Ahora empieza su edad de oro.' },
    { d: 45, name: 'Árbol venerable', txt: 'Lo rodea un polvo dorado que brilla.' },
    { d: 60, name: 'Árbol legendario', txt: 'Una luz suave lo envuelve día y noche.' },
  ];
  // colores con nombre (rgb); 'reino' es el color de tus banderas
  A.COLORES = {
    ambar: ['Ámbar', [255, 186, 72]], rojo: ['Rojo', [224, 64, 56]], azul: ['Azul', [80, 140, 250]], verde: ['Verde', [96, 210, 110]],
    amarillo: ['Amarillo', [250, 214, 70]], blanco: ['Blanco', [244, 240, 228]], rosa: ['Rosa', [246, 140, 186]], lila: ['Lila', [176, 132, 236]],
    oro: ['Oro', [244, 200, 70]], plata: ['Plata', [206, 214, 226]], naranja: ['Naranja', [246, 140, 50]], violeta: ['Violeta', [150, 90, 230]],
    reino: ['Color del reino', null],
  };
  A.ADORNOS = {
    cinta: { name: 'Cinta', dia: 6, cols: ['rojo', 'azul', 'amarillo', 'blanco', 'reino'] },
    farol: { name: 'Farol', dia: 6, cols: ['ambar', 'rojo', 'azul', 'verde'], luz: true },
    flor: { name: 'Flor', dia: 8, cols: ['rosa', 'blanco', 'lila', 'amarillo'] },
    campana: { name: 'Campanita', dia: 10, cols: ['oro', 'plata'] },
    fruta: { name: 'Fruta', dia: 12, cols: ['rojo', 'oro', 'naranja'] },
    pajaro: { name: 'Pájaro', dia: 16, cols: ['azul', 'rojo', 'amarillo'] },
    banderin: { name: 'Banderín', dia: 18, cols: ['reino', 'rojo', 'azul', 'blanco'] },
    estrella: { name: 'Estrella', dia: 22, cols: ['oro', 'plata'] },
    cristal: { name: 'Cristal', dia: 27, cols: ['azul', 'violeta', 'verde'], luz: true },
    frasco: { name: 'Frasco de luciérnagas', dia: 35, cols: ['verde', 'amarillo'], luz: true },
    papel: { name: 'Farolillo de papel', dia: 40, cols: ['rojo', 'rosa', 'amarillo'], luz: true },
    mariposa: { name: 'Mariposa', dia: 50, cols: ['azul', 'naranja', 'lila'] },
  };
  // paletas de la copa: de la sombra a la luz
  A.HOJAS = {
    verde: { name: 'Verde', dia: 0, pal: [[30, 66, 30], [46, 100, 40], [74, 140, 54], [120, 182, 76]] },
    primavera: { name: 'Primavera', dia: 8, pal: [[52, 100, 40], [86, 148, 56], [130, 194, 84], [190, 230, 136]] },
    estacion: { name: 'Según la estación', dia: 10, pal: null },
    otono: { name: 'Otoño', dia: 14, pal: [[104, 36, 20], [164, 66, 28], [216, 116, 40], [248, 176, 76]] },
    arce: { name: 'Arce rojo', dia: 23, pal: [[96, 20, 20], [150, 34, 30], [200, 58, 44], [240, 110, 80]] },
    cerezo: { name: 'Cerezo', dia: 20, pal: [[140, 56, 96], [204, 104, 146], [238, 156, 188], [255, 212, 228]] },
    nieve: { name: 'Escarcha', dia: 26, pal: [[30, 66, 44], [46, 96, 60], [72, 130, 80], [116, 170, 110]], nieve: true },
    plata: { name: 'Plata', dia: 32, pal: [[84, 94, 106], [132, 144, 156], [184, 192, 202], [232, 236, 242]] },
    dorado: { name: 'Dorado', dia: 40, pal: [[120, 82, 18], [184, 134, 28], [232, 186, 58], [255, 234, 136]], brillo: true },
    aurora: { name: 'Aurora', dia: 52, pal: [[36, 56, 104], [56, 124, 146], [104, 196, 176], [196, 168, 252]], aurora: true },
  };
  A.SUELOS = {
    pasto: { name: 'Pasto', dia: 0 }, trebol: { name: 'Tréboles', dia: 2 }, flores: { name: 'Flores', dia: 4 }, piedras: { name: 'Círculo de piedras', dia: 9 },
    adoquines: { name: 'Adoquines', dia: 16 }, musgo: { name: 'Musgo y hongos', dia: 24 }, petalos: { name: 'Pétalos', dia: 30 },
    oro: { name: 'Anillo de oro', dia: 48 },
  };
  A.EXTRAS = {
    regadera: { name: 'Regadera', dia: 5 }, banca: { name: 'Banca', dia: 7 }, cerco: { name: 'Cerco de madera', dia: 11 }, columpio: { name: 'Columpio', dia: 13 },
    nido: { name: 'Nido', dia: 16 }, faroles: { name: 'Faroles de piso', dia: 19, luz: true }, casita: { name: 'Casita del árbol', dia: 21 },
    luciernagas: { name: 'Luciérnagas de noche', dia: 25 }, raices: { name: 'Raíces de luz', dia: 45, luz: true }, halo: { name: 'Corona de luz', dia: 60, luz: true },
  };
  A.HUECOS_MAX = 24;
  A.huecos = d => (d < 6 ? 0 : Math.min(A.HUECOS_MAX, 2 + Math.floor((d - 6) * 0.75)));
  A.etapaDe = d => { let e = 0; for (let i = 0; i < A.ETAPAS.length; i++) if (d >= A.ETAPAS[i].d) e = i; return e; };
  A.siguiente = d => A.ETAPAS.find(e => e.d > d) || null;
  // todo lo que se abre exactamente con el riego d (para el aviso y el calendario)
  A.abreEn = function (d) {
    const out = [];
    const mira = (tabla, que) => { for (const k in tabla) if (tabla[k].dia === d) out.push({ que, id: k, name: tabla[k].name }); };
    mira(A.ADORNOS, 'adorno'); mira(A.HOJAS, 'hojas'); mira(A.SUELOS, 'suelo'); mira(A.EXTRAS, 'extra');
    if (d > 0 && A.huecos(d) > A.huecos(d - 1)) out.push({ que: 'hueco', id: 'hueco', name: A.huecos(d) === A.huecos(d - 1) + 1 ? 'un hueco más para adornos' : 'huecos para adornos' });
    const e = A.ETAPAS.find(x => x.d === d);
    if (e && d > 0) out.unshift({ que: 'etapa', id: 'etapa', name: e.name });
    return out;
  };
  // el próximo riego que trae algo
  A.proximo = function (d) {
    for (let n = d + 1; n <= A.MAX; n++) { const ab = A.abreEn(n).filter(x => x.que !== 'hueco'); if (ab.length) return { d: n, ab }; }
    return null;
  };

  // ---------- Estado (de la tierra: en el mar no se ve) ----------
  A.st = function () {
    const g = G(), s = g && g.state;
    if (!s) return null;
    const t = g.enMar && g.enMar() ? s.otro : s;
    if (!t) return null;
    if (!t.arbolReino) t.arbolReino = { d: 0, last: null, sem: (Math.random() * 2147483647) | 0, nombre: '', hojas: 'verde', suelo: 'pasto', extras: {}, adornos: [], hist: [] };
    return t.arbolReino; // (st.arbol ya es el árbol de talentos de vida.js)
  };
  A.edificio = () => { const g = G(); return g && !(g.enMar && g.enMar()) ? g.buildings.find(b => b.owner === 'p' && b.type === 'arbol') || null : null; };
  A.plantado = () => { const b = A.edificio(); return !!(b && b.done); };
  A.regadoHoy = () => { const a = A.st(); return !!a && a.last === U.dayKey(); };
  A.puede = () => A.plantado() && !A.regadoHoy();
  A.regar = function () {
    const a = A.st();
    if (!a || !A.puede()) return null;
    const antes = A.etapaDe(a.d);
    a.last = U.dayKey();
    a.d++;
    a.hist.push(a.last);
    if (a.hist.length > 90) a.hist.splice(0, a.hist.length - 90);
    a.vivo = Date.now(); // la animación de crecer (no hace falta guardarla, pero no molesta)
    if (G().stat) G().stat('riegos', 1);
    return { d: a.d, etapa: A.etapaDe(a.d), nueva: A.etapaDe(a.d) !== antes, abre: A.abreEn(a.d) };
  };
  A.abierto = (tabla, id) => { const a = A.st(), x = tabla[id]; return !!(a && x && a.d >= x.dia); };
  A.ponerAdorno = function (i, tipo, col) {
    const a = A.st();
    if (!a || !Number.isInteger(i) || i < 0 || i >= A.huecos(a.d)) return false;
    if (!tipo) { a.adornos[i] = null; return true; }
    const def = A.ADORNOS[tipo];
    if (!def || a.d < def.dia || !def.cols.includes(col)) return false;
    while (a.adornos.length <= i) a.adornos.push(null);
    a.adornos[i] = [tipo, col];
    return true;
  };
  A.elegir = function (que, id) {
    const a = A.st(), tabla = que === 'hojas' ? A.HOJAS : que === 'suelo' ? A.SUELOS : null;
    if (!a || !tabla || !tabla[id] || a.d < tabla[id].dia) return false;
    a[que] = id;
    return true;
  };
  A.extra = function (id, on) {
    const a = A.st();
    if (!a || !A.EXTRAS[id] || a.d < A.EXTRAS[id].dia) return false;
    if (on) a.extras[id] = 1; else delete a.extras[id];
    return true;
  };
  A.nombrar = function (s) { const a = A.st(); if (!a) return; a.nombre = String(s || '').replace(/\s+/g, ' ').trim().slice(0, 28); };
  A.nombre = () => { const a = A.st(); return (a && a.nombre) || D.BUILD.arbol.name; };
  // lo que el jugador eligió y todavía vale (un hueco que ya no existe no cuenta)
  A.adornosVivos = a => (a.adornos || []).slice(0, A.huecos(a.d));
  A.hojasDe = function (a, est) {
    if (a.hojas !== 'estacion') return A.HOJAS[a.hojas] ? a.hojas : 'verde';
    return ['primavera', 'verde', 'otono', 'nieve'][est | 0] || 'verde';
  };

  // ---------- Dibujo ----------
  // Lienzo del tamaño de un edificio de 3×3 (como isoSprite), con TOP de alto para la copa
  const CW = 116, OX = 58, TOP = 132, CH = 6 * 8 + TOP + 6, GX = OX, GY = TOP + 24;
  A.LIENZO = { CW, CH, OX, TOP, GX, GY };
  const P = (x, y, z) => [OX + (x - y) * 16, TOP + (x + y) * 8 - z];
  const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const esc = (c, f) => [Math.min(255, c[0] * f), Math.min(255, c[1] * f), Math.min(255, c[2] * f)];
  function Buf() { this.d = new Uint8ClampedArray(CW * CH * 4); }
  Buf.prototype.set = function (x, y, c, a) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= CW || y >= CH) return;
    const o = (y * CW + x) * 4, d = this.d;
    if (a === undefined || a >= 255) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; return; }
    const t = a / 255, b = d[o + 3] / 255, na = t + b * (1 - t);
    if (na <= 0) return;
    d[o] = (c[0] * t + d[o] * b * (1 - t)) / na; d[o + 1] = (c[1] * t + d[o + 1] * b * (1 - t)) / na; d[o + 2] = (c[2] * t + d[o + 2] * b * (1 - t)) / na; d[o + 3] = na * 255;
  };
  Buf.prototype.a = function (x, y) { return x < 0 || y < 0 || x >= CW || y >= CH ? 0 : this.d[(y * CW + x) * 4 + 3]; };
  Buf.prototype.rect = function (x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, a); };
  // contorno oscuro alrededor de lo opaco (solo de esta capa)
  Buf.prototype.contorno = function (c) {
    const fuera = [];
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      if (this.a(x, y) > 140) continue;
      if (this.a(x + 1, y) > 140 || this.a(x - 1, y) > 140 || this.a(x, y + 1) > 140 || this.a(x, y - 1) > 140) fuera.push(x, y);
    }
    for (let i = 0; i < fuera.length; i += 2) this.set(fuera[i], fuera[i + 1], c);
  };
  Buf.prototype.sobre = function (o) { // pone o encima
    const d = this.d, e = o.d;
    for (let i = 0; i < d.length; i += 4) {
      const t = e[i + 3] / 255;
      if (!t) continue;
      const b = d[i + 3] / 255, na = t + b * (1 - t);
      d[i] = (e[i] * t + d[i] * b * (1 - t)) / na; d[i + 1] = (e[i + 1] * t + d[i + 1] * b * (1 - t)) / na; d[i + 2] = (e[i + 2] * t + d[i + 2] * b * (1 - t)) / na; d[i + 3] = na * 255;
    }
  };

  // El esqueleto del árbol adulto, con la semilla: tronco, ramas, copas (bolas de hojas) y los 24 lugares de los
  // adornos. Todo relativo a la base del tronco, con y negativo hacia arriba. Crecer es escalarlo.
  const ESQ = new Map();
  function esqueleto(sem) {
    if (ESQ.has(sem)) return ESQ.get(sem);
    const r = U.rng((sem ^ 0x51ed27) >>> 0), H = 54 + r() * 8, lean = (r() - 0.5) * 8;
    const tx = t => lean * t * t + Math.sin(t * 3.1 + sem) * 1.4;
    const ramas = [], copas = [];
    copas.push({ x: tx(1), y: -H - 6, r: 19, z: 0.2 });
    const n = 6;
    for (let i = 0; i < n; i++) {
      const t = 0.42 + (0.5 * i) / (n - 1) + (r() - 0.5) * 0.05, lado = i % 2 ? 1 : -1;
      const bx = tx(t), by = -H * t;
      const ang = -Math.PI / 2 + lado * (0.62 + r() * 0.45) * (1.12 - t * 0.35), L = 33 * (1.18 - t * 0.6) + r() * 5;
      const ex = bx + Math.cos(ang) * L, ey = by + Math.sin(ang) * L;
      ramas.push({ x0: bx, y0: by, x1: ex, y1: ey, w0: 4 * (1.2 - t * 0.6), w1: 1.4, lado });
      copas.push({ x: ex, y: ey - 3, r: 13 + r() * 3 + (1 - t) * 4, z: r() < 0.3 ? -1 : 1 });
      if (r() < 0.65) {
        const a2 = ang - lado * (0.5 + r() * 0.3), L2 = L * (0.42 + r() * 0.18), mx = bx + (ex - bx) * 0.55, my = by + (ey - by) * 0.55;
        const fx = mx + Math.cos(a2) * L2, fy = my + Math.sin(a2) * L2;
        ramas.push({ x0: mx, y0: my, x1: fx, y1: fy, w0: 2, w1: 1, lado });
        copas.push({ x: fx, y: fy - 2, r: 9 + r() * 3, z: r() < 0.5 ? -1 : 1 });
      }
    }
    const base = copas.length;
    for (let i = 0; i < 7; i++) {
      const a = copas[1 + Math.floor(r() * (base - 1))], b = copas[0];
      copas.push({ x: (a.x + b.x) / 2 + (r() - 0.5) * 10, y: (a.y + b.y) / 2 + (r() - 0.5) * 8, r: 12 + r() * 4, z: r() < 0.4 ? -1 : 0.5 });
    }
    // las que tapan la punta del tronco (si no, se ve el tronco cruzando la copa)
    for (let i = 0; i < 4; i++) { const t = 0.74 + i * 0.08; copas.push({ x: tx(t) + (i % 2 ? 7 : -7) + (r() - 0.5) * 4, y: -H * t - 4, r: 12 + r() * 3, z: 0.6 }); }
    // que la copa quepa en el lienzo (±54 px del tronco)
    for (const c of copas) { if (c.x + c.r > 53) c.x = 53 - c.r; if (c.x - c.r < -53) c.x = -53 + c.r; }
    // adornos: puntos en la mitad de abajo de las bolas de adelante, el primero el más bajo y cada uno lejos de los demás
    const cand = [];
    for (const c of copas) if (c.z >= 0) for (let k = 0; k < 8; k++) {
      const a = Math.PI * (0.12 + 0.76 * r()), rr = c.r * (0.45 + 0.4 * r());
      cand.push({ x: c.x + Math.cos(a) * rr, y: c.y + Math.sin(a) * rr * 0.85, alto: -c.y });
    }
    const anclas = [];
    cand.sort((p, q) => q.y - p.y);
    anclas.push(cand.shift());
    while (anclas.length < A.HUECOS_MAX && cand.length) {
      let mejor = 0, md = -1;
      for (let i = 0; i < cand.length; i++) { let m = 1e9; for (const p of anclas) m = Math.min(m, Math.hypot(p.x - cand[i].x, p.y - cand[i].y)); if (m > md) { md = m; mejor = i; } }
      anclas.push(cand.splice(mejor, 1)[0]);
    }
    const baja = ramas.filter(q => q.lado < 0).sort((p, q) => q.y0 - p.y0)[0] || ramas[0];
    const nidoR = ramas[Math.min(3, ramas.length - 1)];
    const e = { H, tx, ramas, copas, anclas, columpio: { x: baja.x0 + (baja.x1 - baja.x0) * 0.7, y: baja.y0 + (baja.y1 - baja.y0) * 0.7 }, nido: { x: nidoR.x0 + (nidoR.x1 - nidoR.x0) * 0.55, y: nidoR.y0 + (nidoR.y1 - nidoR.y0) * 0.55 } };
    ESQ.set(sem, e);
    return e;
  }
  A.escalaDe = d => (d < 6 ? 0 : 0.3 + 0.7 * Math.min(1, (d - 6) / (A.CRECE - 6)));

  const CORTEZA = [[54, 36, 22], [82, 56, 34], [112, 78, 48], [146, 106, 66]];
  const CORTEZA_VIEJA = [[46, 34, 26], [72, 54, 40], [98, 78, 58], [128, 106, 82]];
  // de quién es el árbol que se dibuja: el de un vecino trae el color de sus banderas en a.col (pk-101)
  let colReino = null;
  const colorDe = id => (id === 'reino' ? colReino || (PK.Sprites && PK.Sprites.colorBanderas ? PK.Sprites.colorBanderas('p') : D.PLAYER_COLOR || [200, 60, 60]) : (A.COLORES[id] || A.COLORES.blanco)[1]);

  // una rama o el tronco: cada píxel según su lado (la luz viene de arriba a la izquierda)
  function palo(b, x0, y0, x1, y1, w0, w1, pal, sem) {
    const minx = Math.floor(Math.min(x0, x1) - Math.max(w0, w1)), maxx = Math.ceil(Math.max(x0, x1) + Math.max(w0, w1));
    const miny = Math.floor(Math.min(y0, y1) - Math.max(w0, w1)), maxy = Math.ceil(Math.max(y0, y1) + Math.max(w0, w1));
    const vx = x1 - x0, vy = y1 - y0, ll = vx * vx + vy * vy || 1, L = Math.sqrt(ll), nx = -vy / L, ny = vx / L;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const px = x + 0.5, py = y + 0.5, t = Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / ll));
      const qx = x0 + vx * t, qy = y0 + vy * t, w = (w0 + (w1 - w0) * t) / 2, dx = px - qx, dy = py - qy, dd = Math.hypot(dx, dy);
      if (dd > w + 0.3) continue;
      let s = (dx * nx + dy * ny) / (w || 1); // −1 … 1 de un lado al otro
      if (nx > 0) s = -s;
      let k = s < -0.45 ? 3 : s < 0.1 ? 2 : s < 0.6 ? 1 : 0;
      const h = U.hash(x, Math.floor(y / 3), sem);
      if (h > 0.86) k = Math.max(0, k - 1); // vetas de la corteza
      b.set(x, y, pal[k]);
    }
  }
  // una bola de hojas con borde irregular, luz de arriba a la izquierda y textura de hojitas
  function copa(b, cx, cy, r, pal, sem, extra) {
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2), y0 = Math.floor(cy - r - 2), y1 = Math.ceil(cy + r + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, ang = Math.atan2(dy, dx);
      const rr = r * (0.86 + 0.16 * U.noise(ang * 1.6 + 7, cx * 0.1 + sem * 0.001, sem));
      if (dx * dx + dy * dy > rr * rr) continue;
      const luz = (-dx * 0.55 - dy * 0.85) / rr + (U.noise(x * 0.32, y * 0.32, sem + 5) - 0.5) * 0.7;
      let k = luz > 0.42 ? 3 : luz > -0.02 ? 2 : luz > -0.5 ? 1 : 0;
      const h = U.hash(x, y, sem + 11);
      if (h > 0.9) k = Math.min(3, k + 1); else if (h < 0.08) k = Math.max(0, k - 1);
      let c = pal[k];
      if (extra) c = extra(x, y, dx, dy, rr, k, c);
      b.set(x, y, c);
    }
  }

  // Los adornos, pequeños dibujos colgados (o posados) en (x, y). Devuelven luces [x, y, radio, color].
  function adorno(b, tipo, col, x, y, f, luces) {
    const C = colorDe(col), O = [28, 22, 18], cl = esc(C, 1.35), cd = esc(C, 0.6);
    x = Math.round(x); y = Math.round(y);
    const hilo = n => { for (let i = 0; i < n; i++) b.set(x, y + i, [70, 56, 40]); };
    switch (tipo) {
      case 'farol': hilo(2); b.rect(x - 2, y + 2, 5, 1, O); b.rect(x - 2, y + 3, 5, 4, O); b.rect(x - 1, y + 3, 3, 3, C); b.set(x - 1, y + 3, cl); b.rect(x - 2, y + 7, 5, 1, O); luces.push([x, y + 5, 14, C]); break;
      case 'papel': hilo(2); b.rect(x - 2, y + 2, 5, 6, O); b.rect(x - 1, y + 2, 3, 6, C); b.rect(x - 2, y + 3, 5, 4, C); b.set(x - 1, y + 3, cl); b.set(x, y + 8, [250, 210, 90]); luces.push([x, y + 5, 12, C]); break;
      case 'cinta': b.rect(x - 2, y, 2, 2, C); b.rect(x + 1, y, 2, 2, C); b.set(x, y, cd); b.set(x - 2, y, cl); for (let i = 0; i < 4; i++) { b.set(x - 1 - (i >> 1), y + 2 + i, i % 2 ? cd : C); b.set(x + 1 + (i >> 1), y + 2 + i, i % 2 ? C : cd); } break;
      case 'flor': for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) b.set(x + i, y + j, C); b.set(x - 1, y - 1, cl); b.set(x, y, [250, 210, 70]); break;
      case 'campana': hilo(1); b.rect(x - 1, y + 1, 3, 1, O); b.rect(x - 2, y + 2, 5, 3, O); b.rect(x - 1, y + 2, 3, 2, C); b.set(x - 1, y + 2, cl); b.rect(x - 2, y + 4, 5, 1, cd); b.set(x, y + 5, O); break;
      case 'fruta': b.set(x, y, [70, 50, 30]); b.set(x + 1, y, [80, 150, 60]); b.rect(x - 1, y + 1, 3, 3, C); b.set(x - 1, y + 1, cl); b.set(x + 1, y + 3, cd); break;
      case 'pajaro': { const al = f % 2; b.rect(x - 2, y - 2, 4, 2, C); b.set(x + 2, y - 3, C); b.set(x + 2, y - 2, C); b.set(x + 3, y - 2, [240, 190, 60]); b.set(x + 2, y - 3, O); b.set(x - 3, y - 2 - al, cd); b.set(x - 1, y - 3 - al, cl); b.set(x - 1, y, [60, 40, 30]); break; }
      case 'banderin': hilo(1); b.set(x - 3, y, [70, 56, 40]); b.set(x + 3, y, [70, 56, 40]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) b.set(x - 2 + j + (i >> 1), y + 1 + i, j === 0 ? cl : C); break;
      case 'estrella': { hilo(1); const s = f % 2 ? cl : C; for (const [i, j] of [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [-1, 3], [-2, 3], [1, 3], [2, 3], [-1, 2], [1, 2], [-1, 4], [1, 4]]) b.set(x + i, y + j, s); b.set(x, y + 3, [255, 255, 230]); break; }
      case 'cristal': hilo(2); for (const [i, j, k] of [[0, 2, 1], [-1, 3, 0], [0, 3, 1], [1, 3, 2], [-1, 4, 0], [0, 4, 1], [1, 4, 2], [0, 5, 2], [0, 6, 2]]) b.set(x + i, y + j, [cl, C, cd][k]); luces.push([x, y + 4, 9, C]); break;
      case 'frasco': hilo(1); b.rect(x - 2, y + 1, 5, 1, [110, 80, 50]); b.rect(x - 2, y + 2, 5, 5, O); b.rect(x - 1, y + 2, 3, 4, [70, 90, 80]); b.set(x - 1 + (f % 3), y + 3 + (f % 2), C); b.set(x + 1 - (f % 2), y + 4, esc(C, 1.2)); luces.push([x, y + 4, 10, C]); break;
      case 'mariposa': { const ab = f % 2; b.set(x, y, O); b.set(x, y + 1, O); b.rect(x - 2 + ab, y - 1, 2 - ab, 2, C); b.rect(x + 1, y - 1, 2 - ab, 2, C); b.set(x - 1, y + 1, cd); b.set(x + 1, y + 1, cd); break; }
    }
  }

  // El suelo de la plantación (debajo de todo)
  function suelo(b, a, e, s) {
    const id = A.SUELOS[a.suelo] ? a.suelo : 'pasto', rx = 36, ry = 18, sem = a.sem;
    for (let y = GY - ry - 1; y <= GY + ry + 1; y++) for (let x = GX - rx - 1; x <= GX + rx + 1; x++) {
      const dx = (x + 0.5 - GX) / rx, dy = (y + 0.5 - GY) / ry, d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      const h = U.hash(x, y, sem + 3), n = U.noise(x * 0.25, y * 0.4, sem);
      let c = mezcla([64, 112, 44], [92, 140, 58], n);
      if (id === 'adoquines' || id === 'oro') {
        const fila = Math.floor((y - GY) / 3), off = fila & 1 ? 3 : 0, junta = (y - GY + 99) % 3 === 0 || (x + off + 99) % 6 === 0;
        c = junta ? [104, 100, 92] : esc([168, 160, 146], 0.92 + h * 0.14);
        if (id === 'oro' && d2 > 0.62 && d2 < 0.82) c = junta ? [150, 112, 30] : esc([236, 190, 70], 0.9 + h * 0.2);
      } else if (id === 'musgo') c = mezcla([44, 86, 40], [70, 120, 52], n);
      if (d2 < 0.06 + 0.1 * s) c = mezcla([96, 70, 46], [120, 88, 56], h); // la tierra al pie
      if (d2 > 0.9 && id !== 'adoquines' && id !== 'oro') c = esc(c, 0.82);
      b.set(x, y, c);
      if (id === 'pasto' && h > 0.94) b.set(x, y - 1, [120, 176, 80]);
      if (id === 'flores' && d2 > 0.55 && h > 0.8) { const fl = [[246, 140, 186], [250, 214, 70], [244, 240, 228], [176, 132, 236]][Math.floor(U.hash(x, y, 9) * 4)]; b.set(x, y - 1, fl); }
      if (id === 'petalos' && h > 0.86) b.set(x, y, [246, 170, 200]);
      if (id === 'trebol' && h > 0.9 && d2 > 0.2) { const c = U.hash(x, y, 13) > 0.97 ? [120, 200, 90] : [70, 146, 56]; b.set(x, y - 1, c); b.set(x - 1, y, c); b.set(x + 1, y, c); if (c[0] > 100) b.set(x, y + 1, c); }
    }
    if (id === 'piedras') for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2, x = GX + Math.cos(t) * (rx - 2), y = GY + Math.sin(t) * (ry - 1); b.rect(x - 2, y - 1, 4, 2, [150, 146, 138]); b.rect(x - 1, y - 2, 2, 1, [186, 182, 172]); b.set(x + 1, y, [96, 92, 86]); }
    if (id === 'musgo') for (let i = 0; i < 6; i++) { const t = U.hash(i, 1, sem) * Math.PI * 2, rr = 0.5 + U.hash(i, 2, sem) * 0.4, x = Math.round(GX + Math.cos(t) * rx * rr), y = Math.round(GY + Math.sin(t) * ry * rr); b.set(x, y, [230, 220, 200]); b.rect(x - 1, y - 2, 3, 1, [200, 50, 40]); b.set(x, y - 3, [200, 50, 40]); b.set(x - 1, y - 2, [250, 240, 230]); }
  }

  // Dibuja el árbol entero en un lienzo (sin caché). o: { a, f, est, noche }
  A.dibujar = function (o) {
    const a = o.a, f = o.f || 0, d = Math.min(A.MAX, a.d), s = A.escalaDe(d), e = esqueleto(a.sem), luces = [];
    colReino = a.col || null;
    const hid = A.hojasDe(a, o.est), H0 = A.HOJAS[hid], ex = a.extras || {};
    const fondo = new Buf(), arbol = new Buf(), encima = new Buf();
    const sw = d >= 6 ? [0, 1, 0, -1][f % 4] : 0;
    const X = (x, y) => GX + x * s + (y * s < -e.H * s * 0.45 ? sw : 0), Y = y => GY + y * s;
    suelo(fondo, a, e, s);
    // sombra de la copa en el suelo (transparente: no cuenta para elegirlo con el mouse)
    if (d >= 6) for (let y = -10; y <= 10; y++) for (let x = -34; x <= 34; x++) { const q = (x / (26 * s + 4)) ** 2 + (y / (9 * s + 2)) ** 2, ex = (x + 4) / 36, ey = (y + 3) / 18; if (q < 1 && ex * ex + ey * ey < 0.92) fondo.set(GX + 4 + x, GY + 3 + y, [10, 24, 6], 70); }
    if (ex.raices && d >= 45) for (let i = 0; i < 5; i++) { const t = (i / 5) * Math.PI * 2 + 0.4; for (let k = 4; k < 30; k++) { const x = GX + Math.cos(t) * k, y = GY + Math.sin(t) * k * 0.5 + Math.sin(k * 0.5 + i) * 1.2; fondo.set(x, y, [120, 240, 230], 200); } luces.push([GX + Math.cos(t) * 18, GY + Math.sin(t) * 9, 10, [120, 240, 230]]); }
    // el cerco: la mitad de atrás antes del árbol, la de adelante después
    const cerco = (adelante, buf) => { for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2, x = Math.round(GX + Math.cos(t) * 40), y = Math.round(GY + Math.sin(t) * 20); if ((Math.sin(t) > 0) !== adelante) continue; buf.rect(x, y - 6, 2, 6, [110, 76, 44]); buf.set(x, y - 6, [150, 110, 70]); const t2 = t + (Math.PI * 2) / 28, x2 = GX + Math.cos(t2) * 40, y2 = GY + Math.sin(t2) * 20; for (let k = 0; k <= 6; k++) buf.set(x + (x2 - x) * k / 6, y - 4 + (y2 - y) * k / 6, [134, 96, 58]); } };
    if (ex.cerco && d >= 11) cerco(false, fondo);
    if (d < 6) { // semilla, brote y plantón: dibujo propio
      fondo.rect(GX - 5, GY - 2, 11, 3, [96, 66, 40]); fondo.rect(GX - 3, GY - 3, 7, 1, [118, 84, 52]);
      if (d === 0) { fondo.rect(GX + 6, GY - 10, 1, 9, [140, 100, 60]); fondo.rect(GX + 4, GY - 12, 5, 3, [220, 200, 150]); fondo.set(GX, GY - 4, [80, 140, 60]); }
      else {
        const alto = d <= 2 ? 3 + d * 2 : 8 + (d - 2) * 4, vh = [[44, 110, 40], [80, 156, 60], [130, 200, 90]];
        if (d >= 3) { arbol.rect(GX + 5, GY - alto - 2, 1, alto + 2, [150, 110, 66]); arbol.set(GX + 4, GY - alto + 2, [210, 190, 150]); } // tutor con su amarra
        for (let k = 0; k < alto; k++) arbol.set(GX + (k > alto * 0.6 ? Math.round(Math.sin(k) * 0.6) : 0), GY - 3 - k, [76, 130, 50]);
        const pares = d <= 2 ? 1 : d - 1;
        for (let p = 0; p < pares; p++) { const y = GY - 3 - alto + p * 3 + 1, l = 2 + (p === 0 ? 1 : 0) + (d >= 4 ? 1 : 0); for (let i = 1; i <= l; i++) { arbol.set(GX - i, y + (i >> 1), vh[i === 1 ? 2 : 1]); arbol.set(GX + i, y + (i >> 1) - (p % 2), vh[i === l ? 0 : 1]); } }
      }
      arbol.contorno([30, 26, 16]);
    } else {
      const pal = H0.pal || A.HOJAS.verde.pal, vieja = d >= 25, PC = vieja ? CORTEZA_VIEJA : CORTEZA, ws = (0.45 + 0.55 * s) * (vieja ? 1.3 : 1);
      // el tinte de cada estilo de copa
      const tinte = (x, y, dx, dy, rr, k, c) => {
        if (H0.nieve && dy < -rr * 0.25 && U.hash(x, y, 77) > 0.18) return k >= 2 ? [246, 250, 255] : [206, 220, 236];
        if (H0.aurora) return mezcla(c, k >= 2 ? [210, 170, 255] : [60, 200, 180], Math.max(0, Math.min(1, (GY - 40 - y) / 70)) * 0.55);
        // florido: florcitas de 2×2 en el lado con luz
        if (d >= 20 && k >= 1 && U.hash(x >> 1, y >> 1, 91) > (hid === 'cerezo' ? 0.86 : 0.93)) return hid === 'otono' ? [250, 210, 120] : U.hash(x >> 1, y >> 1, 92) > 0.5 ? [255, 240, 246] : [248, 178, 206];
        return c;
      };
      const copas = e.copas.map(c => ({ x: X(c.x, c.y), y: Y(c.y), r: Math.max(3, c.r * s), z: c.z }));
      for (const c of copas) if (c.z < 0) copa(arbol, c.x, c.y, c.r, pal.map(q => esc(q, 0.82)), a.sem + 1, tinte);
      // raíces del árbol viejo
      if (vieja) for (const sx of [-1, 1, -0.4, 0.5]) palo(arbol, GX + sx * 3, GY - 2, GX + sx * 11, GY + 2 + Math.abs(sx) * 2, 3, 1.2, PC, a.sem);
      // tronco (en tramos, con su curva) y ramas
      const nT = 8;
      for (let i = 0; i < nT; i++) {
        const t0 = i / nT, t1 = (i + 1) / nT;
        palo(arbol, X(e.tx(t0), -e.H * t0), Y(-e.H * t0) + (i === 0 ? 2 : 0), X(e.tx(t1), -e.H * t1), Y(-e.H * t1), 9.5 * ws * (1 - t0 * 0.55) + (i === 0 ? 2 : 0), 9.5 * ws * (1 - t1 * 0.55), PC, a.sem);
      }
      for (const q of e.ramas) palo(arbol, X(q.x0, q.y0), Y(q.y0), X(q.x1, q.y1), Y(q.y1), Math.max(1.2, q.w0 * ws * 1.6), Math.max(1, q.w1 * ws), PC, a.sem + 2);
      if (vieja) for (let i = 0; i < 3; i++) { const t = 0.2 + i * 0.18, q = [X(e.tx(t), -e.H * t), Y(-e.H * t)]; arbol.rect(q[0] - 1, q[1], 3, 2, PC[0]); arbol.set(q[0], q[1], [30, 20, 14]); } // nudos
      // casita del árbol (detrás de las copas de adelante)
      if (ex.casita && d >= 21) {
        const t = 0.5, cx = X(e.tx(t), -e.H * t), cy = Y(-e.H * t);
        arbol.rect(cx - 12, cy, 24, 2, [130, 92, 54]); arbol.rect(cx - 12, cy + 2, 24, 1, [84, 58, 34]);
        arbol.rect(cx - 7, cy - 9, 14, 9, [156, 112, 66]); for (let k = 0; k < 9; k += 3) arbol.rect(cx - 7, cy - 9 + k, 14, 1, [120, 84, 48]);
        arbol.rect(cx - 2, cy - 6, 4, 6, [52, 34, 22]); arbol.rect(cx + 3, cy - 7, 3, 3, [250, 210, 120]);
        for (let k = 0; k < 7; k++) arbol.rect(cx - 9 + k, cy - 10 - k, 18 - 2 * k, 1, k % 2 ? [176, 70, 50] : [150, 56, 40]);
        for (let y = cy + 3; y < GY - 4; y += 3) arbol.rect(cx + 6, y, 4, 1, [150, 110, 66]);
        arbol.rect(cx + 6, cy + 3, 1, GY - 4 - cy - 3, [110, 76, 44]); arbol.rect(cx + 9, cy + 3, 1, GY - 4 - cy - 3, [110, 76, 44]);
        luces.push([cx + 4, cy - 6, 10, [255, 210, 120]]);
      }
      for (const c of copas) if (c.z >= 0) copa(arbol, c.x, c.y, c.r, pal, a.sem + 1, tinte);
      // musgo que cuelga del árbol viejo
      if (vieja) for (let i = 0; i < 9; i++) { const c = copas[1 + (i * 3) % (copas.length - 1)], x = Math.round(c.x + (U.hash(i, 3, a.sem) - 0.5) * c.r), y0 = Math.round(c.y + c.r * 0.7), l = 3 + Math.floor(U.hash(i, 4, a.sem) * 6); for (let k = 0; k < l; k++) arbol.set(x + (k > 3 ? sw : 0), y0 + k, k % 2 ? [96, 128, 60] : [120, 150, 76]); }
      // nido
      if (ex.nido && d >= 16) { const nx = X(e.nido.x, e.nido.y), ny = Y(e.nido.y); arbol.rect(nx - 4, ny - 2, 9, 3, [120, 86, 50]); arbol.rect(nx - 3, ny - 3, 7, 1, [150, 110, 66]); arbol.rect(nx - 2, ny - 5, 2, 2, [80, 130, 210]); arbol.set(nx - 1 + (f % 2), ny - 6, [80, 130, 210]); arbol.set(nx, ny - 5, [250, 200, 60]); }
      arbol.contorno([24, 28, 18]);
      // columpio (encima del contorno, cuerdas finas)
      if (ex.columpio && d >= 13) {
        const cx = X(e.columpio.x, e.columpio.y), cy = Y(e.columpio.y), mv = [0, 1, 0, -1][f % 4], sy = GY - 6;
        for (let k = 0; k <= sy - cy; k++) { const x = cx + mv * (k / (sy - cy)); encima.set(x - 3, cy + k, [200, 180, 130]); encima.set(x + 3, cy + k, [200, 180, 130]); }
        encima.rect(cx - 5 + mv, sy, 11, 2, [140, 96, 54]); encima.rect(cx - 5 + mv, sy + 2, 11, 1, [70, 46, 26]);
      }
      // los adornos, en sus huecos
      const viv = A.adornosVivos(a);
      viv.forEach((q, i) => { if (!q || !A.ADORNOS[q[0]]) return; const p = e.anclas[i]; if (!p) return; adorno(encima, q[0], q[1], X(p.x, p.y), Y(p.y), f + i, luces); });
      // brillo dorado: venerable y legendario, o la copa dorada
      if (d >= 45 || H0.brillo) for (let i = 0; i < 10; i++) { const h = U.hash(i, f, a.sem), c = copas[Math.floor(h * copas.length)], x = c.x + (U.hash(i, f + 9, a.sem) - 0.5) * c.r * 2.2, y = c.y + (U.hash(i, f + 5, a.sem) - 0.5) * c.r * 2; encima.set(x, y, [255, 246, 190]); encima.set(x - 1, y, [255, 220, 120], 160); encima.set(x + 1, y, [255, 220, 120], 160); }
      if (ex.halo && d >= 60) { const top = Math.min(...copas.map(c => c.y - c.r)) - 6; for (let k = 0; k < 64; k++) { const t = (k / 64) * Math.PI * 2; encima.set(GX + Math.cos(t) * 16, top + Math.sin(t) * 4, [255, 236, 150], Math.sin(t) > 0 ? 255 : 150); } luces.push([GX, top, 22, [255, 230, 150]]); }
      if (d >= 60) luces.push([GX, Y(-e.H * 0.8), 46, [255, 236, 190]]);
    }
    // la regadera, junto al pie del árbol
    if (ex.regadera && d >= 5) { const rx = GX + 14, ry = GY + 8; encima.rect(rx, ry - 5, 6, 5, [84, 124, 164]); encima.rect(rx, ry - 5, 6, 1, [130, 170, 206]); encima.rect(rx + 1, ry - 7, 4, 1, [60, 90, 120]); encima.set(rx, ry - 6, [60, 90, 120]); encima.set(rx + 5, ry - 6, [60, 90, 120]); for (let k = 0; k < 4; k++) encima.set(rx - 1 - k, ry - 3 - k, [84, 124, 164]); encima.rect(rx - 6, ry - 8, 2, 2, [130, 170, 206]); encima.rect(rx, ry, 6, 1, [40, 56, 72]); }
    // banca y faroles de piso (delante)
    if (ex.banca && d >= 7) { const bx = GX - 26, by = GY + 6; encima.rect(bx, by - 4, 14, 2, [150, 106, 62]); encima.rect(bx, by - 2, 14, 1, [96, 66, 38]); encima.rect(bx + 1, by - 1, 1, 3, [70, 48, 28]); encima.rect(bx + 12, by - 1, 1, 3, [70, 48, 28]); encima.rect(bx, by - 8, 14, 2, [138, 96, 56]); encima.rect(bx + 1, by - 6, 1, 2, [70, 48, 28]); encima.rect(bx + 12, by - 6, 1, 2, [70, 48, 28]); }
    if (ex.faroles && d >= 19) for (const sx of [-1, 1]) { const x = GX + sx * 32, y = GY + 10 - (sx > 0 ? 4 : 0); encima.rect(x, y - 14, 1, 14, [40, 34, 30]); encima.rect(x - 2, y - 18, 5, 1, [40, 34, 30]); encima.rect(x - 2, y - 17, 5, 3, [40, 34, 30]); encima.rect(x - 1, y - 17, 3, 2, [255, 200, 90]); luces.push([x, y - 16, 16, [255, 200, 110]]); }
    if (ex.cerco && d >= 11) cerco(true, encima);
    fondo.sobre(arbol); fondo.sobre(encima);
    colReino = null;
    return { buf: fondo, luces, s, e };
  };

  // Cuadro f del árbol para el mapa y la ventana, con caché (las claves cambian solo al regar o adornar)
  // dónde queda el hueco i en el lienzo del árbol (para la ventana: elegir un hueco tocándolo)
  A.posHueco = function (a, i) {
    const e = esqueleto(a.sem), s = A.escalaDe(Math.min(A.MAX, a.d)), p = e.anclas[i];
    return p ? [GX + p.x * s, GY + p.y * s] : null;
  };
  // un adorno solo, recortado, para la paleta de la ventana (canvas de 16×14 px)
  const ICO = new Map();
  A.icono = function (tipo, col) {
    const k = tipo + '|' + col + '|' + (col === 'reino' && PK.Sprites && PK.Sprites.colorBanderas ? String(PK.Sprites.colorBanderas('p')) : '');
    if (ICO.has(k)) return ICO.get(k);
    const b = new Buf();
    adorno(b, tipo, col, 8, 3, 0, []);
    const c = document.createElement('canvas'), W = 16, H = 14;
    c.width = W; c.height = H;
    const ctx = c.getContext('2d'), im = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let q = 0; q < 4; q++) im.data[(y * W + x) * 4 + q] = b.d[(y * CW + x) * 4 + q];
    ctx.putImageData(im, 0, 0);
    const url = c.toDataURL();
    ICO.set(k, url);
    return url;
  };
  const CACHE = new Map();
  A.clave = (a, f, est) => [Math.min(A.MAX, a.d), A.hojasDe(a, est), a.suelo, Object.keys(a.extras || {}).sort().join('.'), JSON.stringify(A.adornosVivos(a)), a.sem, f, a.col ? String(a.col) : PK.Sprites && PK.Sprites.colorBanderas ? String(PK.Sprites.colorBanderas('p')) : ''].join('|');
  A.cuadro = function (a, f, est) {
    const k = A.clave(a, f, est);
    if (CACHE.has(k)) { const v = CACHE.get(k); CACHE.delete(k); CACHE.set(k, v); return v; }
    const r = A.dibujar({ a, f, est }), c = document.createElement('canvas');
    c.width = CW; c.height = CH;
    const ctx = c.getContext('2d'), im = ctx.createImageData(CW, CH);
    im.data.set(r.buf.d);
    ctx.putImageData(im, 0, 0);
    const mask = new Uint8Array(CW * CH);
    let techo = -1;
    for (let i = 0; i < mask.length; i++) { const v = r.buf.d[i * 4 + 3]; mask[i] = v > 140 ? 1 : 0; if (techo < 0 && v > 40) techo = Math.floor(i / CW); }
    const spr = { c, ox: OX, oy: TOP, mask, smoke: [], tier: 0, pad: 0, luces: r.luces, arbol: true, _techo: Math.max(0, techo) };
    CACHE.set(k, spr);
    while (CACHE.size > 48) CACHE.delete(CACHE.keys().next().value);
    return spr;
  };
  const estAhora = () => (PK.Vida && PK.Vida.estacion ? PK.Vida.estacion() : 1);
  // el sprite del mapa (render.js): 4 cuadros de balanceo, uno cada 0,45 s
  A.sprite = function (b) {
    const a = b && b.owner !== 'p' ? b.arb : A.st();
    if (!a) return null;
    return A.cuadro(a, Math.floor(performance.now() / 450) % 4, estAhora());
  };
  // al regar, el árbol da un saltito y crece (render.js escala el dibujo desde su base)
  A.escala = function () {
    const a = A.st();
    if (!a || !a.vivo) return 1;
    const t = (Date.now() - a.vivo) / 1000;
    if (t > 1.4) return 1;
    return 1 + 0.1 * Math.sin(t * 9) * Math.exp(-t * 2.6);
  };
  // de noche: faroles, cristales, frascos, la casita y las luciérnagas (render.js, pasada de luces)
  A.luces = function (ctx, vis, gl, noche, t) {
    lucesDe(A.edificio(), ctx, vis, gl, noche, t);
    for (const b of G().buildings) if (b.type === 'arbol' && b.arb && b.owner !== 'p' && PK.World.fog[PK.World.idx(Math.floor(b.cx), Math.floor(b.cy))]) lucesDe(b, ctx, vis, gl, noche, t); // pk-101: los de los vecinos
  };
  function lucesDe(b, ctx, vis, gl, noche, t) {
    if (!b || !b.done) return;
    const spr = A.sprite(b);
    if (!spr) return;
    const R = PK.Render, [px, py] = R.iso(b.x, b.y), x0 = px - spr.ox, y0 = py - spr.oy;
    if (!vis(x0, y0, CW, CH)) return;
    for (const [x, y, r, c] of spr.luces) {
      ctx.globalAlpha = noche * (0.65 + 0.35 * Math.sin(t * 3 + x));
      ctx.drawImage(gl, x0 + x - r, y0 + y - r, r * 2, r * 2);
    }
    const a = b.owner !== 'p' ? b.arb : A.st();
    if (a && a.extras && a.extras.luciernagas && a.d >= 25) {
      ctx.globalAlpha = noche;
      for (let i = 0; i < 14; i++) {
        const fx = x0 + GX + Math.sin(t * 0.6 + i * 1.7) * 40, fy = y0 + GY - 30 + Math.sin(t * 0.9 + i * 2.3) * 26 - (i % 3) * 8, on = Math.sin(t * 2.5 + i * 1.3) > 0.1;
        if (!on) continue;
        ctx.fillStyle = '#e8ff90'; ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1);
        ctx.globalAlpha = noche * 0.5; ctx.drawImage(gl, fx - 4, fy - 4, 8, 8); ctx.globalAlpha = noche;
      }
    }
    ctx.globalAlpha = 1;
  }
  // ---------- El árbol que ven los vecinos (pk-101) ----------
  // Lo que viaja (js/vecinos.js): solo lo que hace falta para dibujarlo. Llega de otro jugador, así que `ajeno` deja
  // solo lo que existe en las tablas (con `propio`: un nombre como 'constructor' no puede pasar por una clave).
  A.foto = function () {
    const a = A.st(), b = A.edificio();
    if (!a || !b) return null;
    return { x: b.x, y: b.y, l: b.done ? 1 : 0, d: Math.min(A.MAX, a.d), s: a.sem, n: a.nombre || '', h: a.hojas, u: a.suelo, e: Object.keys(a.extras || {}), a: A.adornosVivos(a).map(q => (q ? [q[0], q[1]] : 0)) };
  };
  const propio = (t, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k);
  A.ajeno = function (o, col) {
    const d = U.clamp(Math.floor(+o.d || 0), 0, A.MAX), extras = {};
    for (const k of Array.isArray(o.e) ? o.e : []) if (propio(A.EXTRAS, k)) extras[k] = 1;
    return {
      d, sem: Math.floor(+o.s || 0) | 0, nombre: String(o.n || '').slice(0, 28), hojas: propio(A.HOJAS, o.h) ? o.h : 'verde', suelo: propio(A.SUELOS, o.u) ? o.u : 'pasto', extras,
      adornos: (Array.isArray(o.a) ? o.a.slice(0, A.huecos(d)) : []).map(q => (Array.isArray(q) && propio(A.ADORNOS, q[0]) && propio(A.COLORES, q[1]) ? [q[0], q[1]] : null)), col: col || null,
    };
  };
  // gotas de agua y chispas verdes sobre el árbol del mapa al regar
  A.efectoRiego = function () {
    const b = A.edificio(), R = PK.Render;
    if (!b || !R || !R.particles) return;
    const [px, py] = R.iso(b.cx, b.cy), a = A.st(), alto = a.d < 6 ? 12 : 30 + A.escalaDe(a.d) * 70;
    for (let i = 0; i < 26; i++) R.particles.push({ x: px + (Math.random() - 0.5) * 30, y: py - alto - Math.random() * 20, vx: (Math.random() - 0.5) * 4, vy: 30 + Math.random() * 20, life: 0, max: 0.6 + Math.random() * 0.5, s: 1, rgb: [120, 180, 250] });
    for (let i = 0; i < 18; i++) R.particles.push({ x: px + (Math.random() - 0.5) * 40, y: py - Math.random() * alto, vx: (Math.random() - 0.5) * 10, vy: -12 - Math.random() * 14, life: 0, max: 1 + Math.random() * 0.8, s: 1, grav: 0, rgb: Math.random() < 0.5 ? [180, 250, 140] : [255, 236, 150] });
    if (PK.Sfx) { PK.Sfx.play('gota'); setTimeout(() => PK.Sfx.play('magia'), 350); } // lo pide el jugador desde la ventana: suena siempre
  };
})();
