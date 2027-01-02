/* El motor de PRO TAMAGO GAME: la física de los huevos, las fusiones, los puntos
   y el fin de la partida. Aquí no se dibuja ni suena nada: juego.js lo usa
   para jugar y el verificador antitrampas
   (colabtex/src/juegos/solo/verifica/tamago.js) para rehacer la partida.

   Qué hace, en corto: el tiempo avanza en pasos fijos de 1/60 s. En cada
   paso los huevos caen, chocan entre sí y con el nido, y dos iguales que se
   tocan se juntan en el siguiente más grande.

   Por qué así:
   - **Determinista.** Solo se usa + − × ÷ y raíz cuadrada (que todos los
     navegadores calculan idéntico); nada de Math.sin ni de Math.random. Con
     la misma semilla y las mismas jugadas sale la misma partida, que es lo
     que permite comprobar un récord rehaciéndolo.
   - **Física por posiciones** (se corrige dónde está cada huevo y la
     velocidad sale de cuánto se movió): es muy estable para montones de
     cosas apoyadas unas sobre otras, que es justo este juego.
   - **Un huevo son tres círculos** (grande abajo, chico arriba, uno al
     medio) dentro de la silueta que se dibuja: se inclina y rueda como un
     huevo, y el choque entre círculos es baratísimo. */
(function (root, fabrica) {
  const M = fabrica();                                    // arma el motor
  if (typeof module === 'object' && module.exports) module.exports = M; // en Node (pruebas y build)
  else root.TamagoMotor = M;                               // en el navegador
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ANCHO = 420;            // ancho del nido, en unidades del juego
  const ALTO = 600;             // alto total (arriba queda el aire desde donde se suelta)
  const LINEA = 104;            // la línea de peligro: si un huevo se queda más arriba, se pierde
  const SOLTAR_Y = 66;          // altura desde la que caen (del centro de peso)
  const HZ = 60;                // pasos por segundo
  const SUB = 3;                // sub-pasos por paso (más finos = choques más estables)
  const ITER = 4;               // veces que se corrigen los choques en cada sub-paso (con 2, los huevos no paraban de girar)
  const G = 1500;               // gravedad
  const MU = 0.28;              // rozamiento (cuánto se agarran entre sí)
  const VMAX = 900;             // tope de velocidad, para que nada salga disparado
  const ESPERA = 27;            // pasos entre un huevo y el siguiente (0,45 s)
  const CRECE = 0.625;          // cuánto se infla por paso un recién fusionado: de 0 a 10 en 16 pasos
  const GRACIA = 90;            // un huevo recién soltado no cuenta para el peligro
  const LIMITE = 180;           // pasos seguidos sobre la línea que acaban la partida (3 s)
  const DORMIR = 30;            // pasos (0,5 s) apoyado y sin avanzar para quedarse dormido
  const CERCA = 2.5;            // «sin avanzar»: no haberse alejado más que esto del punto de partida
  const IMPACTO = 180;          // velocidad desde la que un huevo despierta al que toca
  const CADENA = 40;            // pasos que un huevo recién fusionado puede seguir su cadena
  const CARGAS_MAX = 3;         // sacudidas guardadas como mucho
  const TIER_PREMIO = 6;        // crear este huevo (o uno mayor) por primera vez regala una sacudida

  /* Los once huevos, de menor a mayor. `r` es la mitad del alto. */
  const TIERS = [
    { nombre: 'Codorniz', r: 21, puntos: 2 },
    { nombre: 'Perdiz', r: 27, puntos: 4 },
    { nombre: 'Paloma', r: 34, puntos: 7 },
    { nombre: 'Gallina', r: 42, puntos: 11 },
    { nombre: 'Araucana', r: 54, puntos: 16 },
    { nombre: 'Pato', r: 66, puntos: 23 },
    { nombre: 'Emú', r: 80, puntos: 32 },
    { nombre: 'Avestruz', r: 95, puntos: 44 },
    { nombre: 'Dinosaurio', r: 110, puntos: 60 },
    { nombre: 'Dragón', r: 128, puntos: 80 },
    { nombre: 'Huevo de oro', r: 148, puntos: 120 }
  ];
  const BONO_ORO = 400;         // juntar dos huevos de oro: desaparecen y dan esto

  /* La forma, en fracciones de r: [altura del centro respecto al CENTRO DE PESO, radio].
     El peso va bajo, como en un muñeco «porfiado»: el huevo se para solo y cae donde
     uno apunta. Con el peso al medio se volcaba siempre y rodaba a un lado al azar. */
  const BAJA = 0.24;            // cuánto queda el peso por debajo de la mitad del dibujo (en fracciones de r)
  const FORMA = [[0.2 - BAJA, 0.8], [-0.4 - BAJA, 0.6], [-0.1 - BAJA, 0.7]];

  /* Azar reproducible (mulberry32): a igual semilla, igual serie. */
  function rng(a) {
    a >>>= 0;                                             // lo deja como entero de 32 bits sin signo
    return () => {
      a = (a + 0x6D2B79F5) | 0;                           // avanza el estado
      let t = Math.imul(a ^ (a >>> 15), 1 | a);           // revuelve los bits
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;     // los revuelve más
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;       // número entre 0 y 1
    };
  }
  // Mezcla dos enteros en uno (para tener un chorro de azar distinto por jugada).
  function mezcla(s, n) {
    let h = Math.imul((s ^ Math.imul(n | 0, 0x9E3779B1)) >>> 0, 0x85EBCA6B);
    h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
    return h >>> 0;
  }
  // Convierte un texto (la cuenta del jugador) en un número, para sumarlo a la semilla.
  function hashTexto(t) {
    let h = 0x811C9DC5;
    for (const ch of String(t)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }

  /* El huevo número k de la partida: solo salen los cinco más chicos, y más
     los pequeños. Los primeros dos son siempre codorniz, para empezar suave. */
  function tierNumero(base, k) {
    if (k < 2) return 0;
    const v = rng(mezcla(base, k))() * 100;               // un número de 0 a 100
    return v < 34 ? 0 : v < 62 ? 1 : v < 82 ? 2 : v < 93 ? 3 : 4;
  }

  /* Una partida nueva. `u` es la cuenta: va en la semilla, así una prueba
     copiada de otra persona no rehace los mismos huevos. */
  function nueva(semilla, u) {
    const E = {
      semilla: semilla >>> 0, u: String(u || ''),
      cuerpos: [],          // los huevos en el nido
      paso: 0,              // reloj del juego, en pasos
      k: 0,                 // cuántos huevos se han soltado
      id: 0,                // para numerar cuerpos
      listoEn: 0,           // paso desde el que se puede soltar otro
      puntos: 0, combo: 0, comboMax: 0, 
      fusiones: 0, max: 0,  // cuántas fusiones y el huevo más grande logrado
      cargas: 1, premiado: -1, sacudidas: 0,
      peligro: 0,           // 0 a LIMITE: cuánto lleva el huevo más apurado sobre la línea
      fin: false
    };
    E.base = mezcla(E.semilla, hashTexto(E.u));           // semilla final
    E.actual = tierNumero(E.base, 0);                     // el que se suelta ahora
    E.siguiente = tierNumero(E.base, 1);                  // el que viene después
    return E;
  }

  /* Los límites de dónde se puede soltar el huevo actual. */
  function rango(tier) {
    const m = Math.ceil(TIERS[tier].r * 0.8) + 1;         // medio ancho del huevo
    return [m, ANCHO - m];
  }

  /* Crea un cuerpo. El ángulo se guarda como (c, s) = (coseno, seno), así no
     hace falta ninguna función trigonométrica. */
  function crea(E, tier, x, y, vx, vy, c, s, crece) {
    const r = TIERS[tier].r;
    const o = {
      id: ++E.id, t: tier, r,
      x, y, vx, vy, c, s, w: 0,                           // posición, velocidad, giro
      px: x, py: y, pc: c, ps: s,                         // pose anterior (para sacar la velocidad)
      // Masa proporcional a r (no al área): si el grande pesa demasiado, aplasta al chico y se le mete dentro.
      im: 1 / r,                                          // inverso de la masa (grande = pesado)
      ii: 1 / (r * r * r * 20),                           // inverso de la inercia (cuesta girarlo)
      edad: 0, crece: crece ? 0 : 10,                     // `crece` < 10: recién fusionado, todavía inflándose
      sobre: 0, golpe: 0,
      cad: 0, nacio: 0,                                   // en qué eslabón de una cadena nació, y cuándo
      dormido: false, quieto: 0, aire: 9,           // `aire`: pasos desde su último apoyo
      tocoSuelo: false, qx: x, qy: y             // reposo: ver `despierta` y el final de `paso`
    };
    E.cuerpos.push(o);
    return o;
  }

  /* Suelta el huevo actual en x (entero). Devuelve false si todavía no se puede. */
  function suelta(E, x) {
    if (E.fin || E.paso < E.listoEn || !Number.isInteger(x)) return false;
    const [a, b] = rango(E.actual);
    if (x < a || x > b) return false;
    const inclinacion = (rng(mezcla(E.base, 100003 + E.k))() - 0.5) * 0.5; // un poco chueco, nunca igual
    const n = Math.sqrt(1 + inclinacion * inclinacion);   // para que (c, s) mida 1
    crea(E, E.actual, x, SOLTAR_Y, 0, 60, 1 / n, inclinacion / n, false);
    E.k++;
    E.actual = E.siguiente;
    E.siguiente = tierNumero(E.base, E.k + 1);
    E.listoEn = E.paso + ESPERA;
    return true;
  }

  // Un huevo dormido no se mueve ni tiembla (como si pesara infinito) hasta que algo lo despierta.
  function despierta(o) {
    if (o.dormido) { o.dormido = false; o.im = 1 / o.r; o.ii = 1 / (o.r * o.r * o.r * 20); }
    o.quieto = 0; o.qx = o.x; o.qy = o.y;
  }
  function duerme(o) { o.dormido = true; o.im = 0; o.ii = 0; o.vx = 0; o.vy = 0; o.w = 0; }

  /* La sacudida: le da un empujón al azar a todo el nido. */
  function sacude(E) {
    if (E.fin || E.cargas < 1 || !E.cuerpos.length) return false;
    const azar = rng(mezcla(E.base, 200003 + E.sacudidas));
    for (const o of E.cuerpos) {
      despierta(o);
      o.vy -= 170 + azar() * 130;                         // un saltito
      o.vx += (azar() - 0.5) * 640;                       // sobre todo hacia los lados, que es lo que junta
      o.w += (azar() - 0.5) * 9;                          // y gira
      o.sobre = 0;                                        // saltar no cuenta como peligro
      o.edad = 0;
    }
    E.cargas--; E.sacudidas++;
    return true;
  }

  // Factor de tamaño de un huevo recién fusionado: nace al 70 % y crece en 16 pasos.
  const escala = o => o.crece >= 10 ? 1 : 0.7 + 0.03 * o.crece;

  // Calcula los tres círculos de un huevo en coordenadas del nido.
  function circulos(o) {
    const r = o.r * escala(o), out = o.cir || (o.cir = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
    for (let i = 0; i < 3; i++) {
      const d = FORMA[i][0] * r;                          // distancia al centro, sobre el eje del huevo
      out[i][0] = o.x - o.s * d;                          // el eje "abajo" girado es (−s, c)
      out[i][1] = o.y + o.c * d;
      out[i][2] = FORMA[i][1] * r;
    }
    o.rad = r;
    return out;
  }

  /* Gira un cuerpo un ángulo chico `a` y vuelve a dejar (c, s) de largo 1. */
  function gira(o, a) {
    const k = 1 - a * a / 2;                              // coseno aproximado
    const c = o.c * k - o.s * a, s = o.s * k + o.c * a;
    const n = Math.sqrt(c * c + s * s);
    o.c = c / n; o.s = s / n;
  }

  /* Resuelve UN contacto entre A y B (B null = pared). La normal (nx, ny)
     apunta de B hacia A, `hondo` es cuánto se pisan y (qx, qy) dónde. */
  function contacto(A, B, nx, ny, hondo, qx, qy) {
    const ax = qx - A.x, ay = qy - A.y;                   // del centro de A al punto de choque
    const an = ax * ny - ay * nx;                         // cuánto ese empujón lo hace girar
    let wa = A.im + A.ii * an * an, wb = 0, bx = 0, by = 0, bn = 0;
    if (B) {
      bx = qx - B.x; by = qy - B.y;
      bn = bx * ny - by * nx;
      wb = B.im + B.ii * bn * bn;
    }
    // Tope de lo que se corrige de una vez. Entre huevos, si alguno acaba de nacer, la mitad:
    // el huevo nuevo se abre paso despacio y no lanza por el aire a sus vecinos.
    const tierno = B !== null && (A.crece < 10 || B.crece < 10);   // las paredes siempre corrigen entero
    const maximo = tierno ? 0.3 : 0.6;
    const d = hondo > maximo ? maximo : hondo;
    // Quién queda APOYADO en algo por este choque (el empujón lo sostiene desde abajo).
    if (ny < -0.3) A.apoyo = true;
    if (B && ny > 0.3) B.apoyo = true;
    const l = d / (wa + wb);                              // cuánto empujón hace falta
    // Cuánto resbaló el punto de choque durante este sub-paso (para el rozamiento).
    const tx = -ny, ty = nx;                              // dirección tangente
    let desliza = deriva(A, ax, ay, tx, ty);
    if (B) desliza -= deriva(B, bx, by, tx, ty);
    // Empuje normal: separa los dos.
    A.x += nx * l * A.im; A.y += ny * l * A.im; gira(A, A.ii * an * l);
    if (B) { B.x -= nx * l * B.im; B.y -= ny * l * B.im; gira(B, -B.ii * bn * l); }
    // Empuje de rozamiento: frena el resbalón, sin pasar de MU × el empuje normal.
    const at = ax * ty - ay * tx, bt = B ? bx * ty - by * tx : 0;
    const wt = A.im + A.ii * at * at + (B ? B.im + B.ii * bt * bt : 0);
    let lt = -desliza / wt;
    const tope = MU * l;
    if (lt > tope) lt = tope; else if (lt < -tope) lt = -tope;
    A.x += tx * lt * A.im; A.y += ty * lt * A.im; gira(A, A.ii * at * lt);
    if (B) { B.x -= tx * lt * B.im; B.y -= ty * lt * B.im; gira(B, -B.ii * bt * lt); }
  }

  // Cuánto se movió (en la dirección tangente) el punto (rx, ry) de un cuerpo desde el inicio del sub-paso.
  function deriva(o, rx, ry, tx, ty) {
    const lx = rx * o.c + ry * o.s, ly = -rx * o.s + ry * o.c;      // el punto, en coordenadas propias del huevo
    const antesX = o.px + lx * o.pc - ly * o.ps;                    // dónde estaba antes
    const antesY = o.py + lx * o.ps + ly * o.pc;
    return (o.x + rx - antesX) * tx + (o.y + ry - antesY) * ty;
  }

  /* Los choques de un huevo con el suelo y las dos paredes. */
  function paredes(o) {
    for (let i = 0; i < 3; i++) {
      // Se recalcula en cada círculo: si el anterior ya empujó el huevo, no empujar dos veces.
      const [cx, cy, cr] = circulos(o)[i];
      if (cx - cr < 0) contacto(o, null, 1, 0, cr - cx, 0, cy);            // pared izquierda
      else if (cx + cr > ANCHO) contacto(o, null, -1, 0, cx + cr - ANCHO, ANCHO, cy); // pared derecha
      if (cy + cr > ALTO) contacto(o, null, 0, -1, cy + cr - ALTO, cx, ALTO);         // suelo
    }
  }

  /* El choque entre dos huevos: se busca el par de círculos que más se pisa.
     Devuelve true si se tocan (aunque sea apenas). */
  function par(A, B) {
    const lim = (A.r + B.r) * 1.01;                       // si los centros están más lejos, ni mirar
    const dx = A.x - B.x, dy = A.y - B.y;
    if (dx * dx + dy * dy > lim * lim) return false;
    if (A.dormido && B.dormido) return false;             // dos dormidos no tienen nada que corregirse
    const ca = circulos(A), cb = circulos(B);
    let mejor = -1.2, nx = 0, ny = -1, qx = 0, qy = 0;    // -1.2: margen para contar "se tocan"
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const ex = ca[i][0] - cb[j][0], ey = ca[i][1] - cb[j][1];
      const suma = ca[i][2] + cb[j][2], d2 = ex * ex + ey * ey;
      if (d2 >= (suma + 1.2) * (suma + 1.2)) continue;    // este par no llega a tocarse
      const d = Math.sqrt(d2), hondo = suma - d;
      if (hondo > mejor) {
        mejor = hondo;
        if (d > 1e-6) { nx = ex / d; ny = ey / d; } else { nx = 0; ny = -1; }
        qx = cb[j][0] + nx * cb[j][2]; qy = cb[j][1] + ny * cb[j][2];
      }
    }
    if (mejor <= -1.2) return false;
    // Un golpe de verdad despierta al dormido; un roce no.
    if (A.dormido && B.vx * B.vx + B.vy * B.vy > IMPACTO * IMPACTO) despierta(A);
    else if (B.dormido && A.vx * A.vx + A.vy * A.vy > IMPACTO * IMPACTO) despierta(B);
    if (mejor > 0) contacto(A, B, nx, ny, mejor, qx, qy);
    return true;
  }

  /* Avanza el juego un paso (1/60 s). Devuelve lo que pasó, para que la
     pantalla lo anime y lo haga sonar. */
  function paso(E) {
    const ev = [];
    if (E.fin) return ev;
    E.paso++;
    const h = 1 / (HZ * SUB), C = E.cuerpos;
    const juntar = [];                                    // parejas iguales que se tocaron
    for (let sub = 0; sub < SUB; sub++) {
      // 1) Cada huevo avanza según su velocidad.
      for (const o of C) {
        if (o.dormido) { o.px = o.x; o.py = o.y; o.pc = o.c; o.ps = o.s; o.vyAntes = 0; continue; }
        o.vy += G * h;                                    // la gravedad
        o.px = o.x; o.py = o.y; o.pc = o.c; o.ps = o.s;   // recuerda de dónde salió
        o.x += o.vx * h; o.y += o.vy * h;
        gira(o, o.w * h);
        o.vyAntes = o.vy;                                 // para saber si golpeó fuerte
        o.apoyo = false;                                  // se vuelve a averiguar en cada sub-paso
        if (sub === 0) o.tocoSuelo = false;
      }
      // 2) Se corrigen los solapamientos, varias veces.
      for (let it = 0; it < ITER; it++) {
        for (const o of C) if (!o.dormido) paredes(o);
        for (let i = 0; i < C.length; i++) {
          const A = C[i];
          for (let j = i + 1; j < C.length; j++) {
            const B = C[j];
            if (par(A, B) && A.t === B.t && sub === SUB - 1 && it === ITER - 1) juntar.push(A, B);
          }
        }
      }
      // 3) La velocidad nueva es "cuánto me moví de verdad".
      for (const o of C) {
        if (o.dormido) continue;
        if (o.apoyo) o.tocoSuelo = true;
        // Fricción de reposo: un huevo apoyado que casi no se movió se queda justo donde estaba.
        // Sin esto el montón no paraba de temblar. Uno en el aire no tiene apoyo, así que cae igual.
        const mx = o.x - o.px, my = o.y - o.py, mg = o.pc * o.s - o.ps * o.c;
        if (o.apoyo && mx * mx + my * my < 0.12 * 0.12 && mg * mg < 0.000004) { o.x = o.px; o.y = o.py; o.c = o.pc; o.s = o.ps; }
        o.vx = (o.x - o.px) / h * 0.999;
        o.vy = (o.y - o.py) / h * 0.999;
        o.w = (o.pc * o.s - o.ps * o.c) / h * 0.99;       // giro entre la pose anterior y esta
        const v2 = o.vx * o.vx + o.vy * o.vy;
        if (v2 > VMAX * VMAX) { const k = VMAX / Math.sqrt(v2); o.vx *= k; o.vy *= k; }
        if (o.w > 14) o.w = 14; else if (o.w < -14) o.w = -14;
        const freno = o.vyAntes - o.vy;                   // cuánta caída se frenó de golpe
        if (freno > 190 && o.golpe === 0) { ev.push({ tipo: 'golpe', id: o.id, x: o.x, y: o.y, t: o.t, fuerza: freno }); o.golpe = 12; }
      }
    }
    // Fusiones: cada huevo se junta como mucho una vez por paso.
    const usados = new Set();
    for (let i = 0; i < juntar.length; i += 2) {
      const A = juntar[i], B = juntar[i + 1];
      if (usados.has(A) || usados.has(B)) continue;
      usados.add(A); usados.add(B);
      // El combo sigue a los huevos, no a un reloj: cuenta si uno de los dos acaba de salir de otra fusión.
      const viva = o => o.cad && E.paso - o.nacio <= CADENA ? o.cad : 0;
      E.combo = Math.max(viva(A), viva(B)) + 1;
      if (E.combo > E.comboMax) E.comboMax = E.combo;
      E.fusiones++;
      for (const o of C) despierta(o);                    // desaparecen dos apoyos: todos vuelven a caer si hace falta
      const t = A.t + 1, x = (A.x + B.x) / 2, y = (A.y + B.y) / 2;
      const base = t < TIERS.length ? TIERS[t].puntos : BONO_ORO;
      const gana = base + Math.floor(base * (E.combo - 1) / 2);     // cada eslabón del combo suma un 50 %
      E.puntos += gana;
      C.splice(C.indexOf(A), 1); C.splice(C.indexOf(B), 1);         // los dos viejos desaparecen
      if (t < TIERS.length) {
        const c = A.c + B.c, s = A.s + B.s, n = Math.sqrt(c * c + s * s); // el ángulo promedio
        crea(E, t, x, y, (A.vx + B.vx) / 2, (A.vy + B.vy) / 2 - 40, n > 0.01 ? c / n : 1, n > 0.01 ? s / n : 0, true);
        const nuevo = C[C.length - 1];                   // el recién creado hereda la cadena
        nuevo.cad = E.combo; nuevo.nacio = E.paso;
        if (t > E.max) E.max = t;
        if (t >= TIER_PREMIO && t > E.premiado) {          // premio: una sacudida más
          E.premiado = t;
          if (E.cargas < CARGAS_MAX) { E.cargas++; ev.push({ tipo: 'carga' }); }
        }
      }
      ev.push({ tipo: 'junta', x, y, t, puntos: gana, combo: E.combo, de: [[A.x, A.y, A.c, A.s], [B.x, B.y, B.c, B.s]] });
    }
    // Relojes de cada huevo y la línea de peligro.
    let peor = 0;
    for (const o of C) {
      o.edad++;
      if (o.crece < 10) o.crece += CRECE;              // sigue inflándose
      if (o.golpe > 0) o.golpe--;
      // ¿Apoyado y sin irse a ninguna parte (aunque tiemble)? A dormir.
      if (!o.dormido) {
        const ax = o.x - o.qx, ay = o.y - o.qy;
        o.aire = o.tocoSuelo ? 0 : o.aire + 1;
        if (o.aire < 4 && o.crece >= 10 && ax * ax + ay * ay < CERCA * CERCA) { if (++o.quieto >= DORMIR) duerme(o); }
        else { o.quieto = 0; o.qx = o.x; o.qy = o.y; }
      }
      const cir = circulos(o);
      const arriba = Math.min(cir[0][1] - cir[0][2], cir[1][1] - cir[1][2]);
      if (o.edad > GRACIA && arriba < LINEA) o.sobre++; else if (o.sobre > 0) o.sobre = 0;
      if (o.sobre > peor) peor = o.sobre;
    }
    E.peligro = peor;
    if (peor >= LIMITE) { E.fin = true; ev.push({ tipo: 'fin' }); }
    return ev;
  }

  /* ---------- La prueba de la partida ----------
     Cada jugada es [paso en que se hizo, x] (x = −1 es una sacudida). Viaja
     como "dPaso.x" en base 36, separadas por comas. */
  function codifica(jugadas) {
    let antes = 0;
    return jugadas.map(([p, x]) => {
      const d = p - antes; antes = p;                     // se guarda solo la diferencia
      return d.toString(36) + '.' + (x < 0 ? 's' : 'x' + x.toString(36));
    }).join(',');
  }
  function decodifica(txt) {
    if (typeof txt !== 'string') return null;
    if (txt === '') return [];
    const out = [];
    let p = 0;
    for (const parte of txt.split(',')) {
      const m = /^([0-9a-z]{1,6})\.(s|x([0-9a-z]{1,3}))$/.exec(parte);
      if (!m) return null;
      p += parseInt(m[1], 36);
      out.push([p, m[2] === 's' ? -1 : parseInt(m[3], 36)]);
    }
    return out;
  }

  /* Rehace una partida hasta el paso `n`. Es un generador: cada `trozo`
     pasos hace una pausa (`yield`) para que la página no se congele. */
  function* rehacer(semilla, u, jugadas, n, trozo) {
    const E = nueva(semilla, u);
    let i = 0;
    while (true) {
      while (i < jugadas.length && jugadas[i][0] === E.paso) {      // jugadas de este instante
        const x = jugadas[i][1];
        const ok = x < 0 ? sacude(E) : suelta(E, x);
        if (!ok) return { error: 'La jugada ' + (i + 1) + ' no se puede hacer en ese momento.' };
        i++;
      }
      if (E.paso >= n || E.fin) break;
      paso(E);
      if (trozo && E.paso % trozo === 0) yield E.paso;
    }
    if (i < jugadas.length) return { error: 'Hay jugadas después del final de la partida.' };
    return { E };
  }
  // La versión de una sola vez (pruebas y restaurar la partida guardada).
  function rehace(semilla, u, jugadas, n) {
    const g = rehacer(semilla, u, jugadas, n, 0);
    let r = g.next();
    while (!r.done) r = g.next();
    return r.value;
  }

  return {
    ANCHO, ALTO, LINEA, SOLTAR_Y, HZ, ESPERA, LIMITE, TIERS, FORMA, BAJA, BONO_ORO, CARGAS_MAX, 
    nueva, suelta, sacude, paso, rango, escala, circulos, codifica, decodifica, rehacer, rehace, rng, mezcla
  };
});
