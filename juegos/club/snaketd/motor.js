/* El motor puro de Snake Club 3D: la isla, la serpiente que salta, las frutas
   y las rarezas, sin DOM ni dibujo. Lo comparten la pantalla (juego.js) y el
   verificador antitrampas (colabtex/src/juegos/solo/verifica/snaketd.js), así
   que la partida que se rehace para comprobar un récord es la que se jugó.

   El mundo es una cuadrícula de N × N casillas con altura (0, 1 o 2). La
   serpiente ocupa casillas EN TRES DIMENSIONES: saltar deja el cuerpo
   arqueado, así que se puede pasar por encima del cuerpo y también por debajo
   del arco. Cada tic (PASO_MS, siempre igual: hay una sola velocidad) la
   cabeza avanza una casilla y sube, se mantiene o baja según su salto.

   Todo el azar sale de la semilla y de la cuenta, y el estado `E` es un
   objeto plano (el azar es un número, `E.az`): se puede copiar con
   structuredClone. Lo que la pantalla necesita saber de un tic queda en
   `E.ev`, que ella vacía. */
(function (root) {
  'use strict';
  const PRUEBA_V = 1, PRUEBA_VERSIONES = [1];
  const PASO_MS = 125, MAX_TICS = 400000;
  const MODOS = ['isla', 'locura'];
  const TAMANOS = ['chico', 'mediano', 'grande'];
  const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];           // 0 arriba, 1 izquierda, 2 abajo, 3 derecha
  const OPUESTA = [2, 3, 0, 1];
  const SALTO = 4;                                           // el código de la jugada «saltar»
  // Tipos de casilla.
  const PISO = 0, AGUA = 1, ARBOL = 2, TRAMPOLIN = 3, PORTAL = 4;

  /* Los saltos: lo que sube la cabeza en cada tic; al acabarse la lista cae
     de a uno. El normal pasa por encima de dos casillas y pisa la tercera. */
  const PERFIL = { normal: [1, 0, -1], luna: [1, 1, 0, 0, -1], trampolin: [1, 1, 1, 0, -1] };
  const SALTO_TICS = 3;                                      // un salto pedido en el aire espera hasta 3 tics
  const LARGO = 4, LARGO_MIN = 4;
  const CRECE = { chico: 2, mediano: 3, grande: 4 };
  const ESTILO_MAX = 5, ESTILO_PTS = 5;
  const PTS = { fruta: 10, altura: 5, voladora: 25, dorada: 50, caramelo: 5, estrella: 15, rival: 50, nivel: 0 };
  const DORADA_CADA = 5, DORADA_TICS = 80;
  const PODER_CADA = 3, PODER_TICS = 110, DOBLE_TICS = 90;
  const RAREZA_CADA = 4;
  /* Las rarezas del modo Locura y lo que dura cada una, en tics. */
  const RAREZAS = { luna: 120, fantasma: 96, festin: 96, terremoto: 14, meteoros: 104, rival: 176 };
  const LISTA_RAREZAS = Object.keys(RAREZAS);
  const PODERES = ['tijeras', 'doble', 'escudo'];
  const METEORO_AVISO = 14, METEORO_CADA = 6, RIVAL_LARGO = 7;

  /* ---------- Los mapas ----------
     Cada orden pinta un rectángulo [x, y, ancho, alto, qué] y también su copia
     girada media vuelta, así las dos mitades son iguales. `a` y `b` son
     plataformas de altura 1 y 2; `~` agua; `Y` árbol; `T` trampolín; `P` y
     `R` son dos parejas de portales (la copia girada es la otra boca). */
  const MAPAS = {
    chico: { n: 15, nombre: 'Jardín', inicio: [5, 7], pinta: [
      [4, 3, 3, 3, 'a'], [5, 4, 1, 1, 'b'], [2, 2, 1, 1, 'Y'], [12, 2, 1, 1, 'Y'],
      [11, 4, 2, 1, '~'], [10, 5, 3, 1, '~'], [10, 6, 2, 1, '~'], [8, 1, 1, 1, 'T']] },
    mediano: { n: 21, nombre: 'Templo', inicio: [6, 19], pinta: [
      [8, 8, 5, 5, 'a'], [9, 9, 3, 3, 'b'], [3, 4, 5, 2, '~'], [4, 6, 3, 1, '~'],
      [14, 3, 4, 3, 'a'], [15, 4, 1, 1, 'b'], [1, 1, 1, 1, 'Y'], [19, 1, 1, 1, 'Y'], [11, 3, 1, 1, 'Y'],
      [5, 10, 1, 1, 'T'], [2, 8, 1, 1, 'P'], [17, 9, 1, 3, 'a']] },
    grande: { n: 29, nombre: 'Polo', inicio: [7, 27], pinta: [
      [12, 12, 5, 5, 'a'], [13, 13, 3, 3, '~'], [0, 14, 10, 1, '~'], [2, 13, 7, 1, '~'],
      [5, 4, 6, 4, 'a'], [7, 5, 2, 2, 'b'], [19, 4, 3, 6, 'a'], [20, 6, 1, 2, 'b'], [14, 4, 1, 4, 'a'],
      [24, 3, 2, 3, '~'], [2, 10, 1, 1, 'P'], [14, 1, 1, 1, 'R'], [16, 9, 1, 1, 'T'], [25, 9, 1, 1, 'T'],
      [2, 2, 1, 1, 'Y'], [27, 1, 1, 1, 'Y'], [12, 9, 1, 1, 'Y'], [23, 12, 1, 1, 'Y'], [3, 6, 1, 1, 'Y'], [17, 2, 1, 1, 'Y']] }
  };
  function leeMapa(tam) {
    const M = MAPAS[tam], n = M.n, h = new Array(n * n).fill(0), t = new Array(n * n).fill(PISO), bocas = {};
    const pon = (x, y, c) => {
      const i = y * n + x;
      h[i] = c === 'a' ? 1 : c === 'b' ? 2 : 0;
      t[i] = c === '~' ? AGUA : c === 'Y' ? ARBOL : c === 'T' ? TRAMPOLIN : c === 'P' || c === 'R' ? PORTAL : PISO;
      if (t[i] === PORTAL) (bocas[c] = bocas[c] || []).push(i);
    };
    for (const [x0, y0, w, a, c] of M.pinta) for (let y = y0; y < y0 + a; y++) for (let x = x0; x < x0 + w; x++) { pon(x, y, c); pon(n - 1 - x, n - 1 - y, c); }
    const portales = {};
    for (const [p, q] of Object.values(bocas)) { portales[p] = q; portales[q] = p; }
    return { tam, n, nombre: M.nombre, h, t, portales, inicio: M.inicio };
  }

  /* ---------- El azar ---------- */
  function hashTexto(t) {
    let h = 0x811c9dc5;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function mezcla(a, b) {
    let h = Math.imul((a ^ 0x9e3779b9) >>> 0, 0x85ebca6b) ^ b;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function azar(E) {
    E.az = (E.az + 0x6D2B79F5) >>> 0;
    const a = E.az;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const entero = (E, n) => Math.floor(azar(E) * n);

  /* ---------- Una partida nueva ---------- */
  function nueva({ modo = 'isla', tam = 'mediano', semilla = 0, cuenta = '', v = PRUEBA_V } = {}) {
    const mapa = leeMapa(tam), [x, y] = mapa.inicio, u = String(cuenta || ''), s = semilla >>> 0;
    const E = {
      v, modo, tam, s, u, az: mezcla(s, hashTexto(u)), n: mapa.n, mapa, h: mapa.h.slice(),
      tick: 0, estado: 'jugando', causa: '', ev: [],
      // La cabeza es cuerpo[0]; cada pieza {x, y, z}.
      cuerpo: Array.from({ length: LARGO }, (_, i) => ({ x: x - i, y, z: 0 })),
      dir: 3, cola: [], salto: 0, vuelo: null, crece: 0,
      puntos: 0, frutas: 0, estilo: 0, trucos: 0, saltos: 0, encima: false, debajo: false,
      fruta: null, dorada: null, poder: null, extras: [],
      doble: 0, escudo: false, rareza: null, ultimaRareza: '', rarezas: 0,
      meteoros: [], marcas: [], rival: null, rivales: 0
    };
    ponFruta(E);
    return E;
  }

  const dentro = (E, x, y) => x >= 0 && y >= 0 && x < E.n && y < E.n;
  /* La altura a la que se pisa una casilla: −1 si no hay dónde (agua, vacío), 9 un árbol. */
  function suelo(E, x, y) {
    if (!dentro(E, x, y)) return -1;
    const i = y * E.n + x, t = E.mapa.t[i];
    return t === AGUA ? -1 : t === ARBOL ? 9 : E.h[i];
  }
  const igual = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y && a.z === b.z;
  const emite = (E, k, d) => { E.ev.push(Object.assign({ k }, d)); };

  /* Una casilla libre al azar para poner algo: sin nada encima ni cuerpo, lejos de la cabeza. */
  function libre(E, lejos) {
    const n = E.n, oc = new Set(), c = E.cuerpo[0];
    const pon = p => { if (p) oc.add(p.y * n + p.x); };
    E.cuerpo.forEach(pon); if (E.rival) E.rival.c.forEach(pon);
    pon(E.fruta); pon(E.dorada); pon(E.poder); E.extras.forEach(pon); E.marcas.forEach(pon);
    const op = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (E.mapa.t[i] !== PISO || oc.has(i) || Math.abs(x - c.x) + Math.abs(y - c.y) < lejos) continue;
      op.push(i);
    }
    if (!op.length) return lejos > 1 ? libre(E, 1) : null;
    const i = op[entero(E, op.length)];
    return { x: i % n, y: Math.floor(i / n), z: E.h[i] };
  }
  function ponFruta(E) {
    const p = libre(E, 4);
    if (!p) { E.fruta = null; return; }
    // Las dos primeras van en el suelo; después, una de cada tres flota y pide un salto.
    const vuela = E.frutas >= 2 && azar(E) < 0.34;
    p.vuela = vuela; p.alto = p.z; if (vuela) p.z += 1;
    E.fruta = p;
  }

  /* ---------- Las jugadas ----------
     0–3 girar (dos en cola como mucho, nunca media vuelta) y 4 saltar.
     Devuelve si la jugada cambió algo: solo esas van a la prueba. */
  function entrada(E, c) {
    if (E.estado !== 'jugando') return false;
    if (c === SALTO) { if (E.salto === SALTO_TICS) return false; E.salto = SALTO_TICS; return true; }
    if (!(c >= 0 && c <= 3) || E.cola.length >= 2) return false;
    const ult = E.cola.length ? E.cola[E.cola.length - 1] : E.dir;
    if (c === ult || c === OPUESTA[ult]) return false;
    E.cola.push(c);
    return true;
  }

  function muere(E, causa) { E.estado = 'fin'; E.causa = causa; emite(E, 'muere', { causa, p: E.cuerpo[0] }); }
  function suma(E, base) { const v = base * (E.doble > 0 ? 2 : 1); E.puntos += v; return v; }
  const activa = (E, id) => !!E.rareza && E.rareza.id === id;

  /* ---------- Un tic ---------- */
  function paso(E) {
    if (E.estado !== 'jugando') return;
    E.tick++;
    if (E.cola.length) E.dir = E.cola.shift();
    vence(E);
    avanza(E);
    if (E.salto > 0) E.salto--;
    if (E.estado !== 'jugando') return;
    if (E.modo === 'locura') pasoRareza(E);
  }

  function vence(E) {
    if (E.doble > 0) E.doble--;
    if (E.dorada && --E.dorada.t <= 0) { E.dorada = null; emite(E, 'vence'); }
    if (E.poder && --E.poder.t <= 0) { E.poder = null; emite(E, 'vence'); }
    if (E.extras.length) E.extras = E.extras.filter(x => --x.t > 0);
  }

  function avanza(E) {
    const c = E.cuerpo[0], [dx, dy] = DIRS[E.dir];
    let x = c.x + dx, y = c.y + dy, z = c.z, cae = false;
    const g = suelo(E, x, y);
    if (!E.vuelo) {
      const aqui = E.mapa.t[c.y * E.n + c.x];
      if (dentro(E, c.x, c.y) && aqui === TRAMPOLIN) { E.vuelo = { p: 'trampolin', i: 0 }; emite(E, 'trampolin', { p: c }); }
      else if (E.salto > 0) { E.vuelo = { p: activa(E, 'luna') ? 'luna' : 'normal', i: 0 }; E.salto = 0; E.saltos++; emite(E, 'salta', { p: c, luna: activa(E, 'luna') }); }
    }
    if (E.vuelo) {
      const lista = PERFIL[E.vuelo.p] || [], dz = E.vuelo.i < lista.length ? lista[E.vuelo.i] : -1;
      E.vuelo.i++;
      if (g > z + Math.max(0, dz)) { muere(E, g === 9 ? 'arbol' : 'muro'); return; }
      z = Math.max(z + dz, g);
      if (z === g) { E.vuelo = null; cae = true; }
    } else {
      if (g > z) { muere(E, g === 9 ? 'arbol' : 'muro'); return; }
      if (g < z) { z = Math.max(z - 1, g); if (z > g) E.vuelo = { p: 'caida', i: 0 }; else cae = true; }
    }
    if (cae && g < 0) {
      E.cuerpo.unshift({ x, y, z: -1 }); E.cuerpo.pop();
      muere(E, dentro(E, x, y) ? 'agua' : 'vacio'); return;
    }
    // Un portal pisado lleva a su pareja, salvo que el cuerpo la esté tapando.
    if (!E.vuelo && E.mapa.t[y * E.n + x] === PORTAL) {
      const q = E.mapa.portales[y * E.n + x], px = q % E.n, py = Math.floor(q / E.n);
      if (!E.cuerpo.some(s => s.x === px && s.y === py)) { emite(E, 'portal', { de: { x, y, z }, a: { x: px, y: py, z: E.h[q] } }); x = px; y = py; z = E.h[q]; }
    }
    const cab = { x, y, z };
    if (cae) emite(E, 'pisa', { p: cab });

    // Lo que se muerde. La última pieza se va en este mismo tic, salvo que crezca.
    const hasta = E.cuerpo.length - (E.crece > 0 ? 0 : 1);
    let encima = false, debajo = false;
    for (let i = 0; i < hasta; i++) {
      const s = E.cuerpo[i];
      if (s.x !== x || s.y !== y) continue;
      if (s.z === z) {
        if (activa(E, 'fantasma')) continue;
        if (E.escudo) { E.escudo = false; emite(E, 'escudo', { p: cab }); corta(E, i); break; }
        muere(E, 'mordida'); return;
      }
      if (s.z < z) encima = true; else debajo = true;
    }
    if (E.rival) for (const s of E.rival.c) {
      if (s.x !== x || s.y !== y) continue;
      if (s.z === z) {
        if (E.escudo) { E.escudo = false; emite(E, 'escudo', { p: cab }); revienta(E, false); break; }
        muere(E, 'rival'); return;
      }
      if (s.z < z) encima = true;
    }
    if (encima && !E.encima) truco(E, 'encima', cab);
    if (debajo && !E.debajo) truco(E, 'debajo', cab);
    E.encima = encima; E.debajo = debajo;

    E.cuerpo.unshift(cab);
    if (E.crece > 0) E.crece--; else E.cuerpo.pop();
    come(E, cab);
  }
  /* Una acrobacia no da puntos sola: sube el estilo, que se cobra al comer. Así no se puede sumar dando vueltas. */
  function truco(E, k, p) { E.trucos++; if (E.estilo < ESTILO_MAX) E.estilo++; emite(E, 'truco', { t: k, p, n: E.estilo }); }
  function corta(E, i) {
    const n = Math.max(1, i);
    if (n >= E.cuerpo.length) return;
    emite(E, 'corte', { trozo: E.cuerpo.slice(n) });
    E.cuerpo.length = n;
    E.crece = Math.max(E.crece, LARGO_MIN - n);
  }

  function come(E, c) {
    if (igual(c, E.fruta)) {
      const f = E.fruta, v = suma(E, (f.vuela ? PTS.voladora : PTS.fruta) + PTS.altura * f.alto + ESTILO_PTS * E.estilo);
      emite(E, 'come', { p: c, v, vuela: f.vuela, estilo: E.estilo });
      E.frutas++; E.estilo = 0; E.crece += CRECE[E.tam];
      E.fruta = null; ponFruta(E);
      if (!E.fruta) { E.estado = 'fin'; E.causa = 'lleno'; emite(E, 'lleno'); return; }
      if (E.frutas % DORADA_CADA === 0 && !E.dorada) { const p = libre(E, 4); if (p) { p.t = DORADA_TICS; E.dorada = p; emite(E, 'dorada', { p }); } }
      if (E.modo === 'locura') {
        if (E.frutas % PODER_CADA === 0 && !E.poder) { const p = libre(E, 4); if (p) { p.t = PODER_TICS; p.tipo = PODERES[entero(E, PODERES.length)]; E.poder = p; } }
        if (E.frutas % RAREZA_CADA === 0 && !E.rareza) empiezaRareza(E);
      }
    }
    if (igual(c, E.dorada)) { const v = suma(E, PTS.dorada); E.dorada = null; E.crece++; emite(E, 'oro', { p: c, v }); }
    if (igual(c, E.poder)) {
      const t = E.poder.tipo; E.poder = null;
      if (t === 'doble') E.doble = DOBLE_TICS;
      else if (t === 'escudo') E.escudo = true;
      else corta(E, Math.max(LARGO_MIN, Math.ceil(E.cuerpo.length / 2)));
      emite(E, 'poder', { p: c, t });
    }
    for (let i = E.extras.length - 1; i >= 0; i--) if (igual(c, E.extras[i])) {
      const x = E.extras[i], v = suma(E, PTS[x.tipo]); E.extras.splice(i, 1); emite(E, 'extra', { p: c, v, t: x.tipo });
    }
  }

  /* ---------- Las rarezas (modo Locura) ---------- */
  function empiezaRareza(E, cual) {
    const op = LISTA_RAREZAS.filter(r => r !== E.ultimaRareza), id = cual || op[entero(E, op.length)];
    E.rareza = { id, t: RAREZAS[id], total: RAREZAS[id] }; E.ultimaRareza = id; E.rarezas++;
    emite(E, 'rareza', { id });
    if (id === 'festin') {
      const cuantos = E.tam === 'chico' ? 8 : E.tam === 'mediano' ? 14 : 22;
      for (let i = 0; i < cuantos; i++) { const p = libre(E, 2); if (p) { p.t = RAREZAS.festin; p.tipo = 'caramelo'; E.extras.push(p); } }
    } else if (id === 'terremoto') marcaTerremoto(E);
    else if (id === 'rival') naceRival(E);
  }
  function terminaRareza(E) {
    const id = E.rareza.id;
    if (id === 'terremoto') tiembla(E);
    if (id === 'rival' && E.rival) { emite(E, 'rival-va', { c: E.rival.c }); E.rival = null; }
    E.rareza = null; emite(E, 'calma', { id });
  }
  function pasoRareza(E) {
    caenMeteoros(E);
    if (!E.rareza || E.estado !== 'jugando') return;
    const R = E.rareza;
    if (R.id === 'meteoros' && R.t % METEORO_CADA === 0 && R.t > METEORO_AVISO) {
      const c = E.cuerpo[0], r = 5;
      const x = c.x + entero(E, 2 * r + 1) - r, y = c.y + entero(E, 2 * r + 1) - r;
      if (dentro(E, x, y)) E.meteoros.push({ x, y, t: METEORO_AVISO });
    }
    if (R.id === 'rival' && E.rival && E.tick % 4 !== 0) mueveRival(E);
    if (--R.t <= 0) terminaRareza(E);
  }

  /* El terremoto marca bloques que van a subir o bajar; al terminar el aviso
     cambia los que no tengan nada encima. Parte siempre del mapa original. */
  function marcaTerremoto(E) {
    const n = E.n, nueva = new Map();
    for (let i = 0; i < E.h.length; i++) if (E.h[i] !== E.mapa.h[i]) nueva.set(i, E.mapa.h[i]);
    const grupos = E.tam === 'chico' ? 4 : E.tam === 'mediano' ? 8 : 14;
    for (let g = 0; g < grupos; g++) {
      const x0 = entero(E, n - 1), y0 = entero(E, n - 1), largo = 1 + entero(E, 3), ancho = 1 + entero(E, 2);
      for (let y = y0; y < Math.min(n, y0 + ancho); y++) for (let x = x0; x < Math.min(n, x0 + largo); x++) {
        const i = y * n + x;
        if (E.mapa.t[i] === PISO) nueva.set(i, E.mapa.h[i] ? 0 : 1);
      }
    }
    E.marcas = [...nueva].filter(([i, h]) => E.h[i] !== h).map(([i, h]) => ({ x: i % n, y: Math.floor(i / n), h }));
  }
  function tiembla(E) {
    const c = E.cuerpo[0], cambia = [], ocupa = new Set(), n = E.n;
    const pon = p => { if (p) ocupa.add(p.y * n + p.x); };
    E.cuerpo.forEach(pon); pon(E.fruta); pon(E.dorada); pon(E.poder); E.extras.forEach(pon);
    for (const m of E.marcas) {
      if (ocupa.has(m.y * n + m.x) || Math.abs(m.x - c.x) + Math.abs(m.y - c.y) <= 3) continue;
      E.h[m.y * n + m.x] = m.h; cambia.push({ x: m.x, y: m.y });
    }
    E.marcas = []; emite(E, 'tiembla', { cambia });
  }

  function caenMeteoros(E) {
    for (let i = E.meteoros.length - 1; i >= 0; i--) {
      const m = E.meteoros[i];
      if (--m.t > 0) continue;
      E.meteoros.splice(i, 1);
      emite(E, 'impacto', { p: m });
      const toca = s => Math.abs(s.x - m.x) + Math.abs(s.y - m.y) <= 1;
      const k = E.cuerpo.findIndex(toca);
      if (k === 0) {
        if (E.escudo) { E.escudo = false; emite(E, 'escudo', { p: E.cuerpo[0] }); }
        else { muere(E, 'meteoro'); return; }
      } else if (k > 0) corta(E, k);
      if (E.rival && E.rival.c.some(toca)) revienta(E, false);
      const g = suelo(E, m.x, m.y);
      if (g >= 0 && g < 9 && E.mapa.t[m.y * E.n + m.x] === PISO && !E.cuerpo.some(s => s.x === m.x && s.y === m.y))
        E.extras.push({ x: m.x, y: m.y, z: g, t: 64, tipo: 'estrella' });
    }
  }

  /* La serpiente rival: anda por el piso hacia la fruta, no salta y no sabe
     salir de un encierro. Encerrarla la revienta y paga. */
  function naceRival(E) {
    const n = E.n, c = E.cuerpo[0];
    const ocupado = (x, y) => suelo(E, x, y) !== 0 || E.mapa.t[y * n + x] !== PISO || E.cuerpo.some(s => s.x === x && s.y === y);
    const op = [];
    for (let y = 0; y < n; y++) for (let x = RIVAL_LARGO; x < n - 2; x++) {
      if (Math.abs(x - c.x) + Math.abs(y - c.y) < Math.floor(n / 2)) continue;
      let ok = true;
      for (let i = -2; i < RIVAL_LARGO && ok; i++) ok = !ocupado(x - i, y);
      if (ok) op.push([x, y]);
    }
    if (!op.length) { E.rival = null; E.rareza.t = 1; return; }
    const [x, y] = op[entero(E, op.length)];
    E.rival = { c: Array.from({ length: RIVAL_LARGO }, (_, i) => ({ x: x - i, y, z: 0 })), dir: 3, crece: 0 };
    emite(E, 'rival-ven', { p: E.rival.c[0] });
  }
  function mueveRival(E) {
    const R = E.rival, c = R.c[0], meta = E.fruta;
    let mejor = null, nota = Infinity;
    for (const d of [R.dir, (R.dir + 1) % 4, (R.dir + 3) % 4]) {
      const x = c.x + DIRS[d][0], y = c.y + DIRS[d][1], g = suelo(E, x, y);
      if (g < 0 || g > c.z) continue;
      const tapa = s => s.x === x && s.y === y && s.z === g;
      if (R.c.some(tapa) || E.cuerpo.some(tapa)) continue;
      const v = (meta ? Math.abs(x - meta.x) + Math.abs(y - meta.y) : 0) + azar(E) * 1.5 + (d === R.dir ? 0 : 0.4);
      if (v < nota) { nota = v; mejor = { d, x, y, z: g }; }
    }
    if (!mejor) { revienta(E, true); return; }
    R.dir = mejor.d; R.c.unshift({ x: mejor.x, y: mejor.y, z: mejor.z });
    if (R.crece > 0) R.crece--; else R.c.pop();
    if (igual(R.c[0], E.fruta)) { emite(E, 'rival-come', { p: R.c[0] }); R.crece += 2; E.fruta = null; ponFruta(E); if (!E.fruta) E.fruta = null; }
  }
  function revienta(E, paga) {
    const R = E.rival; if (!R) return;
    let v = 0;
    if (paga) { E.rivales++; v = suma(E, PTS.rival); }
    emite(E, 'rival-cae', { c: R.c, v });
    R.c.forEach((s, i) => { if (i % 2 === 0 && s.z === suelo(E, s.x, s.y) && E.mapa.t[s.y * E.n + s.x] === PISO && !E.cuerpo.some(q => q.x === s.x && q.y === s.y)) E.extras.push({ x: s.x, y: s.y, z: s.z, t: 72, tipo: 'estrella' }); });
    E.rival = null;
    if (E.rareza && E.rareza.id === 'rival') E.rareza.t = 1;
  }

  const tiempoMs = E => Math.max(1, E.tick * PASO_MS);

  /* ---------- La prueba ----------
     Cada jugada es [Δtics, código, origen] y entra justo antes del tic
     siguiente. En texto: origen, código y Δtics en base 36. */
  function rehace(conf, jugadas, n, mira) {
    const E = nueva(conf);
    let j = 0, sig = jugadas.length ? jugadas[0][0] : Infinity;
    for (;;) {
      while (j < jugadas.length && sig === E.tick) {
        if (mira) mira(E, jugadas[j]);
        if (!entrada(E, jugadas[j][1])) return { E, error: 'Una jugada de la prueba no se puede hacer.' };
        j++; if (j < jugadas.length) sig = E.tick + jugadas[j][0];
      }
      if (E.tick >= n || E.estado !== 'jugando') break;
      paso(E); if (mira) mira(E, null); E.ev.length = 0;
    }
    return j < jugadas.length ? { E, error: 'Hay jugadas después del final de la partida.' } : { E };
  }
  function codifica(jugadas) { return jugadas.map(([d, c, o]) => (o || 'x') + c + d.toString(36)).join(','); }
  function decodifica(f) {
    if (typeof f !== 'string' || f.length > 190000) return null;
    if (!f) return [];
    const out = [];
    for (const p of f.split(',')) {
      const m = /^([rtkmx])([0-4])([0-9a-z]{1,6})$/.exec(p);
      if (!m) return null;
      out.push([parseInt(m[3], 36), +m[2], m[1]]);
    }
    return out;
  }

  const api = { PRUEBA_V, PRUEBA_VERSIONES, PASO_MS, MAX_TICS, MODOS, TAMANOS, MAPAS, DIRS, OPUESTA, SALTO, PISO, AGUA, ARBOL, TRAMPOLIN, PORTAL,
    PERFIL, CRECE, PTS, ESTILO_MAX, ESTILO_PTS, RAREZAS, LISTA_RAREZAS, PODERES, METEORO_AVISO, DORADA_TICS, PODER_TICS, DOBLE_TICS,
    leeMapa, nueva, suelo, dentro, entrada, paso, activa, empiezaRareza, rehace, codifica, decodifica, tiempoMs };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SnakeTDMotor = api;
})(this);
