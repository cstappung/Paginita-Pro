/* ============================================================
   PRO GOLFITO — el motor (física, reglas y marcador)

   Qué hace: decide TODO lo que pasa en una partida. No toca la pantalla ni
   la red, así que corre igual en el navegador, en la sala y en Node (tests).

   La regla que manda: **el registro de jugadas es el estado**. En línea solo
   viaja el golpe (`dirección, fuerza, instante`) y cada pantalla lo simula
   por su cuenta. Para que todas vean la MISMA bola en el MISMO sitio la
   física es determinista:
     · paso fijo de 1/240 s;
     · solo + − × ÷ y raíz cuadrada (el estándar IEEE obliga a que den el
       mismo resultado en todos los navegadores); nada de Math.sin, cos ni
       pow, que cada navegador redondea a su manera. `sen` y `cos` de abajo
       son polinomios propios.
   Si cambias una constante de `K` o el orden de una cuenta de `paso`,
   cambias el resultado de las partidas que estén en curso.

   Ejes: x a la derecha, y hacia adelante, z hacia arriba.
   ============================================================ */
(function (raiz, fabrica) {
  const campos = typeof module === "object" && module.exports ? require("./campos.js") : raiz.MinigolfCampos; // los hoyos
  const M = fabrica(campos);
  if (typeof module === "object" && module.exports) module.exports = M;
  else raiz.MinigolfMotor = M;
})(typeof self !== "undefined" ? self : this, function (C) {
  "use strict";

  /* ---------- 1. constantes ---------- */
  const HZ = 240,
    DT = 1 / HZ; // pasos por segundo y cuánto dura cada uno
  const K = {
    R: 0.11, // radio de la bola
    RH: 0.2, // radio del hoyo
    G: 12, // gravedad (cada escenario puede traer la suya)
    VMAX: 9.6, // rapidez con la fuerza al máximo
    VMIN: 0.45, // rapidez con la fuerza al mínimo
    ROCE2: 0.22, // roce extra que crece con la rapidez
    REBOTE: 0.76, // cuánta rapidez devuelve una baranda
    BOTE: 0.42, // cuánta devuelve el suelo al caer
    MURO: 0.27, // alto de las barandas
    PASO: 0.14, // desnivel que la bola sube sin chocar
    BOCA: 0.2, // radio en que el hoyo atrapa la bola
    VHOYO: 4.6, // más rápido que esto, la bola se salta el hoyo
    TOPE: 8, // golpes máximos por hoyo, o el par más cinco si es más (`tope`)
    MAXPASOS: HZ * 13 // ningún golpe dura más de 13 s
  };
  /* Cuánto frena cada superficie (unidades por segundo, cada segundo). */
  const ROCE = { pasto: 1.45, arena: 8.5, hielo: 0.16, barro: 4.5, madera: 1.1, metal: 0.95 };

  /* La dificultad es la de los MAPAS: elige cuáles salen y nada más. La física, el hoyo y la línea de
     puntería son iguales para todos. Cada hoyo trae su nivel (`nv` en campos.js) y `mixta` recorre los tres. */
  const DIFICULTADES = {
    facil: { nombre: "Fácil", nv: 1 },
    normal: { nombre: "Normal", nv: 2 },
    experto: { nombre: "Experto", nv: 3 },
    mixta: { nombre: "En subida", nv: 0 }
  };
  /* Los poderes: se recogen pasando por encima, se guardan (hasta BOLSA) y cada uno se gasta en UN golpe.
     `ico` y los textos son para la pantalla; lo que hace cada uno está en `golpea`, `mueve`, `paso` y `pierde`. */
  const PODERES = {
    iman: { nombre: "Imán", ico: "🧲", que: "El hoyo atrae tu bola cuando pasa cerca" },
    fantasma: { nombre: "Fantasma", ico: "👻", que: "Atraviesas aspas, animales, láseres y otras bolas" },
    salto: { nombre: "Súper salto", ico: "🐸", que: "La bola sale volando por encima de muros y agua" },
    burbuja: { nombre: "Salvavidas", ico: "🛟", que: "Si caes, vuelves a la orilla y sin castigo" },
    tiempo: { nombre: "Congelar", ico: "⏱️", que: "Todo lo que se mueve se queda quieto" },
    cohete: { nombre: "Cohete", ico: "🚀", que: "Más rápido, y ni el barro ni la arena ni el viento te frenan" }
  };
  const BOLSA = 3;
  const esPoder = p => Object.prototype.hasOwnProperty.call(PODERES, p);
  /* Las trampas: también se recogen en la pista, pero se le lanzan a un rival cuando uno quiera (jugada `trampa`).
     Le caen en su PRÓXIMO turno, nunca en el golpe que ya está apuntando: así da igual en qué orden lleguen por la red.
     Las que tienen `pone` son obstáculos: se ponen en la pista y duran una vuelta (un golpe por bola).
     `que` lo lee quien la lanza y `te`, quien la sufre. «Sin mira», «Mareo» y «Niebla» solo cambian la pantalla. */
  const TRAMPAS = {
    gigante: { nombre: "Bola gigante", ico: "🎈", que: "Su bola crece: choca con todo y le cuesta entrar al hoyo", te: "Tu bola creció: solo entra al hoyo despacito" },
    chica: { nombre: "Bola pulga", ico: "🐜", que: "Su bola se achica: sale lenta y el viento se la lleva", te: "Tu bola se achicó: pega más fuerte" },
    ciego: { nombre: "Sin mira", ico: "🙈", que: "Pega sin ver la flecha ni la línea de puntos", te: "Este golpe es a ciegas: sin flecha ni puntos" },
    mareo: { nombre: "Mareo", ico: "😵", que: "La puntería se le mece de lado a lado", te: "Tu puntería se mece: suelta en el momento justo" },
    jabon: { nombre: "Jabón", ico: "🧼", que: "Su bola resbala y casi no frena", te: "Tu bola resbala: pega más suave" },
    niebla: { nombre: "Niebla", ico: "🌫️", que: "Solo ve lo que está al lado de su bola", te: "Solo ves lo que está al lado de tu bola" },
    muro: { nombre: "Muro", ico: "🧱", que: "Un bloque que hay que rodear", pone: true, r: 0.36 },
    tope: { nombre: "Rebotín", ico: "🔴", que: "Lanza lejos a la bola que lo toque", pone: true, r: 0.3 },
    barro: { nombre: "Charco pegajoso", ico: "🟤", que: "Frena en seco a la bola que pase", pone: true, r: 0.6 }
  };
  const esTrampa = p => Object.prototype.hasOwnProperty.call(TRAMPAS, p);
  const R_GIGANTE = 0.2, // radios de la bola con trampa
    R_CHICA = 0.065;
  const radioCon = d => (d === "gigante" ? R_GIGANTE : d === "chica" ? R_CHICA : K.R);
  const dificultadDe = o => (Object.prototype.hasOwnProperty.call(DIFICULTADES, o && o.dificultad) ? o.dificultad : "normal");

  /* ---------- 2. matemática determinista ---------- */
  const raiz2 = Math.sqrt; // sqrt sí es exacta en todos los navegadores
  /* Seno de `t` VUELTAS (1 = 360°): se pliega a ±1/4 de vuelta y se aplica la serie de Taylor. */
  function sen(t) {
    t = t - Math.floor(t); // quedarse con la fracción de vuelta: 0..1
    if (t > 0.75) t -= 1;
    else if (t > 0.25) t = 0.5 - t; // plegar al tramo donde la serie es muy precisa
    const x = t * 6.283185307179586,
      q = x * x; // pasar a radianes
    return x * (1 - (q / 6) * (1 - (q / 20) * (1 - (q / 42) * (1 - (q / 72) * (1 - (q / 110) * (1 - q / 156))))));
  }
  const cos = t => sen(t + 0.25); // el coseno es el seno adelantado un cuarto de vuelta
  const largo = (x, y) => raiz2(x * x + y * y);

  /* mulberry32: azar reproducible a partir de una semilla. */
  function rng(s) {
    s >>>= 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 3. geometría ---------- */
  /* ¿Está (x, y) dentro del polígono? Se cuentan los bordes que cruza un rayo hacia la derecha. */
  function dentro(P, x, y) {
    let d = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i],
        b = P[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) d = !d;
    }
    return d;
  }
  /* Polígono de un camino: la línea del centro, ensanchada `w/2` a cada lado con esquinas a inglete. */
  function camino(pts, w) {
    const n = pts.length,
      h = w / 2,
      izq = [],
      der = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)],
        b = pts[i],
        c = pts[Math.min(n - 1, i + 1)];
      let ux = b[0] - a[0],
        uy = b[1] - a[1],
        vx = c[0] - b[0],
        vy = c[1] - b[1];
      let lu = largo(ux, uy),
        lv = largo(vx, vy);
      if (!lu) {
        ux = vx;
        uy = vy;
        lu = lv;
      } // primer punto: solo hay tramo de salida
      if (!lv) {
        vx = ux;
        vy = uy;
        lv = lu;
      } // último punto: solo hay tramo de llegada
      ux /= lu;
      uy /= lu;
      vx /= lv;
      vy /= lv;
      const mx = -uy - vy,
        my = ux + vx,
        q = 1 + ux * vx + uy * vy; // suma de las dos normales
      izq.push([b[0] + (h * mx) / q, b[1] + (h * my) / q, b[2]]); // b[2]: radio propio para esa esquina
      der.push([b[0] - (h * mx) / q, b[1] - (h * my) / q, b[2]]);
    }
    return izq.concat(der.reverse());
  }
  /* Redondea las esquinas con una curva de Bézier (solo sumas y productos). */
  function redondea(P, r, fijas) {
    if (!r) return P;
    const out = [],
      n = P.length;
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n],
        b = P[i],
        c = P[(i + 1) % n];
      const la = largo(a[0] - b[0], a[1] - b[1]),
        lc = largo(c[0] - b[0], c[1] - b[1]);
      const rr = Math.min(b[2] != null ? b[2] : r, la * 0.48, lc * 0.48);
      if (rr < 0.02 || (fijas && fijas.has(i))) {
        out.push([b[0], b[1]]);
        continue;
      }
      const p = [b[0] + ((a[0] - b[0]) * rr) / la, b[1] + ((a[1] - b[1]) * rr) / la];
      const q = [b[0] + ((c[0] - b[0]) * rr) / lc, b[1] + ((c[1] - b[1]) * rr) / lc];
      const N = rr > 0.8 ? 9 : 5;
      for (let k = 0; k <= N; k++) {
        const t = k / N,
          s = 1 - t;
        out.push([s * s * p[0] + 2 * s * t * b[0] + t * t * q[0], s * s * p[1] + 2 * s * t * b[1] + t * t * q[1]]);
      }
    }
    return out;
  }
  const circulo = (x, y, r, n = 32) => Array.from({ length: n }, (_, i) => [x + r * cos(i / n), y + r * sen(i / n)]);
  const rect = (x0, y0, x1, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ];
  /* Rectángulo centrado en (x, y), de largo `l` hacia (dx, dy) y ancho `w`. */
  function caja(x, y, dx, dy, l, w) {
    const n = largo(dx, dy),
      ux = dx / n,
      uy = dy / n,
      a = l / 2,
      b = w / 2;
    return [
      [x + ux * a - uy * b, y + uy * a + ux * b],
      [x - ux * a - uy * b, y - uy * a + ux * b],
      [x - ux * a + uy * b, y - uy * a - ux * b],
      [x + ux * a + uy * b, y + uy * a - ux * b]
    ];
  }
  /* Una forma de los datos (`c`írculo, `r`ectángulo, `cam`ino, `caja` o `p`olígono) → polígono. */
  function forma(f) {
    if (f.c) return circulo(f.c[0], f.c[1], f.c[2], f.n || 32);
    if (f.r) return redondea(rect(f.r[0], f.r[1], f.r[2], f.r[3]), f.curva || 0);
    if (f.caja) return caja(...f.caja);
    if (f.cam) return camino(f.cam, f.w || 2.2);
    return redondea(f.p, f.curva || 0);
  }
  const area = P => {
    let s = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length];
      s += a[0] * b[1] - b[0] * a[1];
    }
    return s / 2;
  };

  /* Punto más cercano a (x, y) del tramo a–b. */
  function cerca(ax, ay, bx, by, x, y) {
    const dx = bx - ax,
      dy = by - ay,
      l2 = dx * dx + dy * dy;
    let t = l2 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return [ax + dx * t, ay + dy * t, t];
  }

  /* ---------- 4. relieve ----------
     Cada zona tiene una altura base `z` y una lista de relieves que se suman:
       rampa: sube de h0 a h1 entre los puntos a y b (y se queda en h1 después);
       loma:  montículo (h > 0) o cuenco (h < 0) redondo;
       canal: medio tubo que sigue una línea (los costados suben).
     Devuelve la altura y las dos pendientes, que son lo que empuja a la bola. */
  const alt = { h: 0, gx: 0, gy: 0 }; // se reutiliza para no crear basura en cada paso
  function relieve(Z, x, y) {
    let h = Z.z,
      gx = 0,
      gy = 0;
    const L = Z.rel;
    for (let i = 0; i < L.length; i++) {
      const r = L[i];
      if (r.t === "rampa") {
        const t = ((x - r.a[0]) * r.dx + (y - r.a[1]) * r.dy) / r.l2; // avance por la rampa: 0..1
        if (t <= 0) {
          h += r.h0;
          continue;
        }
        if (t >= 1) {
          h += r.h1;
          continue;
        }
        const s = r.recta ? t : t * t * (3 - 2 * t),
          ds = r.recta ? 1 : 6 * t * (1 - t); // suave al empezar y al acabar
        h += r.h0 + (r.h1 - r.h0) * s;
        const g = ((r.h1 - r.h0) * ds) / r.l2;
        gx += g * r.dx;
        gy += g * r.dy;
      } else if (r.t === "loma") {
        const dx = x - r.x,
          dy = y - r.y,
          q = 1 - (dx * dx + dy * dy) / (r.r * r.r);
        if (q <= 0) continue;
        h += r.h * q * q;
        const g = (-4 * r.h * q) / (r.r * r.r);
        gx += g * dx;
        gy += g * dy;
      } else if (r.t === "canal") {
        let m = 1e9,
          px = 0,
          py = 0;
        for (let k = 1; k < r.pts.length; k++) {
          const c = cerca(r.pts[k - 1][0], r.pts[k - 1][1], r.pts[k][0], r.pts[k][1], x, y);
          const d = (x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]);
          if (d < m) {
            m = d;
            px = c[0];
            py = c[1];
          }
        }
        const q = r.h / ((r.w * r.w) / 4);
        h += q * m;
        gx += 2 * q * (x - px);
        gy += 2 * q * (y - py);
      }
    }
    alt.h = h;
    alt.gx = gx;
    alt.gy = gy;
    return alt;
  }

  /* ---------- 5. preparar un hoyo ----------
     Convierte los datos cortos de campos.js en lo que la física consulta:
     zonas, tramos de baranda (ya sin los trozos que quedan dentro de otra
     zona), superficies y piezas. Se hace una vez y se guarda. */
  const hechos = {};
  function prepara(campo, idx) {
    const clave = campo + ":" + idx;
    if (hechos[clave]) return hechos[clave];
    const T = C.CAMPOS[campo],
      D = T.hoyos[idx];
    const H = {
      clave,
      campo,
      idx,
      D,
      nv: nivelDe(campo, idx),
      tope: Math.max(K.TOPE, D.par + 5),
      boca: K.BOCA,
      vhoyo: K.VHOYO,
      nombre: D.n,
      par: D.par,
      tee: D.tee,
      hoyo: D.hoyo,
      G: T.g || K.G,
      caida: T.caida != null ? T.caida : -0.6,
      zonas: [],
      muros: [],
      bordes: [],
      sup: [],
      cosas: [],
      estrella: D.estrella || null,
      poderes: (D.poder || []).concat(D.trampa || []).map(p => ({ x: p[0], y: p[1], p: p[2] }))
    };
    /* zonas */
    for (const f of D.zonas) {
      let P = forma(f);
      const abre = new Set(f.abre || []);
      if (f.cam) {
        // en un camino, `ini` y `fin` abren sus dos extremos
        const n = f.cam.length;
        const fin = P[n - 1],
          fin2 = P[n],
          ini = P[2 * n - 1],
          ini2 = P[0];
        const crudo = P;
        P = redondea(crudo, f.curva || 0, new Set([0, n - 1, n, 2 * n - 1].filter(i => (i === 0 || i === 2 * n - 1 ? f.ini : f.fin))));
        P.fin = f.fin ? [fin, fin2] : null;
        P.ini = f.ini ? [ini, ini2] : null;
      }
      const Z = {
        i: H.zonas.length,
        P,
        z: f.z || 0,
        sup: f.sup || T.suelo || "pasto",
        puente: !!f.puente,
        sin: !!f.sin,
        rel: (f.rel || []).map(r => {
          const q = Object.assign({}, r);
          if (r.t === "rampa") {
            q.dx = r.b[0] - r.a[0];
            q.dy = r.b[1] - r.a[1];
            q.l2 = q.dx * q.dx + q.dy * q.dy;
            q.h0 = r.h0 || 0;
          }
          return q;
        })
      };
      Z.abre = abre;
      Z.caras = f.abreEn || [];
      const xs = P.map(p => p[0]),
        ys = P.map(p => p[1]);
      Z.bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      H.zonas.push(Z);
    }
    /* barandas: cada borde se corta donde cruza otra zona y se botan los trozos que quedan dentro de ella */
    const igual = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
    for (const Z of H.zonas) {
      const P = Z.P,
        n = P.length,
        giro = area(P) > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const a = P[i],
          b = P[(i + 1) % n];
        const cortes = [0, 1];
        for (const O of H.zonas) {
          if (O === Z) continue;
          for (let k = 0; k < O.P.length; k++) {
            const c = O.P[k],
              d = O.P[(k + 1) % O.P.length];
            const rx = b[0] - a[0],
              ry = b[1] - a[1],
              sx = d[0] - c[0],
              sy = d[1] - c[1],
              den = rx * sy - ry * sx;
            if (den > -1e-12 && den < 1e-12) continue;
            const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den,
              u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
            if (t > 0 && t < 1 && u >= 0 && u <= 1) cortes.push(t);
          }
        }
        cortes.sort((x, y) => x - y);
        for (let k = 1; k < cortes.length; k++) {
          const t0 = cortes[k - 1],
            t1 = cortes[k];
          if (t1 - t0 < 1e-6) continue;
          const p = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0],
            q = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
          const mx = (p[0] + q[0]) / 2,
            my = (p[1] + q[1]) / 2,
            zm = relieve(Z, mx, my).h;
          const el = largo(b[0] - a[0], b[1] - a[1]),
            ox = mx + ((giro * (b[1] - a[1])) / el) * 0.02,
            oy = my - ((giro * (b[0] - a[0])) / el) * 0.02; // un pelo hacia afuera
          let tapa = false;
          for (const O of H.zonas)
            if (O !== Z && dentro(O.P, ox, oy)) {
              const d = relieve(O, mx, my).h - zm;
              if (d < 0.1 && d > -0.1) {
                tapa = true;
                break;
              }
            }
          if (tapa) continue;
          let libre = Z.sin || Z.abre.has(i);
          if ((P.fin && igual(a, P.fin[0]) && igual(b, P.fin[1])) || (P.ini && igual(a, P.ini[0]) && igual(b, P.ini[1]))) libre = true;
          for (const c of Z.caras) if (mx > c[0] && mx < c[2] && my > c[1] && my < c[3]) libre = true; // ventanas sin baranda
          const l = largo(q[0] - p[0], q[1] - p[1]);
          /* normal hacia AFUERA de la zona */
          const nx = (giro * (q[1] - p[1])) / l,
            ny = (-giro * (q[0] - p[0])) / l;
          H.bordes.push({ a: p, b: q, nx, ny, zona: Z.i, libre });
          H.muros.push({ ax: p[0], ay: p[1], bx: q[0], by: q[1], zona: Z.i, alto: libre ? 0 : K.MURO, puente: Z.puente, libre });
        }
      }
    }
    /* bloques macizos (jardineras, rocas, edificios): sus lados son barandas altas */
    H.bloques = [];
    const bloque = (P, alto, dat) => {
      const z = suelo0(H, P[0][0], P[0][1]);
      H.bloques.push(Object.assign({ P, alto, z }, dat || {}));
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length];
        H.muros.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], zona: -1, z0: z - 1, z1: z + alto, e: dat && dat.e });
      }
    };
    for (const f of D.bloques || []) bloque(forma(f), f.alto || 0.5, { tipo: f.tipo || "", f });
    for (const f of D.sup || []) {
      const P = forma(f);
      H.sup.push({
        t: f.t,
        P,
        f,
        bb: [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]
      });
    }
    /* piezas */
    for (const c0 of D.cosas || []) {
      const c = Object.assign({ i: H.cosas.length }, c0);
      if (c.dir) {
        const l = largo(c.dir[0], c.dir[1]);
        c.ux = c.dir[0] / l;
        c.uy = c.dir[1] / l;
      }
      if (c.t === "molino") {
        // el edificio: dos bloques que dejan un túnel, y la puerta que tapan las aspas
        const w = c.w,
          t = c.tunel || 0.72,
          d = c.d || 1.3,
          l = (w - t) / 2;
        for (const s of [-1, 1])
          bloque(caja(c.x - c.uy * s * (t / 2 + l / 2), c.y + c.ux * s * (t / 2 + l / 2), c.ux, c.uy, d, l), 2.2, {
            tipo: "molino",
            cosa: c.i
          });
        c.gx = c.x - c.ux * (d / 2 + 0.12);
        c.gy = c.y - c.uy * (d / 2 + 0.12);
        c.gl = t / 2 + 0.06;
      }
      if (c.t === "riel") {
        // tubos, cañones, portales y rizos: un recorrido de puntos
        let pts = c.pts || [];
        if (c.rizo) {
          // rizo vertical: un círculo de radio `rizo` que avanza `corre` hacia el lado
          const N = 28,
            r = c.rizo,
            cx = c.x + c.ux * 0.35,
            cy = c.y + c.uy * 0.35,
            z = suelo0(H, cx, cy);
          pts = [];
          for (let k = 0; k <= N; k++) {
            const t = k / N,
              lx = -c.uy * c.corre * t,
              ly = c.ux * c.corre * t,
              s = r * sen(t);
            pts.push([cx + c.ux * s + lx, cy + c.uy * s + ly, z + r - r * cos(t)]);
          }
          const u = pts[N];
          c.sal = { x: u[0] + c.ux * 0.4, y: u[1] + c.uy * 0.4, dir: [c.ux, c.uy] };
        }
        const e = [c.x, c.y, suelo0(H, c.x, c.y)],
          s = [c.sal.x, c.sal.y, c.sal.z != null ? c.sal.z : suelo0(H, c.sal.x, c.sal.y)];
        c.pts = [e, ...pts, s];
        c.acum = [0];
        for (let k = 1; k < c.pts.length; k++) {
          const a = c.pts[k - 1],
            b = c.pts[k],
            dx = b[0] - a[0],
            dy = b[1] - a[1],
            dz = b[2] - a[2];
          c.acum.push(c.acum[k - 1] + raiz2(dx * dx + dy * dy + dz * dz));
        }
        c.total = c.acum[c.acum.length - 1];
        const l = largo(c.sal.dir[0], c.sal.dir[1]);
        c.sx = c.sal.dir[0] / l;
        c.sy = c.sal.dir[1] / l;
      }
      if (c.P0) c.poli = c.P0;
      if (c.zona) c.poli = forma(c.zona); // turbo, cinta y viento actúan sobre un área
      H.cosas.push(c);
      if (c.t === "poste") H.muros.push({ circ: true, ax: c.x, ay: c.y, bx: c.x, by: c.y, rr: c.r, zona: -1, z0: -9, z1: 9 });
      if (c.t === "iman" && c.r0) H.muros.push({ circ: true, ax: c.x, ay: c.y, bx: c.x, by: c.y, rr: c.r0, zona: -1, z0: -9, z1: 9 });
    }
    /* rejilla: en cada cuadro de 0,5 se anota qué barandas y qué zonas hay cerca, para no mirarlas todas en cada paso */
    const G = 0.5,
      bb = [1e9, 1e9, -1e9, -1e9];
    for (const Z of H.zonas) {
      bb[0] = Math.min(bb[0], Z.bb[0]);
      bb[1] = Math.min(bb[1], Z.bb[1]);
      bb[2] = Math.max(bb[2], Z.bb[2]);
      bb[3] = Math.max(bb[3], Z.bb[3]);
    }
    H.bb = bb;
    const x0 = bb[0] - 1,
      y0 = bb[1] - 1,
      nx = Math.ceil((bb[2] - x0 + 1) / G),
      ny = Math.ceil((bb[3] - y0 + 1) / G);
    const rej = Array.from({ length: nx * ny }, () => ({ m: [], z: [], c: [] }));
    const alc = H.cosas.map(alcance);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const cx = x0 + (i + 0.5) * G,
          cy = y0 + (j + 0.5) * G,
          c = rej[j * nx + i];
        H.cosas.forEach((q, k) => {
          const a = alc[k];
          if (largo(a[0] - cx, a[1] - cy) < a[2] + 0.36) c.c.push(q);
        }); // y qué piezas alcanzan hasta aquí
        for (const m of H.muros) {
          const p = cerca(m.ax, m.ay, m.bx, m.by, cx, cy);
          if (largo(p[0] - cx, p[1] - cy) < 0.36 + R_GIGANTE + 0.01 + (m.rr || 0)) c.m.push(m);
        }
        for (const Z of H.zonas) {
          let borde = false;
          for (let k = 0; k < Z.P.length && !borde; k++) {
            const a = Z.P[k],
              b = Z.P[(k + 1) % Z.P.length],
              p = cerca(a[0], a[1], b[0], b[1], cx, cy);
            if (largo(p[0] - cx, p[1] - cy) < 0.37) borde = true;
          }
          if (borde) c.z.push(Z, 1);
          else if (dentro(Z.P, cx, cy)) c.z.push(Z, 0); // 1: hay que comprobar; 0: todo el cuadro está dentro
        }
      }
    H.rej = { G, x0, y0, nx, ny, c: rej };
    H.hz = suelo0(H, H.hoyo[0], H.hoyo[1]); // altura del hoyo
    H.tz = suelo0(H, H.tee[0], H.tee[1]); // y de la salida
    return (hechos[clave] = H);
  }
  /* Altura del suelo más alto en un punto (para preparar y para dibujar). */
  function suelo0(H, x, y) {
    let m = null;
    for (const Z of H.zonas)
      if (dentro(Z.P, x, y)) {
        const h = relieve(Z, x, y).h;
        if (m === null || h > m) m = h;
      }
    return m === null ? 0 : m;
  }

  /* ---------- 6. consultas rápidas ---------- */
  const NADA = { m: [], z: [], c: [] };
  function cuadro(H, x, y) {
    const r = H.rej,
      i = Math.floor((x - r.x0) / r.G),
      j = Math.floor((y - r.y0) / r.G);
    return i < 0 || j < 0 || i >= r.nx || j >= r.ny ? NADA : r.c[j * r.nx + i];
  }
  /* El suelo que pisa una bola a la altura `z`: el más alto que no le quede por encima (así hay puentes). */
  const piso = { ok: false, h: 0, gx: 0, gy: 0, Z: null };
  function suelo(H, x, y, z) {
    const l = cuadro(H, x, y).z;
    piso.ok = false;
    piso.h = -1e9;
    for (let i = 0; i < l.length; i += 2) {
      const Z = l[i];
      if (l[i + 1] && !dentro(Z.P, x, y)) continue;
      const a = relieve(Z, x, y);
      if (a.h <= z + K.PASO && a.h > piso.h) {
        piso.ok = true;
        piso.h = a.h;
        piso.gx = a.gx;
        piso.gy = a.gy;
        piso.Z = Z;
      }
    }
    return piso;
  }
  function superficie(H, Z, x, y) {
    if (Z.puente) return Z.sup; // sobre un puente no te mojas
    let t = Z.sup;
    for (const s of H.sup) if (x >= s.bb[0] && x <= s.bb[2] && y >= s.bb[1] && y <= s.bb[3] && dentro(s.P, x, y)) t = s.t;
    return t;
  }

  /* ---------- 7. piezas que se mueven ----------
     Todo depende de `k`, el reloj del mundo en pasos: por eso el golpe lleva
     el instante en que se dio, y el molino está igual en todas las pantallas.
     Cada pieza móvil es una «cápsula»: un tramo con grosor. */
  const cap = { on: true, x: 0, y: 0, ux: 1, uy: 0, L: 0, rr: 0, vx: 0, vy: 0, w: 0 };
  function movil(c, k) {
    const f = (k + (c.fase || 0) * c.P) / c.P; // vueltas (o idas y vueltas) desde el principio
    cap.on = true;
    cap.vx = cap.vy = cap.w = 0;
    cap.rr = c.rr || 0.1;
    cap.L = c.L || 0;
    if (c.t === "barra") {
      // aspa horizontal que gira sobre su centro
      const s = c.al === -1 ? -1 : 1;
      cap.x = c.x;
      cap.y = c.y;
      cap.ux = cos(f * s);
      cap.uy = sen(f * s);
      cap.w = (s * 6.283185307179586 * HZ) / c.P;
    } else if (c.t === "vaiven") {
      // va y viene entre a y b
      const q = (1 - cos(f)) / 2,
        d = (3.141592653589793 * sen(f) * HZ) / c.P;
      cap.x = c.a[0] + (c.b[0] - c.a[0]) * q;
      cap.y = c.a[1] + (c.b[1] - c.a[1]) * q;
      cap.vx = (c.b[0] - c.a[0]) * d;
      cap.vy = (c.b[1] - c.a[1]) * d;
      cap.ux = c.ux != null ? c.ux : 1;
      cap.uy = c.uy != null ? c.uy : 0;
    } else if (c.t === "orbita") {
      // gira alrededor de un centro
      const s = c.al === -1 ? -1 : 1,
        ox = c.ro * cos(f * s),
        oy = c.ro * sen(f * s),
        w = (s * 6.283185307179586 * HZ) / c.P;
      cap.x = c.x + ox;
      cap.y = c.y + oy;
      cap.vx = -w * oy;
      cap.vy = w * ox;
    } else if (c.t === "asoma") {
      // sale del suelo un rato y se esconde
      const q = f - Math.floor(f);
      cap.on = q < (c.abre || 0.5);
      cap.x = c.x;
      cap.y = c.y;
      cap.ux = c.ux != null ? c.ux : 1;
      cap.uy = c.uy != null ? c.uy : 0;
    } else if (c.t === "molino") {
      // cuatro aspas: tapan el túnel cada cuarto de vuelta
      const q = f * 4 - Math.floor(f * 4);
      cap.on = q < 0.2 || q > 0.8;
      cap.x = c.gx;
      cap.y = c.gy;
      cap.ux = -c.uy;
      cap.uy = c.ux;
      cap.L = c.gl;
      cap.rr = 0.05;
    }
    return cap;
  }
  const esMovil = c => c.t === "barra" || c.t === "vaiven" || c.t === "orbita" || c.t === "asoma" || c.t === "molino";
  /* ¿Está encendida una pieza intermitente (géiser, viento)? Sin período, siempre. */
  const prendida = (c, k) => {
    if (!c.P) return true;
    const f = k / c.P + (c.fase || 0);
    return f - Math.floor(f) < (c.abre || 0.5);
  };
  /* Hacia dónde sopla un viento: 1, 0 (calma) o -1. Con `alterna`, cada ráfaga va al revés que la anterior. */
  const sopla = (c, k) => (!prendida(c, k) ? 0 : c.alterna && Math.floor(k / c.P + (c.fase || 0)) % 2 ? -1 : 1);

  /* Círculo [x, y, radio] fuera del cual una pieza no hace nada. Lleva medio cuadro de holgura para que alcance a notar que la bola salió. */
  function alcance(c) {
    const H = 0.6;
    if (c.poli) {
      let a = 1e9,
        b = 1e9,
        d = -1e9,
        e = -1e9;
      for (const p of c.poli) {
        a = Math.min(a, p[0]);
        b = Math.min(b, p[1]);
        d = Math.max(d, p[0]);
        e = Math.max(e, p[1]);
      }
      return [(a + d) / 2, (b + e) / 2, largo(d - a, e - b) / 2 + H];
    }
    if (c.t === "vaiven")
      return [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2, largo(c.b[0] - c.a[0], c.b[1] - c.a[1]) / 2 + (c.L || 0) + (c.rr || 0.1) + H];
    if (c.t === "puerta") return [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2, largo(c.b[0] - c.a[0], c.b[1] - c.a[1]) / 2 + H];
    if (c.t === "molino") return [c.gx, c.gy, c.gl + H];
    if (c.t === "poste") return [c.x, c.y, -9]; // ya es un muro: no hay nada más que mirar
    return [c.x, c.y, (c.r || 0) + (c.ro || 0) + (c.L || 0) + (c.rr || 0) + (c.re || 0.3) + H];
  }

  /* ---------- 8. la simulación ----------
     `S` = { H, k (reloj), n (pasos), bolas, m (mundo del hoyo), ev (sucesos) }.
     `m.b` son los botones ya pisados, `m.e` quién se llevó la estrella y `m.p` los poderes ya recogidos
     ("objeto,bola": cada bola puede recoger cada objeto una vez por hoyo, así nadie se queda sin). */
  const bola = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0, q: true, aire: false, en: false, d: false, out: false, r: -1, s: 0, rv: 0 });
  function nuevaSim(H, bolas, m, k) {
    return { H, k: k | 0, n: 0, bolas, m: { b: Object.assign({}, m && m.b), e: (m && m.e) != null ? m.e : -1, p: Object.assign({}, m && m.p), o: (m && m.o) || [] }, ev: [], po: "", de: "", k0: k | 0 };
  }
  /* Da el golpe a la bola `i`. Lo que ya la estaba tocando (un aspa quieta encima) no la empuja hasta soltarse. */
  function golpea(S, i, t) {
    const b = S.bolas[i],
      l = largo(t.dx, t.dy) || 1,
      f = t.f < 0 ? 0 : t.f > 1 ? 1 : t.f;
    S.po = esPoder(t.p) ? t.p : ""; // el poder gastado en este golpe
    S.de = esTrampa(t.d) ? t.d : ""; // y la trampa que le lanzaron a quien pega
    b.R = radioCon(S.de);
    const v = (K.VMIN + (K.VMAX - K.VMIN) * f * (0.45 + 0.55 * f)) * (S.po === "cohete" ? 1.3 : 1) * (S.de === "chica" ? 0.75 : 1); // curva: más precisión en los golpes cortos
    b.vx = (t.dx / l) * v;
    b.vy = (t.dy / l) * v;
    b.vz = 0;
    b.q = false;
    b.x0 = b.x;
    b.y0 = b.y;
    b.z0 = b.z;
    const p = suelo(S.H, b.x, b.y, b.z);
    if (p.ok) b.vz = b.vx * p.gx + b.vy * p.gy;
    if (S.po === "salto") {
      b.vz = 4.4 * raiz2(S.H.G / K.G); // la misma altura en todos los mundos, también con poca gravedad
      b.aire = true;
    }
    S.quien = i;
    S.ign = {};
    /* una bola que quedó dentro de un obstáculo recién puesto sale sin chocar */
    S.m.o.forEach((o, q) => S.bolas.forEach((z, j) => z.en && !z.d && largo(z.x - o.x, z.y - o.y) < o.r + z.R && (S.ign["o" + q + "," + j] = 1)));
    for (const c of S.H.cosas)
      if (esMovil(c))
        for (let j = 0; j < S.bolas.length; j++) {
          const o = S.bolas[j];
          if (o.en && !o.d && toca(movil(c, S.k), o)) S.ign[c.i + "," + j] = 1;
        }
  }
  function toca(c, b) {
    if (!c.on) return false;
    const p = cerca(c.x - c.ux * c.L, c.y - c.uy * c.L, c.x + c.ux * c.L, c.y + c.uy * c.L, b.x, b.y);
    return largo(b.x - p[0], b.y - p[1]) < c.rr + (b.R || K.R);
  }
  const avisa = (S, e, b, v, x) =>
    S.ev.push(Object.assign({ e, i: S.bolas.indexOf(b), n: S.n, v: v || 0, x: b.x, y: b.y, z: b.z }, x || {}));

  /* Rebote contra algo: normal (nx, ny) hacia la bola, a distancia `pen` metida, con velocidad propia (wx, wy). */
  function rebota(b, nx, ny, pen, e, wx, wy) {
    b.x += nx * pen;
    b.y += ny * pen; // sacarla de adentro
    const rx = b.vx - wx,
      ry = b.vy - wy,
      vn = rx * nx + ry * ny;
    if (vn >= 0) return 0; // ya se estaba alejando
    b.vx -= (1 + e) * vn * nx;
    b.vy -= (1 + e) * vn * ny;
    b.vx -= 0.03 * (rx - vn * nx);
    b.vy -= 0.03 * (ry - vn * ny); // un poco de roce al resbalar por la baranda
    return -vn;
  }

  /* La hora que ven las piezas: con «Congelar» es siempre la del golpe. */
  const relojDe = S => (S.po === "tiempo" ? S.k0 : S.k);
  /* La bola se perdió (agua, lava, vacío): vuelve a donde estaba. */
  function pierde(S, b, por) {
    if (S.po === "burbuja" && S.bolas[S.quien] === b && b.oa) {
      // salvavidas: vuelve al último suelo firme y no hay castigo
      avisa(S, "salva", b, 0, { por });
      b.x = b.oa[0];
      b.y = b.oa[1];
      b.z = b.oa[2];
      b.vx = b.vy = b.vz = 0;
      b.q = true;
      b.aire = false;
      b.r = -1;
      return;
    }
    avisa(S, "agua", b, 0, { por });
    b.x = b.x0;
    b.y = b.y0;
    b.z = b.z0;
    b.vx = b.vy = b.vz = 0;
    b.q = true;
    b.aire = false;
    b.r = -1;
    b.out = true;
  }

  /* Bola dentro de un tubo o de un rizo: avanza por el recorrido. */
  function porRiel(S, b) {
    const c = S.H.cosas[b.r];
    let i = 1;
    while (i < c.pts.length - 1 && c.acum[i] < b.s) i++;
    const a = c.pts[i - 1],
      q = c.pts[i],
      l = c.acum[i] - c.acum[i - 1] || 1;
    if (c.rizo) {
      b.rv -= ((S.H.G * 0.55 * (q[2] - a[2])) / l) * DT;
    } // en el rizo la gravedad frena al subir y acelera al bajar
    b.s += b.rv * DT;
    if (b.s <= 0) {
      // no le alcanzó: sale por donde entró
      b.r = -1;
      b.x = c.x - c.ux * (c.re || 0.3) * 1.2;
      b.y = c.y - c.uy * (c.re || 0.3) * 1.2;
      const v = -b.rv;
      b.vx = -c.ux * v;
      b.vy = -c.uy * v;
      b.vz = 0;
      b.aire = false;
      b.z = suelo(S.H, b.x, b.y, b.z).h;
      return;
    }
    if (b.s >= c.total) {
      // llegó al otro lado
      const v = c.sal.v || Math.max(c.rizo ? 0.8 : 1.6, c.rizo ? b.rv : b.ve * 0.9);
      b.r = -1;
      b.x = c.sal.x;
      b.y = c.sal.y;
      b.z = c.pts[c.pts.length - 1][2];
      b.vx = c.sx * v;
      b.vy = c.sy * v;
      b.vz = c.sal.vz || 0;
      b.aire = !!(c.sal.vz || c.sal.z != null);
      avisa(S, "sale", b, v, { c: c.i });
      return;
    }
    const t = (b.s - c.acum[i - 1]) / l;
    b.x = a[0] + (q[0] - a[0]) * t;
    b.y = a[1] + (q[1] - a[1]) * t;
    b.z = a[2] + (q[2] - a[2]) * t;
  }

  /* Un paso (1/240 s) de UNA bola suelta. */
  function mueve(S, b, j) {
    const H = S.H,
      k = relojDe(S),
      po = j === S.quien ? S.po : "",
      de = j === S.quien ? S.de : "",
      R = b.R || K.R;
    let ax = 0,
      ay = 0,
      sx = 0,
      sy = 0,
      roce = 0,
      arrastra = false;
    let p = suelo(H, b.x, b.y, b.z);
    let sup = "";
    if (!b.aire && p.ok) {
      sup = superficie(H, p.Z, b.x, b.y);
      if (sup === "agua" || sup === "lava") return pierde(S, b, sup);
      if (sup !== b.sup) {
        if (sup === "arena" || sup === "barro") avisa(S, "arena", b, largo(b.vx, b.vy));
        b.sup = sup;
      }
      roce = ROCE[sup] || ROCE.pasto;
      if (de === "jabon") roce = Math.min(roce, 0.4);
      for (const o of S.m.o)
        if (o.p === "barro" && largo(b.x - o.x, b.y - o.y) < o.r && Math.abs(b.z - o.z) < 0.4) {
          roce = Math.max(roce, 9);
          if (b.sup !== "charco") avisa(S, "arena", b, largo(b.vx, b.vy));
          b.sup = "charco";
        }
      if (po === "cohete") roce = Math.min(roce, ROCE.pasto);
      if (S.n % 24 === 0) {
        b.oa = b.ob || [b.x, b.y, b.z]; // rastro de suelo firme para el salvavidas: el de hace un ratito, no el borde mismo
        b.ob = [b.x, b.y, b.z];
      }
    }
    /* piezas que empujan sin chocar. Pasados 6 s se van «soltando»: sin esto un carrusel o un planeta se quedaban con la bola dando vueltas */
    const gana = S.n < HZ * 6 ? 1 : Math.max(0, 1 - (S.n - HZ * 6) / (HZ * 1.5));
    for (const c of cuadro(H, b.x, b.y).c) {
      if (c.t === "iman") {
        // atrae (o repele, con f < 0) según la distancia
        const dx = c.x - b.x,
          dy = c.y - b.y,
          d = largo(dx, dy);
        if (d < c.r && d > 0.05) {
          const q = 1 - d / c.r,
            a = c.f * q * (2 - q);
          ax += (dx / d) * a * gana;
          ay += (dy / d) * a * gana;
          arrastra = arrastra || (gana > 0 && (a > roce || a < -roce));
        }
      } else if (c.t === "viento") {
        const v = po === "cohete" ? 0 : sopla(c, k);
        if (v && dentro(c.poli, b.x, b.y)) {
          const q = de === "chica" ? 1.8 : 1; // la bola pulga vuela con cualquier brisa
          ax += c.ux * c.f * gana * v * q;
          ay += c.uy * c.f * gana * v * q;
          arrastra = arrastra || (gana > 0 && c.f > roce);
        }
      } else if (!b.aire && p.ok) {
        if (c.t === "turbo") {
          const e = dentro(c.poli, b.x, b.y);
          if (e) {
            const v = b.vx * c.ux + b.vy * c.uy;
            if (v < c.v) {
              ax += c.ux * 34;
              ay += c.uy * 34;
            }
            arrastra = true;
            if (b.tb !== c.i) {
              b.tb = c.i;
              avisa(S, "turbo", b, v);
            }
          } else if (b.tb === c.i) b.tb = -1;
        } else if (c.t === "cinta") {
          if (dentro(c.poli, b.x, b.y)) {
            sx += c.ux * c.v * gana;
            sy += c.uy * c.v * gana;
            arrastra = arrastra || gana > 0;
            roce = Math.max(roce, 4.2);
          }
        } else if (c.t === "plato") {
          const dx = b.x - c.x,
            dy = b.y - c.y;
          if (dx * dx + dy * dy < c.r * c.r) {
            const w = ((c.al === -1 ? -1 : 1) * 6.283185307179586 * HZ) / c.P;
            sx += -w * dy * gana;
            sy += w * dx * gana;
            arrastra = arrastra || gana > 0;
            roce = Math.max(roce, 3);
          }
        } else if (c.t === "salto") {
          // géiser o trampolín: manda la bola hacia arriba
          const dx = b.x - c.x,
            dy = b.y - c.y;
          if (dx * dx + dy * dy < c.r * c.r && prendida(c, k)) {
            b.vz = c.vz;
            b.aire = true;
            if (c.ux != null) {
              b.vx = b.vx * 0.3 + c.ux * c.v;
              b.vy = b.vy * 0.3 + c.uy * c.v;
            }
            avisa(S, "salto", b, c.vz, { c: c.i });
          }
        } else if (c.t === "riel") {
          const dx = b.x - c.x,
            dy = b.y - c.y,
            r = c.re || 0.3;
          if (dx * dx + dy * dy < r * r && (c.ux == null || b.vx * c.ux + b.vy * c.uy > 0)) {
            const v = largo(b.vx, b.vy);
            b.r = c.i;
            b.s = 0;
            b.ve = v;
            b.rv = c.rizo ? v : c.vel || 7;
            avisa(S, "riel", b, v, { c: c.i });
            return;
          }
        } else if (c.t === "boton") {
          const dx = b.x - c.x,
            dy = b.y - c.y;
          if (!S.m.b[c.id] && dx * dx + dy * dy < c.r * c.r) {
            S.m.b[c.id] = 1;
            avisa(S, "boton", b, 0, { c: c.i });
          }
        }
      }
    }
    if (po === "iman" && S.n < HZ * 5) {
      // el hoyo tira de la bola: más fuerte mientras más cerca
      const dx = H.hoyo[0] - b.x,
        dy = H.hoyo[1] - b.y,
        d = largo(dx, dy);
      if (d < 2.6 && d > 0.05 && b.z < H.hz + 1 && b.z > H.hz - 0.6) {
        const a = 3 + 6 * (1 - d / 2.6);
        ax += (dx / d) * a;
        ay += (dy / d) * a;
        arrastra = true;
      }
    }
    if (!b.aire && p.ok) {
      /* rodando: la pendiente acelera y el roce frena (respecto de lo que se mueva debajo) */
      const g2 = 1 + p.gx * p.gx + p.gy * p.gy,
        gx = (-H.G * p.gx) / g2,
        gy = (-H.G * p.gy) / g2;
      let rx = b.vx - sx,
        ry = b.vy - sy;
      const v = largo(rx, ry),
        cae = largo(gx + ax, gy + ay);
      if (v < 0.07 && cae <= Math.max(roce, 0.75) && !arrastra) {
        b.vx = b.vy = b.vz = 0;
        b.q = true;
        return;
      } // quieta
      b.vx += (gx + ax) * DT;
      b.vy += (gy + ay) * DT;
      const fr = (roce + K.ROCE2 * v) * DT;
      if (v > 1e-9) {
        const q = fr >= v ? 1 : fr / v;
        b.vx -= rx * q;
        b.vy -= ry * q;
      }
      const vz = b.vx * p.gx + b.vy * p.gy,
        zl = b.z + vz * DT - 0.5 * H.G * DT * DT; // dónde estaría si no hubiera suelo
      const h0 = p.h;
      b.x += b.vx * DT;
      b.y += b.vy * DT;
      p = suelo(H, b.x, b.y, b.z);
      if (p.ok && p.h >= zl - 0.0015) {
        // sigue apoyada
        if (p.h - h0 > 0.05) b.z = zl;
        else b.z = p.h;
        b.vz = b.vx * p.gx + b.vy * p.gy;
        if (p.h > b.z) b.z = p.h;
      } else {
        b.aire = true;
        b.z = zl;
        b.vz = vz - H.G * DT;
      } // se quedó sin suelo: vuela
    } else {
      /* en el aire: gravedad y, al llegar al suelo, bote o apoyo */
      b.vx += ax * DT;
      b.vy += ay * DT;
      b.vz -= H.G * DT;
      b.x += b.vx * DT;
      b.y += b.vy * DT;
      b.z += b.vz * DT;
      b.aire = true;
      p = suelo(H, b.x, b.y, b.z - b.vz * DT);
      if (p.ok && b.z <= p.h) {
        const vs = b.vx * p.gx + b.vy * p.gy,
          vn = b.vz - vs;
        b.z = p.h;
        if (vn < -1.3) {
          b.vz = vs - vn * K.BOTE;
          b.vx *= 0.9;
          b.vy *= 0.9;
          avisa(S, "bote", b, -vn);
        } else {
          b.vz = vs;
          b.aire = false;
        }
      } else if (b.z < H.caida) return pierde(S, b, "fuera");
    }
    /* barandas y bloques */
    const L = cuadro(H, b.x, b.y).m;
    for (let i = 0; i < L.length; i++) {
      const m = L[i],
        c = cerca(m.ax, m.ay, m.bx, m.by, b.x, b.y),
        dx = b.x - c[0],
        dy = b.y - c[1],
        rr = R + (m.rr || 0),
        d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr || d2 < 1e-12) continue;
      let z0, z1;
      if (m.zona >= 0) {
        const h = relieve(H.zonas[m.zona], c[0], c[1]).h;
        z1 = h + m.alto - (m.libre ? 0.1 : 0.03);
        z0 = m.puente ? h - 0.12 : -99;
      } else {
        z0 = m.z0;
        z1 = m.z1;
      }
      if (b.z >= z1 || b.z + 2 * R <= z0) continue; // pasa por encima o por debajo
      const d = raiz2(d2),
        v = rebota(b, dx / d, dy / d, rr - d, m.e || K.REBOTE, 0, 0);
      if (v > 0.25) avisa(S, "muro", b, v);
    }
    /* topes, puertas y piezas móviles */
    if (po !== "fantasma") for (const c of cuadro(H, b.x, b.y).c) {
      if (c.t === "tope") {
        const dx = b.x - c.x,
          dy = b.y - c.y,
          d = largo(dx, dy);
        if (d < c.r + R && b.z < (p.ok ? p.h : b.z) + 0.6) {
          const nx = dx / (d || 1),
            ny = dy / (d || 1);
          rebota(b, nx, ny, c.r + R - d, 0.8, 0, 0);
          const v = b.vx * nx + b.vy * ny,
            q = c.v || 4.6;
          if (v < q) {
            b.vx += nx * (q - v);
            b.vy += ny * (q - v);
          }
          avisa(S, "tope", b, q, { c: c.i });
        }
      } else if (c.t === "puerta") {
        if (S.m.b[c.id]) continue;
        const q = cerca(c.a[0], c.a[1], c.b[0], c.b[1], b.x, b.y),
          dx = b.x - q[0],
          dy = b.y - q[1],
          d = largo(dx, dy);
        if (d < R + 0.07 && d > 1e-6) {
          const v = rebota(b, dx / d, dy / d, R + 0.07 - d, 0.7, 0, 0);
          if (v > 0.25) avisa(S, "muro", b, v);
        }
      } else if (esMovil(c)) {
        const o = movil(c, k),
          llave = c.i + "," + j;
        const q = cerca(o.x - o.ux * o.L, o.y - o.uy * o.L, o.x + o.ux * o.L, o.y + o.uy * o.L, b.x, b.y);
        const dx = b.x - q[0],
          dy = b.y - q[1],
          d = largo(dx, dy),
          rr = o.rr + R;
        if (!o.on || d >= rr) {
          if (S.ign && S.ign[llave]) delete S.ign[llave];
          continue;
        }
        if (S.ign && S.ign[llave]) continue;
        const zb = c.z != null ? c.z : p.ok ? p.h : b.z;
        if (b.z > zb + (c.alto || 0.7) || d < 1e-6) continue;
        const quieto = S.po === "tiempo",
          wx = quieto ? 0 : o.vx - o.w * (q[1] - o.y),
          wy = quieto ? 0 : o.vy + o.w * (q[0] - o.x); // velocidad del punto tocado
        const v = rebota(b, dx / d, dy / d, rr - d, 0.62, wx, wy);
        if (v > 0.25) avisa(S, "movil", b, v, { c: c.i });
      }
    }
    /* obstáculos puestos por los jugadores */
    for (let i = 0; i < S.m.o.length; i++) {
      const o = S.m.o[i],
        llave = "o" + i + "," + j,
        dx = b.x - o.x,
        dy = b.y - o.y,
        d = largo(dx, dy);
      if (o.p === "barro") continue;
      if (d >= o.r + R) {
        if (S.ign && S.ign[llave]) delete S.ign[llave];
        continue;
      }
      if (po === "fantasma" || d < 1e-6 || (S.ign && S.ign[llave]) || Math.abs(b.z - o.z) > 0.55) continue;
      const v = rebota(b, dx / d, dy / d, o.r + R - d, o.p === "tope" ? 0.8 : K.REBOTE, 0, 0);
      if (o.p === "tope") {
        const w = (b.vx * dx + b.vy * dy) / d;
        if (w < 4.2) {
          b.vx += (dx / d) * (4.2 - w);
          b.vy += (dy / d) * (4.2 - w);
        }
        avisa(S, "rebotin", b, 4.2);
      } else if (v > 0.25) avisa(S, "muro", b, v);
    }
    /* estrella */
    if (H.estrella && S.m.e < 0) {
      const dx = b.x - H.estrella[0],
        dy = b.y - H.estrella[1];
      if (dx * dx + dy * dy < 0.1 && b.z < suelo0(H, H.estrella[0], H.estrella[1]) + 0.75) {
        S.m.e = j;
        avisa(S, "estrella", b, 0);
      }
    }
    /* poderes */
    for (let i = 0; i < H.poderes.length; i++) {
      const q = H.poderes[i],
        dx = b.x - q.x,
        dy = b.y - q.y;
      if (dx * dx + dy * dy < 0.2 && !S.m.p[i + "," + j] && b.z < suelo0(H, q.x, q.y) + 0.75) {
        S.m.p[i + "," + j] = 1;
        avisa(S, "poder", b, 0, { p: q.p });
      }
    }
    /* el hoyo: despacio cae, rápido se lo salta, y en medio el borde la desvía */
    const hx = H.hoyo[0] - b.x,
      hy = H.hoyo[1] - b.y,
      d2 = hx * hx + hy * hy;
    if (d2 < H.boca * H.boca && b.z < H.hz + 0.12 && b.z > H.hz - 0.2) {
      const d = raiz2(d2),
        v = largo(b.vx, b.vy);
      if (v < H.vhoyo * (po === "iman" ? 1.6 : 1) * (de === "gigante" ? 0.5 : 1) * (1 - (0.55 * d) / H.boca)) {
        b.d = true;
        b.q = true;
        b.vx = b.vy = b.vz = 0;
        b.x = H.hoyo[0];
        b.y = H.hoyo[1];
        b.z = H.hz;
        avisa(S, "hoyo", b, v);
        return;
      }
      b.vx += hx * 60 * DT;
      b.vy += hy * 60 * DT;
      b.vx *= 0.985;
      b.vy *= 0.985;
      if (!b.lab) {
        b.lab = 1;
        avisa(S, "labio", b, v);
      }
    } else b.lab = 0;
  }

  /* Un paso de todo el hoyo. Devuelve `true` cuando ya no se mueve nada. */
  function paso(S) {
    const B = S.bolas;
    let vivo = false;
    for (let j = 0; j < B.length; j++) {
      const b = B[j];
      if (!b.en || b.d || b.q) continue;
      if (b.r >= 0) porRiel(S, b);
      else mueve(S, b, j);
      if (!b.q) vivo = true;
    }
    /* choques entre bolas: misma masa, así que se intercambian la velocidad en la línea que las une */
    for (let i = 0; i < B.length; i++)
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i],
          b = B[j];
        if (!a.en || !b.en || a.d || b.d || a.r >= 0 || b.r >= 0 || (a.q && b.q)) continue;
        if (S.po === "fantasma" && (i === S.quien || j === S.quien)) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          dz = b.z - a.z,
          d2 = dx * dx + dy * dy + dz * dz,
          D = (a.R || K.R) + (b.R || K.R);
        if (d2 >= D * D || d2 < 1e-9) continue;
        const d = largo(dx, dy);
        if (d < 1e-6) continue;
        const nx = dx / d,
          ny = dy / d,
          vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny,
          pen = (D - raiz2(d2)) / 2;
        a.x -= nx * pen;
        a.y -= ny * pen;
        b.x += nx * pen;
        b.y += ny * pen;
        if (vn <= 0) continue;
        const q = vn * 0.95;
        for (const o of [a, b])
          if (o.q) {
            o.x0 = o.x;
            o.y0 = o.y;
            o.z0 = o.z;
            o.q = false;
            vivo = true;
          } // despertar a la que dormía
        a.vx -= q * nx;
        a.vy -= q * ny;
        b.vx += q * nx;
        b.vy += q * ny;
        avisa(S, "bola", a, vn, { o: j });
      }
    S.k++;
    S.n++;
    if (S.n >= K.MAXPASOS) {
      // red de seguridad: se queda donde esté (o vuelve, si no hay suelo)
      for (const b of B)
        if (b.en && !b.q && !b.d) {
          const p = suelo(S.H, b.x, b.y, b.z);
          if (b.r >= 0 || !p.ok) {
            b.x = b.x0;
            b.y = b.y0;
            b.z = b.z0;
          } else b.z = p.h;
          b.vx = b.vy = b.vz = 0;
          b.q = true;
          b.r = -1;
          b.aire = false;
        }
      vivo = false;
    }
    return !vivo;
  }
  const copia = B => B.map(b => Object.assign({}, b));
  /* Deja la simulación lista en el instante del golpe (la pantalla la avanza paso a paso para mostrarla). */
  function arranca(H, bolas, m, i, t) {
    const S = nuevaSim(H, copia(bolas), m, t.k);
    for (const b of S.bolas) {
      b.out = false;
      b.lab = 0;
      b.tb = -1;
      b.oa = b.ob = null;
      b.R = K.R;
    }
    S.bolas[i].en = true;
    golpea(S, i, t);
    return S;
  }
  /* Simula un golpe entero. No modifica las bolas que recibe. */
  function simula(H, bolas, m, i, t, max) {
    const S = arranca(H, bolas, m, i, t);
    const tope = max || K.MAXPASOS;
    while (!paso(S) && S.n < tope);
    return S;
  }

  /* ---------- 9. la partida ---------- */
  const EQUIPOS = ["rojo", "azul"];
  const VARIANTES = { individual: "Individual", mejor: "Equipos: mejor bola", alterno: "Equipos: una bola, golpes alternados" };
  const LARGOS = [3, 6, 9];
  const RELOJ = 45; // segundos por golpe
  const varianteDe = o => (Object.prototype.hasOwnProperty.call(VARIANTES, o && o.variante) ? o.variante : "individual");
  const campoDe = o => (o && (o.campo === "gira" || Object.prototype.hasOwnProperty.call(C.CAMPOS, o.campo)) ? o.campo : "gira");
  /* Nivel de un hoyo: 1 fácil, 2 normal, 3 experto. Si no lo trae, lo dice su lugar en el mundo. */
  function nivelDe(c, i) {
    const L = C.CAMPOS[c].hoyos;
    return L[i].nv || Math.min(3, 1 + Math.floor((3 * i) / L.length));
  }
  const conNivel = (c, nv) => C.CAMPOS[c].hoyos.map((_, i) => i).filter(i => !nv || nivelDe(c, i) === nv);
  /* Los largos que se pueden pedir: nunca más hoyos de los que hay de esa dificultad. */
  function largosDe(o) {
    const c = campoDe(o),
      nv = DIFICULTADES[dificultadDe(o)].nv,
      hay = (c === "gira" ? Object.keys(C.CAMPOS) : [c]).reduce((t, q) => t + conNivel(q, nv).length, 0);
    return LARGOS.filter(n => n <= hay);
  }
  /* Los hoyos de la partida, sorteados con la semilla: [[campo, número], …].
     Fijo: la dificultad pedida (o, «En subida», la curva RITMO: abre suave, sube, respira y cierra en alto) y que
     la gira pase por todos los mundos antes de repetir. Al azar: qué mundo cae en cada puesto y cuál de sus hoyos.
     Se arma una pista al azar y se bota si repite mecánica cerca; si ninguna sale limpia, queda la mejor. */
  const RITMO = { 3: [1, 2, 3], 6: [1, 1, 2, 3, 2, 3], 9: [1, 1, 2, 3, 2, 1, 3, 2, 3] };
  function recorrido(o) {
    const r = rng((o.semilla >>> 0) ^ 0x51f15e),
      campo = campoDe(o),
      ids = Object.keys(C.CAMPOS),
      gira = campo === "gira",
      nv = DIFICULTADES[dificultadDe(o)].nv;
    const hay = largosDe(o),
      pide = LARGOS.includes(Number(o.hoyos)) ? Number(o.hoyos) : 6,
      n = hay.includes(pide) ? pide : hay[hay.length - 1] || 3;
    const plan = nv ? RITMO[n].map(() => nv) : RITMO[n];
    const mezcla = l => {
      l = l.slice();
      for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        const t = l[i];
        l[i] = l[j];
        l[j] = t;
      }
      return l;
    };
    const mec = (c, i) => C.CAMPOS[c].hoyos[i].mec || c + i;
    let mejor = null,
      menos = Infinity;
    for (let v = 0; v < 80 && menos > 0; v++) {
      const out = [],
        usados = {};
      let orden = [],
        mal = 0;
      for (let k = 0; k < n; k++) {
        if (!orden.length) orden = gira ? mezcla(ids) : [campo];
        const c = orden.shift(),
          libres = mezcla(conNivel(c, 0).filter(i => !usados[c + i]));
        let i = libres[0],
          d = 9;
        for (const q of libres) {
          const e = Math.abs(nivelDe(c, q) - plan[k]);
          if (e < d) {
            d = e;
            i = q;
          }
        } // el nivel que pide el puesto, o el más cercano
        const m = mec(c, i);
        mal += d * 20;
        for (let a = 1; a <= k; a++) {
          // a = a cuántos hoyos de distancia
          if (gira && a < 3 && out[k - a][0] === c) mal += 20;
          if (mec(...out[k - a]) === m) mal += a === 1 ? 20 : a === 2 && gira ? 4 : 0;
        }
        usados[c + i] = 1;
        out.push([c, i]);
      }
      if (mal < menos) {
        menos = mal;
        mejor = out;
      }
    }
    return mejor;
  }
  /* Semilla para una partida nueva: de 200 al azar, la que menos repite `ant` (pistas de las últimas partidas,
     la más reciente al final). Solo la llama quien crea la partida; `azar` da un entero de 32 bits. */
  function semillaFresca(o, ant, azar) {
    let mejor = 0,
      menos = Infinity;
    for (let v = 0; v < 200 && menos > 0; v++) {
      const s = azar(),
        l = recorrido(Object.assign({}, o, { semilla: s })).map(String);
      let mal = 0;
      ant.forEach((p, i) => {
        const a = p.map(String),
          w = [27, 9, 3, 1][ant.length - 1 - i] || 0;
        for (const h of l) if (a.includes(h)) mal += w;
        if (a[0] === l[0]) mal += w; // mismo estreno
        if (a[a.length - 1] === l[l.length - 1]) mal += 2 * w; // mismo final: es lo que más se recuerda
      });
      if (mal < menos) {
        menos = mal;
        mejor = s;
      }
    }
    return mejor;
  }
  /* ¿Se puede poner el obstáculo `p` en (x, y)? Lejos del hoyo, de la salida, de las bolas y de las bocas de los tubos. */
  function puedePoner(H, bolas, puestos, p, x, y) {
    if (!esTrampa(p) || !TRAMPAS[p].pone || ![x, y].every(v => typeof v === "number" && isFinite(v))) return false;
    const r = TRAMPAS[p].r,
      lejos = (a, b, d) => largo(x - a, y - b) >= r + d,
      s = suelo(H, x, y, 99);
    if (!s.ok || ["agua", "lava"].includes(superficie(H, s.Z, x, y))) return false;
    return (
      lejos(H.hoyo[0], H.hoyo[1], 0.8) &&
      lejos(H.tee[0], H.tee[1], 0.7) &&
      bolas.every(b => !b.en || b.d || lejos(b.x, b.y, 0.4)) &&
      puestos.every(o => lejos(o.x, o.y, o.r + 0.3)) &&
      H.cosas.every(c => !(c.t === "riel" || c.t === "salto" || c.t === "boton") || (lejos(c.x, c.y, 0.45) && (!c.sal || lejos(c.sal.x, c.sal.y, 0.45))))
    );
  }
  const equiposDe = (o, js) => (varianteDe(o) === "individual" ? null : Object.fromEntries(js.map((j, i) => [j.uid, EQUIPOS[i % 2]])));

  /* ¿Es un golpe bien formado? (La red puede traer cualquier cosa.) `r` es el reloj del mundo; no se llama `k`
     porque la sala usa `k` para la llave de cada jugada y lo pisaría. */
  const tiroValido = j =>
    [j.dx, j.dy, j.f, j.r].every(v => typeof v === "number" && isFinite(v)) &&
    j.f >= 0 &&
    j.f <= 1 &&
    Math.abs(largo(j.dx, j.dy) - 1) < 0.01 &&
    Number.isInteger(j.r) &&
    j.r >= 0 &&
    j.r < 2147483648 &&
    (j.p == null || esPoder(j.p));

  /* ¿Es una trampa bien formada? A un rival: `a`, el número de su bola. Obstáculo: `x`, `y` y el hoyo `h`. */
  const trampaValida = j =>
    esTrampa(j.p) &&
    (TRAMPAS[j.p].pone
      ? [j.x, j.y].every(v => typeof v === "number" && isFinite(v) && Math.abs(v) < 1000) && Number.isInteger(j.h) && j.h >= 0 && j.h < 9
      : Number.isInteger(j.a) && j.a >= 0 && j.a < 8);

  /* Memoria de golpes ya simulados (caben 1.400: la partida más larga posible, 8 jugadores × 9 hoyos × 13 golpes, son 936): la llave es todo lo que pasó antes, así repintar la sala no vuelve a simular la partida. */
  const memoria = new Map();
  function huella(h, s) {
    let a = h[0],
      b = h[1];
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 16777619);
      b = Math.imul(b + c, 2654435761) ^ (b >>> 13);
    }
    return [a >>> 0, b >>> 0];
  }

  /* En línea el instante del golpe (`r`) tiene que calzar con la hora en que se escribió (`at`):
     si no, un cliente tramposo elegiría cuándo está abierto el molino. Se perdonan 12 s de atraso visual. */
  const VUELTA = 207360000; // el reloj del mundo da la vuelta cada 10 días
  const aTiempo = (r, at) => {
    const d = Math.abs((Math.floor((at * HZ) / 1000) % VUELTA) - r);
    return Math.min(d, VUELTA - d) <= 12 * HZ;
  };

  /* Pasa el registro entero y devuelve cómo va la partida. `js` son los jugadores en orden de asiento. */
  function reducir(jugadas, js, o) {
    o = o || {};
    const variante = varianteDe(o),
      dif = dificultadDe(o),
      pista = o.pista || recorrido(o),
      equipos = equiposDe(o, js),
      fuera = {};
    /* una «bola» es quien juega: una por persona, o una por equipo en golpes alternados */
    const bolas =
      variante === "alterno"
        ? EQUIPOS.map(e => ({ id: e, eq: e, uids: js.filter(j => equipos[j.uid] === e).map(j => j.uid), va: 0 }))
        : js.map(j => ({ id: j.uid, eq: equipos ? equipos[j.uid] : "", uids: [j.uid], va: 0 }));
    const est = {
      fase: "jugando",
      variante,
      dificultad: dif,
      equipos,
      pista,
      h: 0,
      turno: "",
      bolaT: 0,
      bolas,
      fuera,
      ganador: null,
      motivo: "",
      movs: 0,
      ultimo: null,
      tarjeta: bolas.map(() => []),
      golpes: bolas.map(() => 0),
      estrellas: bolas.map(() => 0),
      bolsa: bolas.map(() => []), // los poderes guardados de cada bola; pasan de un hoyo a otro
      malas: bolas.map(() => []), // y las trampas
      cae: bolas.map(() => ""), // la trampa que le espera a cada bola en su próximo turno (una como mucho)
      pesa: "", // la que sufre ahora la bola del turno
      obst: [], // obstáculos puestos: valen para los golpes `a` ≤ movs < `z`
      lanzadas: [], // todo lo lanzado, en orden: la pantalla lo anuncia
      stats: Object.fromEntries(
        js.map(j => [j.uid, { golpes: 0, unos: 0, birdies: 0, agua: 0, estrellas: 0, choques: 0, rieles: 0, topes: 0, lejos: 0 }])
      ),
      desde: 0,
      campo: campoDe(o),
      piel: {}
    };
    let H, mundo, fis;
    const vivos = b => b.uids.filter(u => !fuera[u]);
    const abre = () => {
      H = prepara(est.pista[est.h][0], est.pista[est.h][1]);
      mundo = { b: {}, e: -1, p: {} };
      if (bolas.length < 2) H.poderes.forEach((q, i) => esTrampa(q.p) && (mundo.p[i + ",0"] = 1)); // sin rivales no hay trampas
      est.obst = [];
      refresca();
      fis = bolas.map(() => bola(H.tee[0], H.tee[1], H.tz));
      est.golpes = bolas.map(() => 0);
    };
    /* Los obstáculos que están en pie para el golpe que viene; `u`: cuántos golpes les quedan. */
    const refresca = () => {
      est.obst = est.obst.filter(o => o.z > est.movs);
      mundo = Object.assign({}, mundo, {
        o: est.obst.filter(o => o.a <= est.movs).map(o => ({ p: o.p, x: o.x, y: o.y, z: o.alt, r: o.r, u: o.z - est.movs }))
      });
    };
    const lista = i => !vivos(bolas[i]).length || fis[i].d || est.golpes[i] >= H.tope; // esa bola ya terminó este hoyo
    const pon = (i, igual) => {
      est.bolaT = i;
      if (!igual) {
        est.pesa = est.cae[i]; // empieza su turno: la trampa que le esperaba le cae ahora
        est.cae[i] = "";
      }
      const b = bolas[i],
        v = b.uids;
      for (let q = 0; q < v.length; q++) {
        const u = v[(b.va + q) % v.length];
        if (!fuera[u]) {
          est.turno = u;
          return;
        }
      }
      est.turno = "";
    };
    const cierra = () => {
      // fin del hoyo: anotar y abrir el siguiente
      bolas.forEach((b, i) => {
        est.tarjeta[i][est.h] = vivos(b).length || est.golpes[i] ? est.golpes[i] || H.tope : H.tope;
      });
      if (est.h + 1 >= est.pista.length) {
        acaba();
        return;
      }
      est.h++;
      abre();
      sale();
    };
    const sale = () => {
      const n = bolas.length,
        d = est.h % n;
      for (let q = 0; q < n; q++)
        if (!lista((d + q) % n)) {
          pon((d + q) % n);
          return;
        }
      acaba();
    };
    const sigue = i => {
      const n = bolas.length;
      for (let q = 1; q <= n; q++)
        if (!lista((i + q) % n)) {
          pon((i + q) % n);
          return;
        }
      cierra();
    };
    const acaba = () => {
      est.fase = "fin";
      est.turno = "";
      const m = marcador(est),
        a = m[0],
        b = m[1];
      if (b && a.total === b.total && a.estrellas === b.estrellas) {
        est.ganador = "";
        est.motivo = "empate";
        est.empatados = m.filter(x => x.total === a.total && x.estrellas === a.estrellas).map(x => x.id);
      } else {
        est.ganador = equipos ? "eq:" + a.id : a.id;
        est.motivo = b && a.total === b.total ? "golfestrellas" : "golpes";
      }
    };
    abre();
    sale();
    let hu = huella([2166136261, 97], JSON.stringify([variante, dif, est.pista, js.map(j => j.uid)])),
      ult = 0;
    for (const j of jugadas) {
      if (est.fase === "fin") break;
      const at = Number(j.at) || 0;
      if (j.t === "arranca") {
        if (!est.desde && !est.movs) est.desde = at;
        continue;
      } // marca la hora de salida del primer reloj
      if (!est.stats[j.uid] || fuera[j.uid]) continue;
      if (j.t === "piel") {
        if (Number.isInteger(j.n) && j.n >= 0 && j.n < 32) est.piel[j.uid] = j.n;
        continue;
      }
      if (j.t === "abandona") {
        fuera[j.uid] = true;
        hu = huella(hu, "x" + j.uid);
        const quedan = equipos
          ? EQUIPOS.filter(e => js.some(q => equipos[q.uid] === e && !fuera[q.uid]))
          : js.filter(q => !fuera[q.uid]).map(q => q.uid);
        if (quedan.length <= 1 && js.length > 1) {
          est.fase = "fin";
          est.turno = "";
          est.motivo = "abandono";
          est.ganador = quedan.length ? (equipos ? "eq:" + quedan[0] : quedan[0]) : "";
          continue;
        }
        if (!quedan.length) {
          est.fase = "fin";
          est.turno = "";
          est.motivo = "abandono";
          est.ganador = "";
          continue;
        }
        if (est.turno === j.uid) {
          if (vivos(bolas[est.bolaT]).length) pon(est.bolaT, true);
          else sigue(est.bolaT);
        }
        continue;
      }
      if (j.t === "tarde") {
        // se le acabó el reloj: pierde el golpe
        if (j.n !== est.movs || !est.desde || at - est.desde < RELOJ * 1000) continue;
        const i = est.bolaT;
        est.golpes[i]++;
        bolas[i].va++;
        est.movs++;
        est.desde = at + 1500;
        refresca();
        hu = huella(hu, "t" + est.movs);
        est.ultimo = { n: est.movs, tarde: true, bola: i, uid: est.turno, h: est.h };
        sigue(i);
        if (est.h !== est.ultimo.h) est.desde += 11000;
        continue;
      }
      if (j.t === "trampa") {
        if (!trampaValida(j)) continue;
        const i = bolas.findIndex(b => b.uids.includes(j.uid)),
          q = est.malas[i].indexOf(j.p),
          T = TRAMPAS[j.p];
        if (q < 0) continue;
        if (T.pone) {
          if (j.h !== est.h || !puedePoner(H, fis, est.obst, j.p, j.x, j.y)) continue;
          const a = est.movs + 1; // aparece cuando termine el golpe de ahora
          est.obst.push({ p: j.p, x: j.x, y: j.y, r: T.r, alt: suelo0(H, j.x, j.y), a, z: a + Math.max(2, bolas.filter(b => vivos(b).length).length), i });
        } else {
          const r = bolas[j.a];
          if (!r || j.a === i || (r.eq && r.eq === bolas[i].eq) || !vivos(r).length || est.cae[j.a]) continue;
          est.cae[j.a] = j.p;
        }
        est.malas[i].splice(q, 1);
        est.lanzadas.push({ p: j.p, i, uid: j.uid, a: T.pone ? -1 : j.a });
        continue;
      }
      if (j.t !== "tiro" || j.uid !== est.turno || !tiroValido(j) || (o.enLinea && !aTiempo(j.r, at))) continue;
      /* un golpe */
      const i = est.bolaT,
        B = bolas[i],
        t = { dx: j.dx, dy: j.dy, f: j.f, k: j.r, p: est.bolsa[i].includes(j.p) ? j.p : "", d: est.pesa }; // un poder que no se tiene no vale
      hu = huella(hu, JSON.stringify([t.dx, t.dy, t.f, t.k, t.p, t.d, mundo.o]));
      const llave = hu[0] + "." + hu[1] + "." + est.movs;
      const entra = fis.map((b, q) => Object.assign({}, b, { en: b.en && !b.d && vivos(bolas[q]).length > 0 && est.golpes[q] < H.tope })); // solo chocan las que siguen en juego
      let r = memoria.get(llave);
      if (!r) {
        const S = simula(H, entra, mundo, i, t);
        r = { bolas: S.bolas, m: S.m, n: S.n, ev: S.ev.map(e => ({ e: e.e, i: e.i, o: e.o, v: e.v, p: e.p })) };
        if (memoria.size > 1400) memoria.delete(memoria.keys().next().value);
        memoria.set(llave, r);
      }
      const antes = { bolas: fis, m: mundo, golpes: est.golpes.slice() };
      const era = fis.map(b => b.d),
        enCampo = fis.map((b, q) => b.en || q === i);
      fis = r.bolas.map((b, q) => Object.assign({}, b, { en: enCampo[q] }));
      mundo = { b: Object.assign({}, r.m.b), e: r.m.e, p: Object.assign({}, r.m.p) };
      est.golpes = est.golpes.slice();
      est.golpes[i]++;
      const st = est.stats[j.uid];
      st.golpes++;
      est.bolsa = est.bolsa.map(l => l.slice());
      if (t.p) est.bolsa[i].splice(est.bolsa[i].indexOf(t.p), 1);
      for (const e of r.ev)
        if (e.e === "poder") {
          const l = (esPoder(e.p) ? est.bolsa : est.malas)[e.i];
          l.push(e.p);
          if (l.length > BOLSA) l.shift(); // bolsa llena: sale el más antiguo
        }
      if (fis[i].out) {
        est.golpes[i] = Math.min(H.tope, est.golpes[i] + 1);
        st.agua++;
      } // agua: un golpe de castigo
      if (mundo.e >= 0 && antes.m.e < 0) {
        est.estrellas[mundo.e]++;
        if (mundo.e === i) st.estrellas++;
      }
      for (const e of r.ev) {
        if (e.e === "bola") {
          st.choques++;
        } else if (e.e === "riel" && e.i === i) st.rieles++;
        else if (e.e === "tope" && e.i === i) st.topes++;
      }
      if (fis[i].d && !era[i]) {
        if (est.golpes[i] === 1) st.unos++;
        if (est.golpes[i] < H.par) st.birdies++;
        const dx = H.hoyo[0] - antes.bolas[i].x,
          dy = H.hoyo[1] - antes.bolas[i].y,
          d = largo(dx, dy);
        if (d > st.lejos) st.lejos = d;
      }
      est.movs++;
      B.va++;
      refresca();
      est.ultimo = {
        n: est.movs,
        uid: j.uid,
        bola: i,
        h: est.h,
        tiro: t,
        antes,
        entra,
        par: H.par,
        bolas: fis,
        m: mundo,
        dura: r.n,
        golpes: est.golpes.slice()
      };
      est.desde = (at || ult) + Math.round((r.n / HZ) * 1000) + 1500;
      ult = at;
      const h = est.h;
      sigue(i);
      if (est.h !== h) est.desde += 11000; // en el cambio de hoyo hay marcador y paseo de cámara
    }
    est.fis = fis;
    est.mundo = mundo;
    est.H = { campo: H.campo, idx: H.idx };
    est.marcador = marcador(est);
    est.menosGana = true; // en el golf gana quien suma menos
    est.puntos = Object.fromEntries(
      js.map(q => {
        const f = est.marcador.find(x => x.uids.includes(q.uid));
        return [q.uid, f ? f.total : 0];
      })
    );
    return est;
  }

  /* La tabla, del mejor al peor. En «mejor bola» cuenta, hoyo a hoyo, el mejor de cada equipo. */
  function marcador(est) {
    const n = est.pista.length,
      filas = [];
    const par = i => prepara(est.pista[i][0], est.pista[i][1]).par;
    if (est.variante === "mejor") {
      for (const e of EQUIPOS) {
        const ix = est.bolas.map((b, i) => i).filter(i => est.bolas[i].eq === e),
          hoyos = [];
        for (let h = 0; h < n; h++) {
          const l = ix.map(i => est.tarjeta[i][h]).filter(v => v != null);
          if (l.length) hoyos[h] = Math.min(...l);
        }
        filas.push({
          id: e,
          eq: e,
          uids: ix.flatMap(i => est.bolas[i].uids),
          hoyos,
          estrellas: ix.reduce((a, i) => a + est.estrellas[i], 0)
        });
      }
    } else
      est.bolas.forEach((b, i) =>
        filas.push({ id: b.id, eq: b.eq, uids: b.uids, hoyos: est.tarjeta[i].slice(), estrellas: est.estrellas[i], i })
      );
    for (const f of filas) {
      f.total = f.hoyos.reduce((a, b) => a + (b || 0), 0);
      f.par = f.hoyos.reduce((a, b, h) => a + (b != null ? b - par(h) : 0), 0);
      f.va = f.uids.some(u => !est.fuera[u]);
    }
    return filas.sort((a, b) => b.va - a.va || a.total - b.total || b.estrellas - a.estrellas);
  }
  const progreso = est => (est && est.pista ? est.h / est.pista.length : 0);

  return {
    K,
    HZ,
    DT,
    ROCE,
    sen,
    cos,
    rng,
    dentro,
    camino,
    redondea,
    circulo,
    forma,
    area,
    cerca,
    relieve,
    prepara,
    suelo0,
    suelo,
    superficie,
    movil,
    esMovil,
    prendida,
    sopla,
    bola,
    nuevaSim,
    golpea,
    paso,
    arranca,
    simula,
    copia,
    reducir,
    marcador,
    recorrido,
    semillaFresca,
    largosDe,
    nivelDe,
    progreso,
    equiposDe,
    varianteDe,
    campoDe,
    dificultadDe,
    DIFICULTADES,
    VARIANTES,
    LARGOS,
    RELOJ,
    EQUIPOS,
    tiroValido,
    PODERES,
    TRAMPAS,
    radioCon,
    puedePoner,
    trampaValida,
    BOLSA,
    relojDe,
    CAMPOS: C.CAMPOS
  };
});
