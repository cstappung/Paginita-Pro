/* Tetris Club — VS Bots: tú contra tres bots, todos contra todos.

   Es el modo «sala» de Tetris pero sin nadie más: cuatro pozos en el mismo
   navegador, la basura que limpia cada uno cae sobre otro vivo elegido al
   azar, y gana el último en pie. Lo que compite en la clasificación es el
   tiempo que tardas en dejar fuera a los tres bots, una tabla por
   dificultad (`club-tetris-bots-<dif>`).

   Todo es determinista para que la prueba del Club se pueda rehacer
   (docs/antitrampas/tetris.md): los cuatro pozos avanzan juntos en los
   mismos pasos de `TM.PASO` ms que la partida en solitario, los bots
   deciden con su propio generador sembrado desde la semilla de la partida
   y con aritmética entera (nada de `Math.pow` ni de flotantes que puedan
   variar entre motores de JS), y a quién le cae cada ataque también sale
   de un generador sembrado. Así la prueba sigue siendo la semilla más las
   jugadas de la persona: el verificador vuelve a jugar a los bots y tiene
   que llegar al mismo final, al mismo paso.

   UMD como el motor: lo cargan el juego (script suelto), el verificador
   (esbuild) y las pruebas de Node. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./motor.js"));
  else raiz.TetrisVS = fabrica(raiz.TetrisMotor);
})(typeof globalThis !== "undefined" ? globalThis : this, function (TM) {
  "use strict";
  const W = TM.W, H = TM.H, OCULTAS = TM.OCULTAS, PASO = TM.PASO;
  const RIVALES = 3;
  /* Como la sala: el nivel sube cada 30 s, así que ninguna partida es
     eterna (al nivel 20 la pieza ya cae de golpe). */
  const SUBE_CADA = 30000;
  /* Lo más que viaja en un ataque, como en la sala. */
  const ATAQUE_MAX = 12;
  const DIFS = ["facil", "medio", "dificil"];
  const NOMBRE_DIF = { facil: "Fácil", medio: "Medio", dificil: "Difícil" };
  const NOMBRES = ["Píxel", "Turbo", "Glitch"];

  /* ======== Versión 1 (pruebas `v:1`, hasta noviembre de 2026) ========
     Los bots de antes, tal cual: solo sirven para rehacer las pruebas de los
     récords que ya están guardados. No tocar: cualquier cambio aquí cambia
     el final de esas partidas y dejan de verificar. */
  /* Cómo juega un bot de cada dificultad, en pasos de 10 ms:
     - `piensa`: lo que tarda en empezar a mover una pieza nueva [mín, máx];
     - `cada`: pasos entre una acción y la siguiente (mover, girar, soltar);
     - `error`: probabilidad (en milésimas) de no elegir la mejor jugada,
       sino una cualquiera de las `top` mejores; `torpe`, la de tirar la
       pieza en un sitio cualquiera que quepa;
     - `rapido`: lo menos que llega a tardar [en pensar, entre acciones]
       cuando la gravedad aprieta;
     - `guarda`: si usa la reserva.
     Da, más o menos, 0,6 · 1,1 · 2 piezas por segundo. */
  const PERFIL_V1 = {
    facil: { piensa: [95, 135], cada: 14, rapido: [40, 8], error: 300, top: 6, torpe: 60, guarda: false },
    medio: { piensa: [45, 70], cada: 8, rapido: [18, 4], error: 120, top: 3, torpe: 0, guarda: true },
    dificil: { piensa: [22, 34], cada: 5, rapido: [9, 3], error: 0, top: 1, torpe: 0, guarda: true }
  };

  const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const milesima = r => Math.floor(r() * 1000);
  /* La semilla de cada pozo rival: otra bolsa para cada bot, así no juegan
     los tres la misma partida en paralelo. */
  const semillaPozo = (base, i) => i ? (Math.imul(base ^ 0x2545f491, 0x9e3779b1 + 2 * i) ^ (i * 0x632be5ab)) >>> 0 || 1 : base;

  /* ---------- la cabeza del bot ---------- */
  /* Puntúa un pozo después de fijar `celdas`: enteros, con los pesos de la
     IA clásica de Yiyuan Lee (altura total, líneas, huecos, rugosidad) ×100.
     Se probó premiar el ataque (dejar un pozo para el Tetris): con una sola
     pieza de vista el bot se enterraba solo y mandaba menos. La dificultad
     está en la velocidad y en los errores, no en la cabeza. */
  function puntuaV1(oc, celdas) {
    const b = oc.slice();
    let arriba = true;
    for (const [x, y] of celdas) { if (y >= 0) b[y * W + x] = 1; if (y >= OCULTAS) arriba = false; }
    if (arriba) return -1e9;
    let n = 0;
    const filas = [];
    for (let y = 0; y < H; y++) {
      let llena = true;
      for (let x = 0; x < W; x++) if (!b[y * W + x]) { llena = false; break; }
      if (llena) n++; else filas.push(y);
    }
    /* Con las filas llenas fuera, la altura y los huecos de lo que queda. */
    const off = H - filas.length;
    let alto = 0, huecos = 0, rugoso = 0, maximo = 0, antes = -1;
    for (let x = 0; x < W; x++) {
      let h = 0, visto = false, hx = 0;
      for (let j = 0; j < filas.length; j++) {
        const c = b[filas[j] * W + x];
        if (c && !visto) { visto = true; h = H - (j + off); }
        else if (!c && visto) hx++;
      }
      alto += h; huecos += hx;
      if (h > maximo) maximo = h;
      if (antes >= 0) rugoso += Math.abs(h - antes);
      antes = h;
    }
    /* Arriba del todo, lo que importa es no morir. */
    let p = -51 * alto + 76 * n - 36 * huecos - 18 * rugoso;
    if (maximo > H - 6) p -= 400 * (maximo - (H - 6));
    return p;
  }
  const ocupacion = s => { const oc = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) oc[i] = s.pozo[i] ? 1 : 0; return oc; };
  /* Todas las jugadas de la pieza `t` que se pueden alcanzar desde donde
     nace deslizándola arriba: {r, x, p (puntos)}. */
  function jugadasV1(s, oc, t, y0) {
    const r0 = [];
    const x0 = t === "O" ? 4 : 3;
    const giros = t === "O" ? 1 : 4;
    for (let r = 0; r < giros; r++) {
      if (!TM.cabe(s, { t, r, x: x0, y: y0 })) continue;
      for (const dir of [-1, 1]) {
        for (let x = dir < 0 ? x0 : x0 + 1; ; x += dir) {
          const q = { t, r, x, y: y0 };
          if (!TM.cabe(s, q)) break;
          while (TM.cabe(s, { t, r, x, y: q.y + 1 })) q.y++;
          r0.push({ r, x, p: puntuaV1(oc, TM.celdas(q)) });
        }
      }
    }
    return r0;
  }
  /* Elige la jugada de la pieza nueva. Mira la pieza en juego y, si el bot
     usa la reserva, la que saldría al guardar. */
  function decideV1(b, s) {
    const perfil = b.perfil, oc = ocupacion(s);
    let ops = jugadasV1(s, oc, s.p.t, s.p.y).map(o => Object.assign(o, { g: false }));
    if (perfil.guarda && s.puedeGuardar) {
      const otra = s.guardada || s.cola[0];
      if (otra && otra !== s.p.t) {
        const y0 = TM.cabe(s, { t: otra, r: 0, x: otra === "O" ? 4 : 3, y: 1 }) ? 1 : 0;
        ops = ops.concat(jugadasV1(s, oc, otra, y0).map(o => Object.assign(o, { g: true })));
      }
    }
    if (!ops.length) return null;
    /* Orden estable: a igual puntuación, la que se generó antes. */
    ops = ops.map((o, i) => [o, i]).sort((a, c) => c[0].p - a[0].p || a[1] - c[1]).map(a => a[0]);
    const tira = milesima(b.rng);
    if (perfil.torpe && tira < perfil.torpe) return ops[Math.floor(b.rng() * ops.length)];
    if (perfil.error && tira < perfil.error + perfil.torpe) return ops[Math.floor(b.rng() * Math.min(perfil.top, ops.length))];
    return ops[0];
  }
  function crearBotV1(dif, semilla) {
    return { perfil: PERFIL_V1[dif], rng: TM.rng(semilla), piezas: -1, plan: null, espera: 0, cada: 1, guardo: false };
  }
  /* Un paso del bot: si la pieza es nueva, la piensa; si no, hace la
     siguiente acción de su plan cuando toca. */
  function pasoBotV1(b, s) {
    if (s.fin || !s.p) return;
    if (b.piezas !== s.piezas) {
      b.piezas = s.piezas;
      b.plan = decideV1(b, s);
      b.guardo = false;
      /* Con la gravedad alta el bot se apura, como una persona: no deja
         caer la pieza más de unas filas mientras piensa, ni una entera
         entre acción y acción. Pero hasta un tope (`rapido`): el difícil no
         se vuelve una máquina perfecta en el nivel 20. */
      const g = Math.floor(TM.gravedad(s.nivel) / PASO);
      b.espera = Math.max(b.perfil.rapido[0], Math.min(entre(b.rng, b.perfil.piensa[0], b.perfil.piensa[1]), 3 * g));
      b.cada = Math.max(b.perfil.rapido[1], Math.min(b.perfil.cada, g));
    }
    if (b.espera > 0) { b.espera--; return; }
    b.espera = b.cada;
    const pl = b.plan;
    if (!pl) { TM.caer(s); return; }
    if (pl.g && !b.guardo) {
      b.guardo = true;
      if (!TM.guardar(s)) pl.g = false;
      return;
    }
    if (s.p.r !== pl.r) {
      const dir = ((pl.r - s.p.r + 4) % 4) === 3 ? -1 : 1;
      if (!TM.rotar(s, dir)) pl.r = s.p.r;
      return;
    }
    if (s.p.x !== pl.x) {
      if (!TM.mover(s, pl.x < s.p.x ? -1 : 1)) pl.x = s.p.x;
      return;
    }
    TM.caer(s);
  }

  /* ---------- la partida: cuatro pozos a la vez ---------- */
  /* `pozos[0]` es el tuyo; 1–3, los bots. `paso()` avanza un paso de todos
     (las acciones de la persona ya aplicadas a `pozos[0]` por quien llama),
     reparte la basura y anota quién cayó. `ataques` y `caidas` se acumulan
     para el dibujo, que los vacía cuando quiere: no deciden nada. */
  function mundoV1(cuenta, sal, dif) {
    const base = TM.semillaDe(cuenta, sal);
    const pozos = [], bots = [null];
    for (let i = 0; i <= RIVALES; i++) pozos.push(TM.crear({ semilla: semillaPozo(base, i), nivel: 1, subeCada: SUBE_CADA, soloTiempo: true }));
    for (let i = 1; i <= RIVALES; i++) bots.push(crearBotV1(dif, (base ^ Math.imul(i, 0x27d4eb2d)) >>> 0));
    const rt = TM.rng((base ^ 0xa5a5a5a5) >>> 0);
    const m = {
      pozos, bots, k: 0, fuera: pozos.map(() => -1), enviadas: pozos.map(() => 0), ataques: [], caidas: [],
      vivos: () => pozos.map((p, i) => i).filter(i => m.fuera[i] < 0),
      paso() {
        for (let i = 1; i <= RIVALES; i++) if (m.fuera[i] < 0) pasoBotV1(bots[i], pozos[i]);
        for (let i = 0; i <= RIVALES; i++) if (m.fuera[i] < 0) TM.avanza(pozos[i], PASO);
        /* La basura: de cada pozo que limpió, a otro vivo al azar. */
        for (let i = 0; i <= RIVALES; i++) {
          const s = pozos[i];
          if (s.salida <= 0) continue;
          const n = Math.min(ATAQUE_MAX, s.salida);
          s.salida = 0;
          const blancos = [];
          for (let j = 0; j <= RIVALES; j++) if (j !== i && m.fuera[j] < 0 && !pozos[j].fin) blancos.push(j);
          if (!blancos.length || pozos[i].fin) continue;
          const a = blancos[Math.floor(rt() * blancos.length)];
          TM.recibe(pozos[a], n);
          m.enviadas[i] += n;
          m.ataques.push({ de: i, a, n });
        }
        for (let i = 0; i <= RIVALES; i++) {
          if (i) pozos[i].eventos.length = 0;
          if (m.fuera[i] < 0 && pozos[i].fin) { m.fuera[i] = m.k; m.caidas.push(i); }
        }
        m.k++;
        return terminada(m);
      }
    };
    return m;
  }
  /* ======== fin de la versión 1 ======== */

  /* Pierdes si te sale el pozo por arriba (aunque el último bot caiga en
     el mismo paso); ganas cuando los tres están fuera. */
  function terminada(m) {
    if (m.pozos[0].fin) return { gano: false };
    for (let i = 1; i <= RIVALES; i++) if (m.fuera[i] < 0) return null;
    return { gano: true };
  }
  const derrotados = m => m.fuera.slice(1).filter(k => k >= 0).length;


  /* ======== Versión 2: bots que atacan, se equivocan y eligen a quién ========

     Lo que se le pedía a la versión 1: los bots solo hacían líneas sueltas
     (no mandaban nada), no fallaban nunca y la basura caía sobre un pozo al
     azar, así que nadie sabía a quién atacaba ni quién lo atacaba. Ahora:

     - **Arman para atacar.** Mientras la pila está baja, el bot deja una
       columna libre (su «pozo», en un borde) y apila al lado para meter un
       Tetris; las simples y dobles le cuestan. Cuando la pila sube (o le
       viene mucha basura) cambia a sobrevivir: limpia lo que pueda, porque
       cada pieza que limpia aplaza la basura. Con histéresis, para que no
       cambie de idea en cada pieza. Lo que hizo que la versión 1 se
       enterrara al premiar el Tetris era no tener esta salida.
     - **Se equivocan como una persona.** Se pasan una columna (y a veces se
       dan cuenta y corrigen tras dudar), giran de más y vuelven, eligen la
       segunda mejor, a veces la sueltan con el blando en vez de golpe, se
       distraen, se asustan cuando les llega basura y con la pila arriba se
       apuran y fallan el doble.
     - **Tienen un objetivo.** Cada pozo ataca a uno solo, que se ve en
       pantalla: la persona lo elige (clic en el rival, o la tecla de
       objetivo, que va en la prueba como cualquier jugada); los bots cambian
       cada tanto, prefieren al que está más alto (rematar) y a veces se
       vengan de quien les acaba de pegar. Si el objetivo cae, se pasa al
       siguiente vivo. Quien dio el último golpe a un pozo que cae (en los
       últimos 10 s) se lleva el KO.

     Todo sigue entero y sembrado: la prueba (`v:2`) es otra vez solo la
     semilla y las jugadas de la persona, y `rehace` vuelve a jugar a los
     bots. Cambiar cualquier número de aquí cambia el final de las pruebas
     `v:2`: entonces toca una versión 3 y guardar esta como se guardó la 1.

     Congelada desde la versión 3 (noviembre de 2026): solo rehace las
     pruebas `v:2`. Las herramientas puras del pozo de aquí (`FORMAS`,
     `cabeOc`, `coloca`, `colocaciones`, `nacer`, `alturas`, `alturaMax`,
     `ordena`) las usa también la versión 3: tampoco se tocan. */

  /* Cómo juega cada dificultad. Tiempos en pasos de 10 ms, probabilidades
     en milésimas:
     - `piensa` [mín, máx] antes de mover una pieza nueva; `cada` [mín, máx]
       entre una acción y la siguiente; `rapido`, lo menos que llegan a
       tardar [en pensar, entre acciones] cuando la gravedad aprieta;
     - `mira`: cuántas de sus mejores jugadas vuelve a pensar mirando la
       pieza siguiente (0, ninguna);
     - `ambicion` (0–3) y `umbral`: cuánto le importa el Tetris y hasta qué
       altura de pila sigue armando;
     - `duda`/`top`: elegir una de las `top` mejores en vez de la mejor;
       `torpe`: tirarla en cualquier sitio;
     - `desvio`: pasarse una columna; `corrige`: darse cuenta y volver;
       `sobregiro`: girar de más y deshacer; `blando`: bajarla con el blando
       en vez de soltarla; `distrae`: quedarse pensando un buen rato;
     - `guarda`: usa la reserva; `venganza`: apuntar a quien le pegó;
       `foco` [mín, máx]: cada cuánto se replantea a quién ataca; `remata`
       (0–2): cuánto prefiere al que tiene la pila más alta. El fácil
       reparte al azar: con el que va perdiendo no se ensaña. */
  const PERFIL_V2 = {
    facil: { piensa: [80, 130], cada: [10, 17], rapido: [36, 7], mira: 0, ambicion: 1, umbral: 8, duda: 220, top: 4, torpe: 30,
      desvio: 130, corrige: 420, sobregiro: 70, blando: 350, distrae: 50, guarda: false, venganza: 250, remata: 0, foco: [1100, 2000] },
    medio: { piensa: [42, 72], cada: [6, 11], rapido: [17, 4], mira: 3, ambicion: 2, umbral: 10, duda: 110, top: 3, torpe: 6,
      desvio: 80, corrige: 600, sobregiro: 45, blando: 120, distrae: 25, guarda: true, venganza: 450, remata: 1, foco: [900, 1600] },
    dificil: { piensa: [22, 38], cada: [4, 7], rapido: [9, 3], mira: 6, ambicion: 3, umbral: 12, duda: 30, top: 2, torpe: 0,
      desvio: 28, corrige: 800, sobregiro: 25, blando: 0, distrae: 10, guarda: true, venganza: 600, remata: 2, foco: [700, 1300] }
  };
  /* Lo que vale cada limpieza mientras arma, según la ambición: [simple,
     doble, triple, Tetris]. Una simple «gasta» filas que iban para el
     Tetris; la triple ya ataca. */
  const BONO_ARMA_V2 = [null, [-50, 20, 200, 800], [-100, -40, 150, 1000], [-160, -80, 140, 1500]];
  /* Cuántos pasos cuenta un golpe para el KO, y cuántos se queda un bot
     con un objetivo nuevo antes de poder vengarse (si no, cambia en cada
     golpe y en pantalla no se entiende nada). */
  const KO_PASOS_V2 = 1000, FIRME_PASOS_V2 = 300;

  const FORMAS = {};
  for (const t of TM.PIEZAS) { FORMAS[t] = []; for (let r = 0; r < 4; r++) FORMAS[t].push(TM.celdas({ t, r, x: 0, y: 0 })); }
  function cabeOc(oc, t, r, x, y) {
    const f = FORMAS[t][r];
    for (let i = 0; i < 4; i++) {
      const cx = x + f[i][0], cy = y + f[i][1];
      if (cx < 0 || cx >= W || cy >= H) return false;
      if (cy >= 0 && oc[cy * W + cx]) return false;
    }
    return true;
  }
  /* Fija la pieza en una copia del pozo y quita las filas llenas. */
  function coloca(oc, t, r, x, y) {
    const b = oc.slice(), f = FORMAS[t][r];
    let arriba = true;
    for (let i = 0; i < 4; i++) { const cy = y + f[i][1]; if (cy >= 0) b[cy * W + x + f[i][0]] = 1; if (cy >= OCULTAS) arriba = false; }
    let n = 0, dst = H - 1;
    for (let yy = H - 1; yy >= 0; yy--) {
      let llena = true;
      for (let xx = 0; xx < W; xx++) if (!b[yy * W + xx]) { llena = false; break; }
      if (llena) { n++; continue; }
      if (dst !== yy) for (let xx = 0; xx < W; xx++) b[dst * W + xx] = b[yy * W + xx];
      dst--;
    }
    for (; dst >= 0; dst--) for (let xx = 0; xx < W; xx++) b[dst * W + xx] = 0;
    return { b, n, arriba };
  }
  /* Las colocaciones de `t` que se alcanzan girándola donde nace y
     deslizándola a la altura `y0`: {r, x, y}. */
  function colocaciones(oc, t, y0) {
    const r0 = [], x0 = t === "O" ? 4 : 3, giros = t === "O" ? 1 : 4;
    for (let r = 0; r < giros; r++) {
      if (!cabeOc(oc, t, r, x0, y0)) continue;
      for (const dir of [-1, 1]) {
        for (let x = dir < 0 ? x0 : x0 + 1; cabeOc(oc, t, r, x, y0); x += dir) {
          let y = y0;
          while (cabeOc(oc, t, r, x, y + 1)) y++;
          r0.push({ r, x, y });
        }
      }
    }
    return r0;
  }
  const nacer = (oc, t) => cabeOc(oc, t, 0, t === "O" ? 4 : 3, 1) ? 1 : 0;
  function alturas(b) {
    const h = new Array(W).fill(0);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (b[y * W + x]) { h[x] = H - y; break; }
    return h;
  }
  /* Lo que vale un pozo ya colocado, en enteros. `e.pozo` es la columna
     que se deja libre al armar (−1 al sobrevivir). */
  function valoraV2(b, e) {
    const h = alturas(b);
    let huecos = 0, cubiertas = 0, filasHueco = 0, maximo = 0;
    for (let x = 0; x < W; x++) {
      if (h[x] > maximo) maximo = h[x];
      let encima = 0;
      for (let y = H - h[x]; y < H; y++) {
        if (b[y * W + x]) encima++;
        else { huecos++; cubiertas += encima; }
      }
    }
    for (let y = 0; y < H; y++) {
      let lleno = false, hueco = false;
      for (let x = 0; x < W; x++) {
        if (b[y * W + x]) lleno = true;
        else if (H - y <= h[x]) hueco = true;
      }
      if (lleno && hueco) filasHueco++;
    }
    const c = e.pozo;
    let alto = 0, rugoso = 0, zanjas = 0, antes = -1;
    for (let x = 0; x < W; x++) {
      if (x === c) continue;
      alto += h[x];
      if (antes >= 0) rugoso += Math.abs(h[x] - antes);
      antes = h[x];
      /* Una zanja de una columna (que no es el pozo) pide una I. */
      const iz = x === 0 || x - 1 === c && x - 1 === 0 ? 99 : x - 1 === c ? (x - 2 >= 0 ? h[x - 2] : 99) : h[x - 1];
      const de = x === W - 1 || x + 1 === c && x + 1 === W - 1 ? 99 : x + 1 === c ? (x + 2 < W ? h[x + 2] : 99) : h[x + 1];
      const d = Math.min(iz, de) - h[x];
      if (d >= 3) zanjas += d - 2;
    }
    if (c < 0) {
      let p = -51 * alto - 360 * huecos - 100 * filasHueco - 10 * cubiertas - 18 * rugoso - 90 * zanjas;
      if (maximo > 14) p -= 420 * (maximo - 14);
      return p;
    }
    /* Armando: filas listas para el Tetris (todo lleno menos el pozo). */
    let listas = 0;
    for (let y = H - 1; y >= 0; y--) {
      if (b[y * W + c]) break;
      let llena = true;
      for (let x = 0; x < W; x++) if (x !== c && !b[y * W + x]) { llena = false; break; }
      if (!llena) break;
      listas++;
    }
    let p = -7 * alto - 330 * huecos - 150 * filasHueco - 18 * cubiertas - 22 * rugoso - 120 * zanjas - 45 * h[c] + 55 * Math.min(4, listas);
    if (maximo > e.umbral + 2) p -= 260 * (maximo - e.umbral - 2);
    return p;
  }
  function bonoV2(n, e) {
    if (!n) return 0;
    if (e.pozo < 0) return 130 * n + (n === 4 ? 250 : 0);
    return BONO_ARMA_V2[e.ambicion][n - 1];
  }
  /* Todas las jugadas de `t` sobre `oc`, con su valor. */
  function evaluaV2(oc, t, y0, e) {
    return colocaciones(oc, t, y0).map(q => {
      const c = coloca(oc, t, q.r, q.x, q.y);
      return { r: q.r, x: q.x, y: q.y, b: c.b, n: c.n, p: c.arriba ? -1e9 : bonoV2(c.n, e) + valoraV2(c.b, e) };
    });
  }
  const alturaMax = oc => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (oc[y * W + x]) return H - y; return 0; };
  /* Arma o sobrevive, con histéresis: deja de armar pasando el umbral (o
     con mucha basura encima) y vuelve tres filas más abajo. */
  function estrategiaV2(b, s, oc) {
    const pf = b.perfil, alto = alturaMax(oc), pend = TM.pendiente(s);
    b.alto = alto;
    if (!pf.ambicion) b.arma = false;
    else if (b.arma) { if (alto > pf.umbral || alto + pend > pf.umbral + 3) b.arma = false; }
    else if (alto <= pf.umbral - 3 && alto + pend <= pf.umbral) b.arma = true;
    return { pozo: b.arma ? b.pozo : -1, ambicion: pf.ambicion, umbral: pf.umbral };
  }
  const ordena = ops => ops.map((o, i) => [o, i]).sort((a, c) => c[0].p - a[0].p || a[1] - c[1]).map(a => a[0]);
  /* Elige la jugada de la pieza nueva (y si guardarla). */
  function decideV2(b, s) {
    const pf = b.perfil, oc = ocupacion(s), e = estrategiaV2(b, s, oc);
    let ops = evaluaV2(oc, s.p.t, s.p.y, e).map(o => Object.assign(o, { g: false }));
    if (pf.guarda && s.puedeGuardar) {
      const otra = s.guardada || s.cola[0];
      if (otra && otra !== s.p.t) ops = ops.concat(evaluaV2(oc, otra, nacer(oc, otra), e).map(o => Object.assign(o, { g: true })));
    }
    if (!ops.length) return null;
    ops = ordena(ops);
    /* Mirar la pieza siguiente con las mejores: el valor pasa a ser lo que
       limpia esta más lo mejor que deja la siguiente. */
    if (pf.mira) {
      const k = Math.min(pf.mira, ops.length), top = ops.slice(0, k);
      for (const o of top) {
        if (o.p <= -1e8) continue;
        const sig = o.g ? (s.guardada ? s.cola[0] : s.cola[1]) : s.cola[0];
        let mejor = -1e9;
        if (sig) for (const q of evaluaV2(o.b, sig, nacer(o.b, sig), e)) if (q.p > mejor) mejor = q.p;
        o.p = bonoV2(o.n, e) + (mejor <= -1e8 ? valoraV2(o.b, e) - 5000 : mejor);
      }
      ops = ordena(top).concat(ops.slice(k));
    }
    /* Con la pila arriba se apura y se equivoca el doble. */
    const pan = b.alto > 13 ? 2 : 1;
    const tira = milesima(b.rng);
    if (pf.torpe && tira < pf.torpe * pan) return ops[Math.floor(b.rng() * ops.length)];
    if (pf.duda && tira < (pf.torpe + pf.duda) * pan) return ops[Math.floor(b.rng() * Math.min(pf.top, ops.length))];
    return ops[0];
  }
  function crearBotV2(dif, semilla) {
    const b = { perfil: PERFIL_V2[dif], rng: TM.rng(semilla), piezas: -1, plan: null, metas: [], espera: 0, guardo: false,
      suave: false, susto: 0, arma: true, alto: 0, pozo: 0, foco: 0 };
    /* Su columna para el Tetris: un borde, el que le toque. */
    b.pozo = b.rng() < 0.5 ? 0 : W - 1;
    return b;
  }
  /* Arma lo que va a hacer la mano con la jugada elegida: una lista de
     metas {r, x, pausa} (girar y mover hasta ahí, esperar `pausa`), y al
     final soltar (de golpe o con el blando). Aquí entran los errores. */
  function planificaV2(b, s, op) {
    const pf = b.perfil, pan = b.alto > 13 ? 2 : 1, metas = [];
    const t = op.g ? (s.guardada || s.cola[0]) : s.p.t;
    let fin = op.x;
    if (t !== "O" && milesima(b.rng) < pf.sobregiro) metas.push({ r: (op.r + (b.rng() < 0.5 ? 1 : 3)) % 4, x: null, pausa: entre(b.rng, 3, 10) });
    if (milesima(b.rng) < pf.desvio * pan) {
      const dx = b.rng() < 0.5 ? -1 : 1, oc = ocupacion(s);
      let x2 = op.x + dx;
      if (!cabeOc(oc, t, op.r, x2, op.y)) x2 = op.x - dx;
      if (cabeOc(oc, t, op.r, x2, op.y)) {
        if (milesima(b.rng) < pf.corrige) metas.push({ r: op.r, x: x2, pausa: entre(b.rng, 8, 26) });
        else fin = x2;
      }
    }
    metas.push({ r: op.r, x: fin, pausa: 0 });
    b.metas = metas;
    b.suave = milesima(b.rng) < pf.blando;
  }
  /* Un paso del bot. */
  function pasoBotV2(b, s) {
    if (s.fin || !s.p) return;
    const pf = b.perfil;
    const g = Math.floor(TM.gravedad(s.nivel) / PASO);
    if (b.piezas !== s.piezas) {
      b.piezas = s.piezas;
      s.blando = false;
      b.guardo = false;
      b.plan = decideV2(b, s);
      if (b.plan) planificaV2(b, s, b.plan); else b.metas = [];
      let piensa = entre(b.rng, pf.piensa[0], pf.piensa[1]);
      if (b.alto > 13) piensa = Math.floor(piensa * 2 / 3);
      /* Distraerse solo cuando la pieza cae despacio: a nivel alto nadie
         se queda mirando. */
      if (g >= 40 && milesima(b.rng) < pf.distrae) piensa += entre(b.rng, 40, 110);
      piensa += b.susto; b.susto = 0;
      b.espera = Math.max(pf.rapido[0], Math.min(piensa, 3 * g));
    }
    if (b.espera > 0) { b.espera--; return; }
    const accion = () => { b.espera = Math.max(pf.rapido[1], Math.min(entre(b.rng, pf.cada[0], pf.cada[1]), g)); };
    const pl = b.plan;
    if (!pl) { TM.caer(s); return; }
    if (pl.g && !b.guardo) {
      b.guardo = true;
      if (!TM.guardar(s)) pl.g = false;
      accion();
      return;
    }
    const meta = b.metas[0];
    if (meta) {
      if (s.p.r !== meta.r) {
        const dir = ((meta.r - s.p.r + 4) % 4) === 3 ? -1 : 1;
        if (!TM.rotar(s, dir)) meta.r = s.p.r;
        accion();
        return;
      }
      if (meta.x !== null && s.p.x !== meta.x) {
        if (!TM.mover(s, meta.x < s.p.x ? -1 : 1)) meta.x = s.p.x;
        accion();
        return;
      }
      b.metas.shift();
      if (meta.pausa) b.espera = meta.pausa; else accion();
      return;
    }
    if (b.suave) { s.blando = true; return; }
    TM.caer(s);
  }

  /* ---------- la partida: cuatro pozos a la vez ---------- */
  /* `pozos[0]` es el tuyo; 1–3, los bots. `objetivo[i]` es a quién ataca
     cada uno. `ataques` ({de, a, n}), `caidas` (i), `cambios` ({de, a}:
     alguien cambió de objetivo) y `kos` ({de, a}) se acumulan para el
     dibujo, que los vacía cuando quiere: no deciden nada. */
  function mundoV2(cuenta, sal, dif) {
    const base = TM.semillaDe(cuenta, sal);
    const pozos = [], bots = [null];
    for (let i = 0; i <= RIVALES; i++) pozos.push(TM.crear({ semilla: semillaPozo(base, i), nivel: 1, subeCada: SUBE_CADA, soloTiempo: true }));
    for (let i = 1; i <= RIVALES; i++) bots.push(crearBotV2(dif, (base ^ Math.imul(i, 0x27d4eb2d) ^ 0x51ed270b) >>> 0));
    const rt = TM.rng((base ^ 0x5bd1e995) >>> 0);
    const pf = PERFIL_V2[dif];
    const vivo = j => m.fuera[j] < 0 && !pozos[j].fin;
    const alto = j => alturaMax(pozos[j].pozo.map(c => c ? 1 : 0));
    /* A quién apunta un bot: cualquiera vivo, con más peso el que está más
       alto (rematar, según `remata`), y menos el que ya tenía (cambiar de
       aires). */
    function elige(i) {
      const ops = [];
      let suma = 0;
      for (let j = 0; j <= RIVALES; j++) {
        if (j === i || !vivo(j)) continue;
        let w = 10 + (alto(j) * pf.remata >> 1);
        if (j === m.objetivo[i]) w = w >> 1;
        ops.push([j, w]); suma += w;
      }
      if (!ops.length) return;
      let t = Math.floor(rt() * suma);
      for (const [j, w] of ops) { if (t < w) { m.apunta(i, j); return; } t -= w; }
    }
    const m = {
      pozos, bots, k: 0, fuera: pozos.map(() => -1), enviadas: pozos.map(() => 0), ataques: [], caidas: [], cambios: [], kos: [],
      objetivo: pozos.map(() => -1), desde: pozos.map(() => -FIRME_PASOS_V2), golpe: pozos.map(() => -1), golpeK: pozos.map(() => -1), ko: pozos.map(() => 0), verdugo: pozos.map(() => -1),
      vivos: () => pozos.map((p, i) => i).filter(i => m.fuera[i] < 0),
      /* `i` pasa a atacar a `j`. Falso si no cambia nada. */
      apunta(i, j) {
        if (!(j >= 0 && j <= RIVALES) || j === i || !vivo(j) || m.objetivo[i] === j) return false;
        m.objetivo[i] = j; m.desde[i] = m.k; m.cambios.push({ de: i, a: j });
        return true;
      },
      /* El siguiente vivo después del objetivo actual (la tecla de objetivo). */
      cicla(i) {
        for (let d = 1; d <= RIVALES; d++) {
          const j = ((m.objetivo[i] < 0 ? i : m.objetivo[i]) + d) % (RIVALES + 1);
          if (j !== i && vivo(j)) return m.apunta(i, j);
        }
        return false;
      },
      paso() {
        for (let i = 1; i <= RIVALES; i++) if (m.fuera[i] < 0) pasoBotV2(bots[i], pozos[i]);
        for (let i = 0; i <= RIVALES; i++) if (m.fuera[i] < 0) TM.avanza(pozos[i], PASO);
        /* Objetivos caídos y bots que se replantean. */
        for (let i = 0; i <= RIVALES; i++) {
          if (!vivo(i)) continue;
          const o = m.objetivo[i];
          if (o < 0 || !vivo(o)) { if (i) elige(i); else m.cicla(0); }
          else if (i && --bots[i].foco <= 0) { elige(i); bots[i].foco = entre(rt, pf.foco[0], pf.foco[1]); }
        }
        /* La basura: de cada pozo que limpió, a su objetivo. */
        for (let i = 0; i <= RIVALES; i++) {
          const s = pozos[i];
          if (s.salida <= 0) continue;
          const n = Math.min(ATAQUE_MAX, s.salida);
          s.salida = 0;
          if (s.fin) continue;
          const a = m.objetivo[i];
          if (a < 0 || !vivo(a)) continue;
          TM.recibe(pozos[a], n);
          m.enviadas[i] += n;
          m.golpe[a] = i; m.golpeK[a] = m.k;
          m.ataques.push({ de: i, a, n });
          if (a > 0) {
            bots[a].susto += entre(rt, 5, 18);
            if (m.objetivo[a] !== i && m.k - m.desde[a] >= FIRME_PASOS_V2 && milesima(rt) < pf.venganza) m.apunta(a, i);
          }
        }
        for (let i = 0; i <= RIVALES; i++) {
          if (i) pozos[i].eventos.length = 0;
          if (m.fuera[i] < 0 && pozos[i].fin) {
            m.fuera[i] = m.k; m.caidas.push(i);
            const v = m.golpe[i];
            if (v >= 0 && v !== i && m.k - m.golpeK[i] <= KO_PASOS_V2) { m.verdugo[i] = v; m.ko[v]++; m.kos.push({ de: v, a: i }); }
          }
        }
        m.k++;
        return terminada(m);
      }
    };
    /* Al empezar: tú, al primero; cada bot, a quien le toque. */
    m.apunta(0, 1);
    for (let i = 1; i <= RIVALES; i++) { elige(i); bots[i].foco = entre(rt, pf.foco[0], pf.foco[1]); }
    m.cambios.length = 0;
    return m;
  }
  /* ======== fin de la versión 2 ======== */

  /* ======== Versión 3: tres cabezas distintas ========

     En la versión 2 los tres bots pensaban con la misma función, así que
     llegaban a la misma conclusión y caían juntos sobre el mismo pozo (casi
     siempre el de la persona, que juega distinto). Ahora cada uno es alguien,
     como los fantasmas de Pac-Man: persiguen con reglas propias.

     - **Píxel, el Cazador**: va por el que va ganando (el que más manda, el
       que más KO lleva, el de la pila más baja) y evita sumarse a un pozo que
       ya atacan otros. Juega tranquilo y arma Tetris grandes.
     - **Turbo, el Carroñero**: huele sangre. Va por el que está más alto o
       tiene basura en camino, se suma a la pelea si ya hay alguien
       pegándole, y cuando él mismo se ve apurado evita provocar al más
       peligroso. Juega rápido, se equivoca más y manda dobles y triples
       seguidos en vez de esperar el Tetris.
     - **Glitch, el Rencoroso**: no olvida quién le pegó (lleva la cuenta,
       y se le pasa despacio) y devuelve el golpe a quien lo apunta. Cuanto
       más enojado, más rápido, más errático y más impulsivo: deja de armar
       y suelta lo que tenga.

     **No hay un «si pasa X, haz Y».** Cada bot tiene un ánimo de tres
     números que se mueven solos: *estrés* (sube con su pila y la basura
     que le viene), *enojo* (sube con cada golpe, se le pasa con el tiempo)
     y *confianza* (sube con sus Tetris y sus KO). El ánimo cambia, poco a
     poco, todo a la vez: cuánto piensa, cuánto se equivoca, hasta qué
     altura se atreve a armar, si prefiere el Tetris o la metralla y cuánto
     pesa cada motivo al elegir objetivo. Y elegir objetivo es sumar motivos:
     para cada rival vivo, su debilidad, su amenaza, si es el líder, el
     rencor, si me apunta, cuántos ya le pegan y la costumbre de seguir con
     el mismo, cada uno con el peso de su personalidad y de su ánimo, más
     una corazonada al azar (más grande en Fácil y cuanto más enojado). Gana
     el que más suma, y el motivo que más pesó es el que se ve en pantalla.
     Lo repiensa cada tanto (a su ritmo), cuando le pegan fuerte y cuando
     su objetivo cae.

     Igual que antes, todo es entero y sembrado: la prueba `v:3` es la
     semilla y tus jugadas, y `rehace` vuelve a jugar a los bots. Cambiar
     cualquier número de aquí es una versión 4. */

  /* La destreza de cada dificultad (lo de la versión 2, sin lo que ahora
     decide la personalidad). `criterio` (‰) es cuánto pesan los motivos al
     elegir objetivo y `azar` cuánto suma la corazonada: en Fácil eligen casi
     al azar, así que nadie se ensaña con el que va perdiendo. */
  const PERFIL = {
    facil: { piensa: [80, 130], cada: [10, 17], rapido: [36, 7], mira: 0, ambicion: 1, umbral: 8, duda: 220, top: 4, torpe: 30,
      desvio: 130, corrige: 420, sobregiro: 70, blando: 350, distrae: 50, guarda: false, criterio: 500, azar: 400 },
    medio: { piensa: [42, 72], cada: [6, 11], rapido: [17, 4], mira: 3, ambicion: 2, umbral: 10, duda: 110, top: 3, torpe: 6,
      desvio: 80, corrige: 600, sobregiro: 45, blando: 120, distrae: 25, guarda: true, criterio: 800, azar: 150 },
    dificil: { piensa: [22, 38], cada: [4, 7], rapido: [9, 3], mira: 6, ambicion: 3, umbral: 12, duda: 30, top: 2, torpe: 0,
      desvio: 28, corrige: 800, sobregiro: 25, blando: 0, distrae: 10, guarda: true, criterio: 1000, azar: 0 }
  };
  /* Las personalidades, una por bot (1 Píxel, 2 Turbo, 3 Glitch):
     - `peso`: cuánto suma cada motivo al elegir objetivo (sobre 1000 de
       motivo, en centésimas): `debil` (pila alta, basura en camino),
       `amenaza` (lo que viene mandando), `lider` (KO, lo enviado, pila
       baja), `rencor` (lo que me pegó), `devuelve` (me está apuntando),
       `monton` (cuántos ya le pegan; negativo, lo evita) y `sigue` (la
       costumbre de no cambiar);
     - `animo`: cuánto mueve el ánimo esos pesos (`enojo` → rencor y
       devolver; `cobardia`: con estrés, la amenaza resta);
     - `corazon`: la corazonada (y `rabia`, cuánto crece con el enojo);
     - `piensa` [mín, máx]: cada cuántos pasos lo repiensa;
     - `sangre` (cuánto enoja un golpe), `memoria` (‰ del rencor que se le
       pasa por segundo), `impulso` (cuánto lo acelera y desordena el enojo);
     - `ritmo`, `torpeza` (‰ sobre la dificultad), `ambicion` y `umbral`
       (sumados a los de la dificultad) y `metralla` (‰: cuánto prefiere
       atacar seguido con dobles y triples en vez de esperar el Tetris). */
  const PERSONAS = [null,
    { id: "cazador", rol: "Cazador", lema: "Va por el que va ganando.",
      peso: { debil: 0, amenaza: 30, lider: 45, rencor: 8, devuelve: 12, monton: -35, sigue: 22 }, animo: { enojo: 10, cobardia: 0 },
      corazon: 70, rabia: 120, piensa: [450, 750], sangre: 500, memoria: 60, impulso: 250,
      ritmo: 1100, torpeza: 800, ambicion: 1, umbral: 1, metralla: 0 },
    { id: "carronero", rol: "Carroñero", lema: "Huele sangre y remata.",
      peso: { debil: 55, amenaza: -15, lider: -10, rencor: 5, devuelve: 10, monton: 6, sigue: 14 }, animo: { enojo: 10, cobardia: 30 },
      corazon: 100, rabia: 160, piensa: [300, 600], sangre: 700, memoria: 80, impulso: 400,
      ritmo: 750, torpeza: 1400, ambicion: 0, umbral: -1, metralla: 850 },
    { id: "rencoroso", rol: "Rencoroso", lema: "No olvida quién le pegó.",
      peso: { debil: 10, amenaza: 10, lider: 0, rencor: 50, devuelve: 30, monton: -12, sigue: 8 }, animo: { enojo: 30, cobardia: 0 },
      corazon: 160, rabia: 420, piensa: [200, 900], sangre: 1100, memoria: 15, impulso: 900,
      ritmo: 1000, torpeza: 1100, ambicion: 0, umbral: 0, metralla: 200 }
  ];
  /* Limpiezas mientras arma: [simple, doble, triple, Tetris]. `ARMA` por
     ambición, como en la versión 2; `METRALLA`, atacar ya. Cada bot mezcla
     las dos tablas según su `metralla`, su enojo y su confianza. */
  const ARMA = [null, [-50, 20, 200, 800], [-100, -40, 150, 1000], [-160, -80, 140, 1500]];
  const METRALLA = [-20, 90, 260, 600];
  const KO_PASOS = 1000, FIRME_PASOS = 300;
  const MOTIVOS = ["debil", "amenaza", "lider", "rencor", "devuelve", "monton"];
  const lim = (x, a, b) => x < a ? a : x > b ? b : x;

  /* La valoración de un pozo es la de la versión 2 (`valoraV2`, con la
     columna del pozo y los mismos pesos); lo que cambia es el bono de cada
     limpieza, que aquí mezcla armar y metralla. */
  function bono(n, e) {
    if (!n) return 0;
    if (e.pozo < 0) return 130 * n + (n === 4 ? 250 : 0);
    return Math.trunc((ARMA[e.ambicion][n - 1] * (1000 - e.metralla) + METRALLA[n - 1] * e.metralla) / 1000);
  }
  function evalua(oc, t, y0, e) {
    return colocaciones(oc, t, y0).map(q => {
      const c = coloca(oc, t, q.r, q.x, q.y);
      return { r: q.r, x: q.x, y: q.y, b: c.b, n: c.n, p: c.arriba ? -1e9 : bono(c.n, e) + valoraV2(c.b, e) };
    });
  }
  /* El ánimo, en números que usan todos: cuánto se acelera y cuánto se
     desordena (‰ sobre lo normal). */
  const prisa = b => 1000 - Math.trunc(b.estres / 4) - Math.trunc(b.enojo * b.persona.impulso / 4000);
  const nervios = b => 1000 + Math.trunc(b.estres / 2) + Math.trunc(b.enojo * b.persona.impulso / 1000);
  /* Arma o sobrevive, con histéresis, y con un umbral que se mueve con el
     ánimo: la confianza lo sube, el estrés lo baja. */
  function estrategia(b, s, oc) {
    const pf = b.perfil, pe = b.persona, alto = alturaMax(oc), pend = TM.pendiente(s);
    b.alto = alto;
    const ambicion = lim(pf.ambicion + pe.ambicion, 0, 3);
    const umbral = pf.umbral + pe.umbral + Math.trunc((b.confianza - 500) / 250) - Math.trunc(b.estres / 400);
    if (!ambicion) b.arma = false;
    else if (b.arma) { if (alto > umbral || alto + pend > umbral + 3) b.arma = false; }
    else if (alto <= umbral - 3 && alto + pend <= umbral) b.arma = true;
    const metralla = lim(pe.metralla + Math.trunc(b.enojo * pe.impulso / 1000) - Math.trunc((b.confianza - 500) / 3), 0, 1000);
    return { pozo: b.arma ? b.pozo : -1, ambicion: ambicion || 1, umbral, metralla };
  }
  function decide(b, s) {
    const pf = b.perfil, oc = ocupacion(s), e = estrategia(b, s, oc);
    let ops = evalua(oc, s.p.t, s.p.y, e).map(o => Object.assign(o, { g: false }));
    if (pf.guarda && s.puedeGuardar) {
      const otra = s.guardada || s.cola[0];
      if (otra && otra !== s.p.t) ops = ops.concat(evalua(oc, otra, nacer(oc, otra), e).map(o => Object.assign(o, { g: true })));
    }
    if (!ops.length) return null;
    ops = ordena(ops);
    if (pf.mira) {
      const k = Math.min(pf.mira, ops.length), top = ops.slice(0, k);
      for (const o of top) {
        if (o.p <= -1e8) continue;
        const sig = o.g ? (s.guardada ? s.cola[0] : s.cola[1]) : s.cola[0];
        let mejor = -1e9;
        if (sig) for (const q of evalua(o.b, sig, nacer(o.b, sig), e)) if (q.p > mejor) mejor = q.p;
        o.p = bono(o.n, e) + (mejor <= -1e8 ? valoraV2(o.b, e) - 5000 : mejor);
      }
      ops = ordena(top).concat(ops.slice(k));
    }
    /* Duda y torpeza crecen con los nervios (y con lo torpe que es). */
    const nv = Math.trunc(nervios(b) * b.persona.torpeza / 1000);
    const torpe = Math.trunc(pf.torpe * nv / 1000), duda = Math.trunc(pf.duda * nv / 1000);
    const tira = milesima(b.rng);
    if (torpe && tira < torpe) return ops[Math.floor(b.rng() * ops.length)];
    if (duda && tira < torpe + duda) return ops[Math.floor(b.rng() * Math.min(pf.top, ops.length))];
    return ops[0];
  }
  function crearBot(dif, semilla, i) {
    const b = { perfil: PERFIL[dif], persona: PERSONAS[i], rng: TM.rng(semilla), piezas: -1, plan: null, metas: [], espera: 0, guardo: false,
      suave: false, susto: 0, arma: true, alto: 0, pozo: 0, repiensa: 0, estres: 0, enojo: 0, confianza: 500, motivo: "" };
    b.pozo = b.rng() < 0.5 ? 0 : W - 1;
    return b;
  }
  function planifica(b, s, op) {
    const pf = b.perfil, metas = [];
    const nv = Math.trunc(nervios(b) * b.persona.torpeza / 1000);
    const t = op.g ? (s.guardada || s.cola[0]) : s.p.t;
    let fin = op.x;
    if (t !== "O" && milesima(b.rng) < Math.trunc(pf.sobregiro * nv / 1000)) metas.push({ r: (op.r + (b.rng() < 0.5 ? 1 : 3)) % 4, x: null, pausa: entre(b.rng, 3, 10) });
    if (milesima(b.rng) < Math.trunc(pf.desvio * nv / 1000)) {
      const dx = b.rng() < 0.5 ? -1 : 1, oc = ocupacion(s);
      let x2 = op.x + dx;
      if (!cabeOc(oc, t, op.r, x2, op.y)) x2 = op.x - dx;
      if (cabeOc(oc, t, op.r, x2, op.y)) {
        /* Darse cuenta cuesta más cuanto más nervioso. */
        if (milesima(b.rng) < Math.trunc(pf.corrige * 1000 / nv)) metas.push({ r: op.r, x: x2, pausa: entre(b.rng, 8, 26) });
        else fin = x2;
      }
    }
    metas.push({ r: op.r, x: fin, pausa: 0 });
    b.metas = metas;
    b.suave = milesima(b.rng) < Math.trunc(pf.blando * prisa(b) / 1000);
  }
  function pasoBot(b, s) {
    if (s.fin || !s.p) return;
    const pf = b.perfil, ri = Math.trunc(b.persona.ritmo * prisa(b) / 1000);
    const g = Math.floor(TM.gravedad(s.nivel) / PASO);
    if (b.piezas !== s.piezas) {
      b.piezas = s.piezas;
      s.blando = false;
      b.guardo = false;
      b.plan = decide(b, s);
      if (b.plan) planifica(b, s, b.plan); else b.metas = [];
      let piensa = Math.trunc(entre(b.rng, pf.piensa[0], pf.piensa[1]) * ri / 1000);
      /* Distraerse es de quien está tranquilo y con la pieza cayendo despacio. */
      if (g >= 40 && milesima(b.rng) < Math.trunc(pf.distrae * (1000 - b.estres) / 1000)) piensa += entre(b.rng, 40, 110);
      piensa += b.susto; b.susto = 0;
      b.espera = Math.max(pf.rapido[0], Math.min(piensa, 3 * g));
    }
    if (b.espera > 0) { b.espera--; return; }
    const accion = () => { b.espera = Math.max(pf.rapido[1], Math.min(Math.trunc(entre(b.rng, pf.cada[0], pf.cada[1]) * ri / 1000), g)); };
    const pl = b.plan;
    if (!pl) { TM.caer(s); return; }
    if (pl.g && !b.guardo) {
      b.guardo = true;
      if (!TM.guardar(s)) pl.g = false;
      accion();
      return;
    }
    const meta = b.metas[0];
    if (meta) {
      if (s.p.r !== meta.r) {
        const dir = ((meta.r - s.p.r + 4) % 4) === 3 ? -1 : 1;
        if (!TM.rotar(s, dir)) meta.r = s.p.r;
        accion();
        return;
      }
      if (meta.x !== null && s.p.x !== meta.x) {
        if (!TM.mover(s, meta.x < s.p.x ? -1 : 1)) meta.x = s.p.x;
        accion();
        return;
      }
      b.metas.shift();
      if (meta.pausa) b.espera = meta.pausa; else accion();
      return;
    }
    if (b.suave) { s.blando = true; return; }
    TM.caer(s);
  }

  /* ---------- la partida: cuatro pozos, tres cabezas ---------- */
  /* Además de lo de la versión 2, el mundo lleva la memoria con la que
     piensan los bots: `rencor[i][j]` (lo que j le pegó a i, que se va
     olvidando según la `memoria` de i) y `ritmo[j]` (lo que j viene
     mandando, que se enfría un 10 % por segundo). `cambios` trae además el
     `motivo` del cambio, y `motivo[i]` el de ahora. */
  function mundo(cuenta, sal, dif) {
    const base = TM.semillaDe(cuenta, sal);
    const pozos = [], bots = [null];
    for (let i = 0; i <= RIVALES; i++) pozos.push(TM.crear({ semilla: semillaPozo(base, i), nivel: 1, subeCada: SUBE_CADA, soloTiempo: true }));
    for (let i = 1; i <= RIVALES; i++) bots.push(crearBot(dif, (base ^ Math.imul(i, 0x27d4eb2d) ^ 0x3c6ef372) >>> 0, i));
    const rt = TM.rng((base ^ 0x1b873593) >>> 0);
    const pf = PERFIL[dif];
    const vivo = j => j >= 0 && m.fuera[j] < 0 && !pozos[j].fin;
    const altoDe = j => alturaMax(pozos[j].pozo);
    /* Los motivos de `i` para atacar a `j`, cada uno de 0 a 1000. */
    function motivos(i, j) {
      const a = altoDe(j), pend = TM.pendiente(pozos[j]);
      let monton = 0;
      for (let k = 0; k <= RIVALES; k++) if (k !== i && k !== j && vivo(k) && m.objetivo[k] === j) monton += 400;
      return {
        debil: lim(a * 50 + pend * 40 - 200, 0, 1000),
        amenaza: lim(m.ritmo[j] * 2, 0, 1000),
        lider: lim(m.ko[j] * 250 + m.enviadas[j] * 4 + (12 - a) * 30, 0, 1000),
        rencor: lim(m.rencor[i][j], 0, 1000),
        devuelve: m.objetivo[j] === i ? 500 + lim(m.ritmo[j], 0, 500) : 0,
        monton: lim(monton, 0, 1000),
        sigue: m.objetivo[i] === j ? 1000 : 0
      };
    }
    /* `i` piensa a quién atacar: suma de motivos con sus pesos (movidos por
       el ánimo), más una corazonada. Gana el que más suma; el motivo que
       más aportó es el que se cuenta. */
    function piensa(i) {
      const b = bots[i], pe = b.persona;
      const w = Object.assign({}, pe.peso);
      w.rencor += Math.trunc(b.enojo * pe.animo.enojo / 1000);
      w.devuelve += Math.trunc(b.enojo * pe.animo.enojo / 1500);
      w.amenaza -= Math.trunc(b.estres * pe.animo.cobardia / 1000);
      const corazon = Math.trunc((pe.corazon + Math.trunc(b.enojo * pe.rabia / 1000)) * (1000 + pf.azar * 2) / 1000);
      /* El motivo que se cuenta es el que más aportó al elegido; si sin la
         corazonada habría elegido a otro, el motivo es la corazonada. */
      let mejor = -1, valor = -1e9, porque = "", frio = -1, valorFrio = -1e9;
      for (let j = 0; j <= RIVALES; j++) {
        if (j === i || !vivo(j)) continue;
        const f = motivos(i, j);
        let u = 0, top = 0, cual = "sigue";
        for (const k in w) {
          const d = Math.trunc(w[k] * f[k] * pf.criterio / 100000);
          u += d;
          if (k !== "sigue" && d > top) { top = d; cual = k; }
        }
        if (u > valorFrio) { valorFrio = u; frio = j; }
        u += Math.floor(rt() * corazon);
        if (u > valor) { valor = u; mejor = j; porque = cual; }
      }
      if (mejor !== frio) porque = "corazonada";
      if (mejor < 0) return;
      if (mejor !== m.objetivo[i]) { m.motivo[i] = porque; m.apunta(i, mejor); }
      b.repiensa = entre(rt, pe.piensa[0], pe.piensa[1]);
    }
    /* El ánimo, una vez por segundo: el estrés va hacia lo que dice su
       pila, el enojo se le pasa, la confianza vuelve a la mitad, y el
       rencor y el ritmo de todos se enfrían. */
    function respira() {
      for (let i = 1; i <= RIVALES; i++) {
        const b = bots[i];
        const t = lim((altoDe(i) - 5) * 75 + TM.pendiente(pozos[i]) * 45, 0, 1000);
        b.estres += Math.trunc((t - b.estres) / 4);
        b.enojo = Math.max(0, b.enojo - Math.trunc(b.enojo * 6 / 100) - 2);
        b.confianza += Math.trunc((500 - b.confianza) / 10);
        for (let j = 0; j <= RIVALES; j++) m.rencor[i][j] -= Math.trunc(m.rencor[i][j] * b.persona.memoria / 1000) + (m.rencor[i][j] > 0 ? 1 : 0);
      }
      for (let j = 0; j <= RIVALES; j++) m.ritmo[j] -= Math.trunc(m.ritmo[j] / 10);
    }
    const m = {
      pozos, bots, k: 0, fuera: pozos.map(() => -1), enviadas: pozos.map(() => 0), ataques: [], caidas: [], cambios: [], kos: [],
      objetivo: pozos.map(() => -1), desde: pozos.map(() => -FIRME_PASOS), golpe: pozos.map(() => -1), golpeK: pozos.map(() => -1),
      ko: pozos.map(() => 0), verdugo: pozos.map(() => -1), motivo: pozos.map(() => ""),
      rencor: pozos.map(() => pozos.map(() => 0)), ritmo: pozos.map(() => 0),
      vivos: () => pozos.map((p, i) => i).filter(i => m.fuera[i] < 0),
      apunta(i, j) {
        if (!(j >= 0 && j <= RIVALES) || j === i || !vivo(j) || m.objetivo[i] === j) return false;
        m.objetivo[i] = j; m.desde[i] = m.k; m.cambios.push({ de: i, a: j, motivo: i ? m.motivo[i] : "" });
        return true;
      },
      cicla(i) {
        for (let d = 1; d <= RIVALES; d++) {
          const j = ((m.objetivo[i] < 0 ? i : m.objetivo[i]) + d) % (RIVALES + 1);
          if (j !== i && vivo(j)) return m.apunta(i, j);
        }
        return false;
      },
      /* Lo que se ve del ánimo de un bot (para la pantalla). */
      animo: i => i ? { estres: bots[i].estres, enojo: bots[i].enojo, confianza: bots[i].confianza } : null,
      paso() {
        for (let i = 1; i <= RIVALES; i++) if (m.fuera[i] < 0) pasoBot(bots[i], pozos[i]);
        for (let i = 0; i <= RIVALES; i++) if (m.fuera[i] < 0) TM.avanza(pozos[i], PASO);
        /* Sus propias limpiezas les dan confianza. */
        for (let i = 1; i <= RIVALES; i++) for (const e of pozos[i].eventos) if (e.e === "fija" && e.n >= 2) bots[i].confianza = Math.min(1000, bots[i].confianza + e.n * e.n * 12);
        if (m.k % 100 === 99) respira();
        for (let i = 0; i <= RIVALES; i++) {
          if (!vivo(i)) continue;
          const o = m.objetivo[i];
          if (!vivo(o)) { if (i) piensa(i); else m.cicla(0); }
          else if (i && --bots[i].repiensa <= 0) piensa(i);
        }
        for (let i = 0; i <= RIVALES; i++) {
          const s = pozos[i];
          if (s.salida <= 0) continue;
          const n = Math.min(ATAQUE_MAX, s.salida);
          s.salida = 0;
          if (s.fin) continue;
          const a = m.objetivo[i];
          if (!vivo(a)) continue;
          TM.recibe(pozos[a], n);
          m.enviadas[i] += n;
          m.ritmo[i] += n * 100;
          m.golpe[a] = i; m.golpeK[a] = m.k;
          m.ataques.push({ de: i, a, n });
          if (a > 0) {
            const b = bots[a], pe = b.persona;
            m.rencor[a][i] += Math.trunc(n * pe.sangre / 10);
            b.enojo = Math.min(1000, b.enojo + Math.trunc(n * pe.sangre / 12));
            b.confianza = Math.max(0, b.confianza - n * 25);
            b.susto += entre(rt, 5, 18);
            /* Un golpe que duele lo hace repensar (si no acaba de cambiar). */
            if (n >= 2 && m.k - m.desde[a] >= FIRME_PASOS) piensa(a);
          }
        }
        for (let i = 0; i <= RIVALES; i++) {
          if (i) pozos[i].eventos.length = 0;
          if (m.fuera[i] < 0 && pozos[i].fin) {
            m.fuera[i] = m.k; m.caidas.push(i);
            const v = m.golpe[i];
            if (v >= 0 && v !== i && m.k - m.golpeK[i] <= KO_PASOS) {
              m.verdugo[i] = v; m.ko[v]++; m.kos.push({ de: v, a: i });
              if (v > 0) bots[v].confianza = Math.min(1000, bots[v].confianza + 250);
            }
          }
        }
        m.k++;
        return terminada(m);
      }
    };
    m.apunta(0, 1);
    for (let i = 1; i <= RIVALES; i++) piensa(i);
    m.cambios.length = 0;
    return m;
  }
  /* ======== fin de la versión 3 ======== */

  /* ======== Versión 4: la Batalla ELO (diciembre de 2026) ========

     Reemplaza las tres dificultades fijas por un ELO. Todos parten con
     1000; cada partida te empareja con tres bots de ELO parecido (uno algo
     más débil, uno parejo y uno algo más fuerte, en orden al azar) y la
     destreza de cada bot sale de su ELO: entre las anclas de `ANCLAS` se
     interpola cada número del perfil (cuánto piensa, cuánto se equivoca,
     cuánto mira la pieza siguiente…), así que un bot de 1300 juega un
     poco mejor que uno de 1250. La personalidad (`PERSONAS_ELO`: las tres
     de la versión 3 más la Muralla y el Caótico) y el nombre son al azar.

     **El emparejamiento sale solo de la cuenta y de cuántas partidas llevas**
     (`emparejamiento(cuenta, j, elo)`): recargar la página no cambia ni los
     rivales ni lo que ganarías o perderías, y elegir otra sal no sirve,
     porque el verificador la recalcula (`salElo`). Lo que se gana o se
     pierde es el ELO de varios jugadores de toda la vida: contra cada bot,
     lo que sacaste (1 si quedaste por encima, ½ si cayeron en el mismo
     paso, 0 si debajo) menos lo que se esperaba (`esperado`, la curva
     logística de 400 puntos, en milésimas enteras), todo por `K/3`. `K`
     sale de tus partidas: 80 en las cinco primeras (el ELO de un nuevo se
     acomoda rápido), 56 hasta la quince y 40 después.

     Más rápida que la versión 3: el nivel sube cada 20 s (no 30) y desde el
     minuto la basura pega más fuerte (`furia`: +20 % cada 20 s, hasta el
     triple), como el «margin time» de los Tetris en línea. Así ninguna
     batalla se eterniza.

     Todo sigue entero y sembrado: la prueba `v:4` es la cuenta, `j`, el ELO
     de antes (`r`) y tus jugadas, y `rehace` vuelve a jugar a los bots.
     Cambiar cualquier número de aquí cambia el final de las pruebas `v:4`:
     entonces toca una versión 5 y congelar esta. */
  const ELO_INICIAL = 1000, ELO_MIN = 100, ELO_MAX = 4000;
  const SUBE_CADA_ELO = 20000;
  const FURIA_DESDE = 60000, FURIA_CADA = 20000, FURIA_PASO = 20, FURIA_TOPE = 300, ATAQUE_MAX_ELO = 16;
  /* La destreza por ELO. 800 es el Fácil de la versión 3, 1200 el Medio y
     1600 el Difícil; por debajo y por encima se sigue la tendencia. */
  const ANCLAS = [
    [400, { piensa: [110, 170], cada: [13, 21], rapido: [44, 9], mira: 0, ambicion: 1, umbral: 7, duda: 300, top: 5, torpe: 60,
      desvio: 180, corrige: 300, sobregiro: 90, blando: 500, distrae: 80, criterio: 300, azar: 600 }],
    [800, { piensa: [80, 130], cada: [10, 17], rapido: [36, 7], mira: 0, ambicion: 1, umbral: 8, duda: 220, top: 4, torpe: 30,
      desvio: 130, corrige: 420, sobregiro: 70, blando: 350, distrae: 50, criterio: 500, azar: 400 }],
    [1200, { piensa: [42, 72], cada: [6, 11], rapido: [17, 4], mira: 3, ambicion: 2, umbral: 10, duda: 110, top: 3, torpe: 6,
      desvio: 80, corrige: 600, sobregiro: 45, blando: 120, distrae: 25, criterio: 800, azar: 150 }],
    [1600, { piensa: [22, 38], cada: [4, 7], rapido: [9, 3], mira: 6, ambicion: 3, umbral: 12, duda: 30, top: 2, torpe: 0,
      desvio: 28, corrige: 800, sobregiro: 25, blando: 0, distrae: 10, criterio: 1000, azar: 0 }],
    [2000, { piensa: [15, 26], cada: [3, 5], rapido: [6, 2], mira: 8, ambicion: 3, umbral: 12, duda: 12, top: 2, torpe: 0,
      desvio: 12, corrige: 900, sobregiro: 10, blando: 0, distrae: 4, criterio: 1000, azar: 0 }],
    [2400, { piensa: [10, 18], cada: [2, 4], rapido: [4, 2], mira: 10, ambicion: 3, umbral: 13, duda: 4, top: 2, torpe: 0,
      desvio: 5, corrige: 950, sobregiro: 4, blando: 0, distrae: 0, criterio: 1000, azar: 0 }]
  ];
  const mezclaEntera = (a, b, num, den) => a + Math.trunc((b - a) * num / den);
  /* El perfil de un bot de ese ELO, interpolado entre las dos anclas que lo
     rodean (enteros: `trunc`, nada de flotantes que cambien entre motores). */
  function perfilEn(anclas, guardaDesde, elo) {
    const e = lim(elo | 0, anclas[0][0], anclas[anclas.length - 1][0]);
    let i = 0;
    while (i < anclas.length - 2 && e > anclas[i + 1][0]) i++;
    const [e0, a] = anclas[i], [e1, b] = anclas[i + 1], num = e - e0, den = e1 - e0;
    const p = { guarda: e >= guardaDesde };
    for (const k in a) p[k] = Array.isArray(a[k]) ? a[k].map((x, n) => mezclaEntera(x, b[k][n], num, den)) : mezclaEntera(a[k], b[k], num, den);
    return p;
  }
  /* Versión 4 (congelada desde la 5: solo rehace las pruebas `v:4`). */
  const perfilEloV4 = elo => perfilEn(ANCLAS, 1000, elo);

  /* ---- Versión 5 (diciembre de 2026): una subida más lenta y bots más humanos ----
     Lo que se midió en la 4 con un jugador simulado: quien ganaba 9 de 10
     batallas a 1050 quedaba 3.º o 4.º a 1400, así que una persona que
     mejora se quedaba trabada cerca de 1100. Y en los ELO bajos dos o más
     bots apuntaban a la persona el 39–52 % del tiempo (al azar sería el 26 %):
     la persona es la que más manda, y «amenaza» y «líder» la señalaban a ella.
     Arriba, un bot llegaba a pensar una pieza en 40 ms (una persona tarda
     unos 200).
     - **La curva se estira**: el Fácil de antes queda en 1000, el Medio en
       2100 y el Difícil en 2600 (`ANCLAS_V5`), así que subir de 1000 a 2000
       es aprender de verdad, no dos semanas de suerte.
     - **Reflejos de persona**: nadie piensa una pieza en menos de 200 ms
       (`rapido[0]` ≥ 20 pasos) ni toca dos teclas en menos de 40 ms.
     - **Nadie se pone de acuerdo**: `pila` resta al motivo de sumarse a un
       pozo que ya atacan otros (mucho en los ELO bajos, nada arriba), el
       `criterio` baja y la corazonada sube en los ELO bajos (eligen más al
       azar, como una persona que no está mirando a todos), y `foco` (‰)
       alarga cuánto se quedan con el mismo objetivo: abajo cambian poco. */
  const ANCLAS_V5 = [
    [400, { piensa: [120, 180], cada: [14, 22], rapido: [46, 10], mira: 0, ambicion: 1, umbral: 7, duda: 320, top: 5, torpe: 70,
      desvio: 190, corrige: 280, sobregiro: 95, blando: 550, distrae: 90, criterio: 150, azar: 800, pila: -70, foco: 1700 }],
    [1000, { piensa: [80, 130], cada: [10, 17], rapido: [36, 7], mira: 0, ambicion: 1, umbral: 8, duda: 220, top: 4, torpe: 30,
      desvio: 130, corrige: 420, sobregiro: 70, blando: 350, distrae: 50, criterio: 300, azar: 600, pila: -60, foco: 1500 }],
    [1600, { piensa: [61, 101], cada: [8, 14], rapido: [27, 6], mira: 1, ambicion: 1, umbral: 9, duda: 165, top: 4, torpe: 18,
      desvio: 105, corrige: 510, sobregiro: 58, blando: 235, distrae: 38, criterio: 500, azar: 400, pila: -45, foco: 1300 }],
    [2100, { piensa: [42, 72], cada: [6, 11], rapido: [20, 5], mira: 3, ambicion: 2, umbral: 10, duda: 110, top: 3, torpe: 6,
      desvio: 80, corrige: 600, sobregiro: 45, blando: 120, distrae: 25, criterio: 700, azar: 200, pila: -25, foco: 1150 }],
    [2600, { piensa: [26, 42], cada: [5, 8], rapido: [20, 4], mira: 6, ambicion: 3, umbral: 12, duda: 30, top: 2, torpe: 0,
      desvio: 28, corrige: 800, sobregiro: 25, blando: 0, distrae: 10, criterio: 900, azar: 50, pila: -10, foco: 1000 }],
    [3000, { piensa: [22, 34], cada: [4, 7], rapido: [20, 4], mira: 8, ambicion: 3, umbral: 12, duda: 12, top: 2, torpe: 0,
      desvio: 12, corrige: 900, sobregiro: 10, blando: 0, distrae: 4, criterio: 1000, azar: 0, pila: 0, foco: 1000 }],
    [3400, { piensa: [20, 30], cada: [4, 6], rapido: [20, 4], mira: 10, ambicion: 3, umbral: 13, duda: 4, top: 2, torpe: 0,
      desvio: 5, corrige: 950, sobregiro: 4, blando: 0, distrae: 0, criterio: 1000, azar: 0, pila: 0, foco: 1000 }]
  ];
  const perfilEloV5 = elo => perfilEn(ANCLAS_V5, 1300, elo);
  /* El perfil de un bot de ese ELO en la versión de ahora. */
  const perfilElo = (elo, ver) => ver === 4 ? perfilEloV4(elo) : perfilEloV5(elo);
  /* Las personalidades: las tres de la versión 3 y dos más. */
  const PERSONAS_ELO = [PERSONAS[1], PERSONAS[2], PERSONAS[3],
    { id: "muralla", rol: "Muralla", lema: "Primero aguanta; después devuelve todo.",
      peso: { debil: 5, amenaza: 20, lider: 5, rencor: 25, devuelve: 45, monton: -20, sigue: 25 }, animo: { enojo: 15, cobardia: 10 },
      corazon: 60, rabia: 100, piensa: [500, 900], sangre: 400, memoria: 40, impulso: 150,
      ritmo: 1150, torpeza: 700, ambicion: -1, umbral: -2, metralla: 400 },
    { id: "caos", rol: "Caótico", lema: "Nadie sabe a quién va a atacar. Ni él.",
      peso: { debil: 20, amenaza: 15, lider: 15, rencor: 15, devuelve: 15, monton: 10, sigue: 0 }, animo: { enojo: 20, cobardia: 0 },
      corazon: 400, rabia: 300, piensa: [150, 400], sangre: 900, memoria: 50, impulso: 700,
      ritmo: 900, torpeza: 1200, ambicion: 0, umbral: 0, metralla: 500 }
  ];
  const NOMBRES_ELO = ["Píxel", "Turbo", "Glitch", "Byte", "Nova", "Vórtice", "Chispa", "Bloque", "Neón", "Kilo", "Rayo", "Eco",
    "Zeta", "Tinta", "Mamba", "Orbe", "Fénix", "Cubo", "Delta", "Lince", "Plasma", "Sombra", "Quásar", "Trueno"];
  /* La sal de la partida j de una cuenta: la misma siempre. */
  const salElo = (cuenta, j) => TM.semillaDe("elo:" + String(cuenta), j >>> 0);
  const kElo = j => j < 5 ? 80 : j < 15 ? 56 : 40;
  /* Lo que se espera que saque un jugador contra otro con `d` puntos más
     que él, en milésimas: la tabla se arma una vez y se redondea a entero,
     así que el último bit de `Math.pow` no llega nunca a la cuenta. */
  const ESPERADO = [];
  for (let d = -800; d <= 800; d++) ESPERADO.push(Math.round(1000 / (1 + Math.pow(10, d / 400))));
  const esperado = d => ESPERADO[lim(d | 0, -800, 800) + 800];
  const limElo = x => lim(x, ELO_MIN, ELO_MAX);
  /* Tu ELO después de sacar `s2` medios puntos (0 a 6) contra rivales que
     esperaban `esp` milésimas de ti en total. */
  function nuevoElo(elo, j, s2, esp) { return limElo(elo + Math.round(kElo(j) * (s2 * 500 - esp) / 3000)); }
  /* Los tres rivales de la partida j con ese ELO, y lo que ganarías o
     perderías en cada puesto (`delta[p - 1]`, 1.º a 4.º). */
  function emparejamiento(cuenta, j, elo, ver) {
    elo = limElo(elo | 0); j = Math.max(0, j | 0);
    const sal = salElo(cuenta, j), r = TM.rng((sal ^ 0x7f4a7c15) >>> 0);
    const desv = [-entre(r, 40, 200), entre(r, -80, 80), entre(r, 40, 200)];
    for (let i = desv.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [desv[i], desv[k]] = [desv[k], desv[i]]; }
    const pers = PERSONAS_ELO.map((_, i) => i), noms = NOMBRES_ELO.map((_, i) => i);
    const saca = l => l.splice(Math.floor(r() * l.length), 1)[0];
    const bots = desv.map(d => {
      const e = lim(elo + d, 300, ver === 4 ? 2800 : 3800), persona = saca(pers), nombre = NOMBRES_ELO[saca(noms)];
      return { elo: e, persona, nombre, rol: PERSONAS_ELO[persona].rol, lema: PERSONAS_ELO[persona].lema };
    });
    const esp = bots.reduce((t, b) => t + esperado(b.elo - elo), 0);
    const nuevos = [6, 4, 2, 0].map(s2 => nuevoElo(elo, j, s2, esp));
    return { cuenta: String(cuenta), j, elo, sal, bots, esp, k: kElo(j), nuevos, delta: nuevos.map(n => n - elo), ver: ver === 4 ? 4 : VERSION_ELO };
  }
  /* Cuánto pega la basura (en %) a los `ms` de partida. */
  const furia = ms => ms < FURIA_DESDE ? 100 : Math.min(FURIA_TOPE, 100 + FURIA_PASO * (1 + Math.floor((ms - FURIA_DESDE) / FURIA_CADA)));

  /* La partida: como `mundo` de la versión 3, pero con un perfil por bot
     (sale de su ELO), su personalidad al azar, el nivel cada 20 s y la
     furia. */
  function mundoElo(cuenta, j, elo, ver) {
    ver = ver === 4 ? 4 : VERSION_ELO;
    const emp = emparejamiento(cuenta, j, elo, ver);
    const base = TM.semillaDe(cuenta, emp.sal);
    const pozos = [], bots = [null];
    for (let i = 0; i <= RIVALES; i++) pozos.push(TM.crear({ semilla: semillaPozo(base, i), nivel: 1, subeCada: SUBE_CADA_ELO, soloTiempo: true }));
    for (let i = 1; i <= RIVALES; i++) {
      const rb = TM.rng((base ^ Math.imul(i, 0x27d4eb2d) ^ 0x6a09e667) >>> 0);
      const b = { perfil: perfilElo(emp.bots[i - 1].elo, ver), persona: PERSONAS_ELO[emp.bots[i - 1].persona], rng: rb, piezas: -1, plan: null, metas: [],
        espera: 0, guardo: false, suave: false, susto: 0, arma: true, alto: 0, pozo: 0, repiensa: 0, estres: 0, enojo: 0, confianza: 500, motivo: "" };
      b.pozo = rb() < 0.5 ? 0 : W - 1;
      bots.push(b);
    }
    const rt = TM.rng((base ^ 0x3c6ef372) >>> 0);
    const vivo = j2 => j2 >= 0 && m.fuera[j2] < 0 && !pozos[j2].fin;
    const altoDe = j2 => alturaMax(pozos[j2].pozo);
    function motivos(i, j2) {
      const a = altoDe(j2), pend = TM.pendiente(pozos[j2]);
      let monton = 0;
      for (let k = 0; k <= RIVALES; k++) if (k !== i && k !== j2 && vivo(k) && m.objetivo[k] === j2) monton += 400;
      return {
        debil: lim(a * 50 + pend * 40 - 200, 0, 1000),
        amenaza: lim(m.ritmo[j2] * 2, 0, 1000),
        lider: lim(m.ko[j2] * 250 + m.enviadas[j2] * 4 + (12 - a) * 30, 0, 1000),
        rencor: lim(m.rencor[i][j2], 0, 1000),
        devuelve: m.objetivo[j2] === i ? 500 + lim(m.ritmo[j2], 0, 500) : 0,
        monton: lim(monton, 0, 1000),
        sigue: m.objetivo[i] === j2 ? 1000 : 0
      };
    }
    function piensa(i) {
      const b = bots[i], pe = b.persona, pf = b.perfil;
      const w = Object.assign({}, pe.peso);
      /* Versión 5: sumarse a quien ya atacan otros resta (más abajo). */
      if (pf.pila) w.monton += pf.pila;
      w.rencor += Math.trunc(b.enojo * pe.animo.enojo / 1000);
      w.devuelve += Math.trunc(b.enojo * pe.animo.enojo / 1500);
      w.amenaza -= Math.trunc(b.estres * pe.animo.cobardia / 1000);
      const corazon = Math.trunc((pe.corazon + Math.trunc(b.enojo * pe.rabia / 1000)) * (1000 + pf.azar * 2) / 1000);
      let mejor = -1, valor = -1e9, porque = "", frio = -1, valorFrio = -1e9;
      for (let j2 = 0; j2 <= RIVALES; j2++) {
        if (j2 === i || !vivo(j2)) continue;
        const f = motivos(i, j2);
        let u = 0, top = 0, cual = "sigue";
        for (const k in w) {
          const d = Math.trunc(w[k] * f[k] * pf.criterio / 100000);
          u += d;
          if (k !== "sigue" && d > top) { top = d; cual = k; }
        }
        if (u > valorFrio) { valorFrio = u; frio = j2; }
        u += Math.floor(rt() * Math.max(1, corazon));
        if (u > valor) { valor = u; mejor = j2; porque = cual; }
      }
      if (mejor !== frio) porque = "corazonada";
      if (mejor < 0) return;
      if (mejor !== m.objetivo[i]) { m.motivo[i] = porque; m.apunta(i, mejor); }
      b.repiensa = entre(rt, pe.piensa[0], pe.piensa[1]);
      if (pf.foco) b.repiensa = Math.trunc(b.repiensa * pf.foco / 1000);
    }
    function respira() {
      for (let i = 1; i <= RIVALES; i++) {
        const b = bots[i];
        const t = lim((altoDe(i) - 5) * 75 + TM.pendiente(pozos[i]) * 45, 0, 1000);
        b.estres += Math.trunc((t - b.estres) / 4);
        b.enojo = Math.max(0, b.enojo - Math.trunc(b.enojo * 6 / 100) - 2);
        b.confianza += Math.trunc((500 - b.confianza) / 10);
        for (let j2 = 0; j2 <= RIVALES; j2++) m.rencor[i][j2] -= Math.trunc(m.rencor[i][j2] * b.persona.memoria / 1000) + (m.rencor[i][j2] > 0 ? 1 : 0);
      }
      for (let j2 = 0; j2 <= RIVALES; j2++) m.ritmo[j2] -= Math.trunc(m.ritmo[j2] / 10);
    }
    const m = {
      pozos, bots, emp, k: 0, fuera: pozos.map(() => -1), enviadas: pozos.map(() => 0), ataques: [], caidas: [], cambios: [], kos: [],
      objetivo: pozos.map(() => -1), desde: pozos.map(() => -FIRME_PASOS), golpe: pozos.map(() => -1), golpeK: pozos.map(() => -1),
      ko: pozos.map(() => 0), verdugo: pozos.map(() => -1), motivo: pozos.map(() => ""),
      rencor: pozos.map(() => pozos.map(() => 0)), ritmo: pozos.map(() => 0),
      nombres: [""].concat(emp.bots.map(b => b.nombre)), roles: [""].concat(emp.bots.map(b => b.rol)), elos: [emp.elo].concat(emp.bots.map(b => b.elo)),
      vivos: () => pozos.map((p, i) => i).filter(i => m.fuera[i] < 0),
      /* La furia de ahora, en %: lo que multiplica cada ataque. */
      furia: () => furia(m.k * PASO),
      apunta(i, j2) {
        if (!(j2 >= 0 && j2 <= RIVALES) || j2 === i || !vivo(j2) || m.objetivo[i] === j2) return false;
        m.objetivo[i] = j2; m.desde[i] = m.k; m.cambios.push({ de: i, a: j2, motivo: i ? m.motivo[i] : "" });
        return true;
      },
      cicla(i) {
        for (let d = 1; d <= RIVALES; d++) {
          const j2 = ((m.objetivo[i] < 0 ? i : m.objetivo[i]) + d) % (RIVALES + 1);
          if (j2 !== i && vivo(j2)) return m.apunta(i, j2);
        }
        return false;
      },
      animo: i => i ? { estres: bots[i].estres, enojo: bots[i].enojo, confianza: bots[i].confianza } : null,
      paso() {
        for (let i = 1; i <= RIVALES; i++) if (m.fuera[i] < 0) pasoBot(bots[i], pozos[i]);
        for (let i = 0; i <= RIVALES; i++) if (m.fuera[i] < 0) TM.avanza(pozos[i], PASO);
        for (let i = 1; i <= RIVALES; i++) for (const e of pozos[i].eventos) if (e.e === "fija" && e.n >= 2) bots[i].confianza = Math.min(1000, bots[i].confianza + e.n * e.n * 12);
        if (m.k % 100 === 99) respira();
        for (let i = 0; i <= RIVALES; i++) {
          if (!vivo(i)) continue;
          const o = m.objetivo[i];
          if (!vivo(o)) { if (i) piensa(i); else m.cicla(0); }
          else if (i && --bots[i].repiensa <= 0) piensa(i);
        }
        const fu = furia(m.k * PASO);
        for (let i = 0; i <= RIVALES; i++) {
          const s = pozos[i];
          if (s.salida <= 0) continue;
          const n = Math.min(ATAQUE_MAX_ELO, Math.max(s.salida, Math.floor(s.salida * fu / 100)));
          s.salida = 0;
          if (s.fin) continue;
          const a = m.objetivo[i];
          if (!vivo(a)) continue;
          TM.recibe(pozos[a], n);
          m.enviadas[i] += n;
          m.ritmo[i] += n * 100;
          m.golpe[a] = i; m.golpeK[a] = m.k;
          m.ataques.push({ de: i, a, n });
          if (a > 0) {
            const b = bots[a], pe = b.persona;
            m.rencor[a][i] += Math.trunc(n * pe.sangre / 10);
            b.enojo = Math.min(1000, b.enojo + Math.trunc(n * pe.sangre / 12));
            b.confianza = Math.max(0, b.confianza - n * 25);
            b.susto += entre(rt, 5, 18);
            if (n >= 2 && m.k - m.desde[a] >= FIRME_PASOS) piensa(a);
          }
        }
        for (let i = 0; i <= RIVALES; i++) {
          if (i) pozos[i].eventos.length = 0;
          if (m.fuera[i] < 0 && pozos[i].fin) {
            m.fuera[i] = m.k; m.caidas.push(i);
            const v = m.golpe[i];
            if (v >= 0 && v !== i && m.k - m.golpeK[i] <= KO_PASOS) {
              m.verdugo[i] = v; m.ko[v]++; m.kos.push({ de: v, a: i });
              if (v > 0) bots[v].confianza = Math.min(1000, bots[v].confianza + 250);
            }
          }
        }
        m.k++;
        return terminada(m);
      }
    };
    m.apunta(0, 1);
    for (let i = 1; i <= RIVALES; i++) piensa(i);
    m.cambios.length = 0;
    return m;
  }
  /* Cómo te fue contra los bots: medios puntos (2 por cada bot que cayó
     antes que tú, 1 si cayó en el mismo paso), el puesto (1.º a 4.º) y el
     ELO nuevo. Ganar es quedar por encima de los tres. */
  function resultadoElo(m, gano) {
    let s2 = 0;
    const porBot = [];
    for (let i = 1; i <= RIVALES; i++) {
      const f = m.fuera[i], yo = m.fuera[0];
      const si = gano ? 2 : f >= 0 && (yo < 0 || f < yo) ? 2 : f >= 0 && f === yo ? 1 : 0;
      s2 += si;
      /* Lo de cada bot, para explicar la cuenta en pantalla (no decide nada):
         lo que sacaste contra él, lo que se esperaba y cuánto aportó. */
      const esp = esperado(m.emp.bots[i - 1].elo - m.emp.elo);
      porBot.push({ s2: si, esp, aporte: m.emp.k * (si * 500 - esp) / 3000 });
    }
    const lugar = RIVALES + 1 - Math.floor(s2 / 2);
    const nuevo = nuevoElo(m.emp.elo, m.emp.j, s2, m.emp.esp);
    return { s2, lugar, nuevo, delta: nuevo - m.emp.elo, porBot };
  }
  /* ======== fin de las versiones 4 y 5 ======== */

  /* Lo mismo que `TM.grabadora`, con el mundo entero: `pide(a)` deja una
     acción tuya para el próximo paso, `paso(blando)` la aplica, avanza los
     cuatro pozos y dice si terminó, `prueba(extra)` es lo que viaja con el
     resultado. Además de las del motor, las acciones de objetivo:
     «objetivo» (el siguiente vivo, O) y «apunta1–3» (P, Q, R). */
  const PRUEBA_V = 3, VERSIONES = [1, 2, 3], VERSION_ELO = 5, VERSIONES_ELO = [4, 5];
  const LETRA = { izq: "I", der: "D", gira: "G", contragira: "A", caer: "C", guarda: "H", objetivo: "O", apunta1: "P", apunta2: "Q", apunta3: "R" };
  const DE_LETRA = { I: "izq", D: "der", G: "gira", A: "contragira", C: "caer", H: "guarda", O: "objetivo", P: "apunta1", Q: "apunta2", R: "apunta3" };
  /* Aplica una acción de la persona al mundo: true si cambió algo. */
  function actua(m, a) {
    const s = m.pozos[0];
    if (s.fin) return false;
    if (a === "objetivo") return m.cicla(0);
    if (a === "apunta1" || a === "apunta2" || a === "apunta3") return m.apunta(0, +a.slice(-1));
    return TM.accion(s, a);
  }
  /* `op.elo` = {j, elo}: la Batalla ELO (versión 4), con la sal que le toca a
     esa partida; si no, VS Bots de la versión 3 con `op.dif`. */
  function grabadora(op) {
    const cuenta = String(op.cuenta || "local"), elo = op.elo || null;
    const sal = elo ? salElo(cuenta, elo.j) : op.sal >>> 0, dif = DIFS.includes(op.dif) ? op.dif : "facil";
    const m = elo ? mundoElo(cuenta, elo.j, elo.elo, op.ver) : mundo(cuenta, sal, dif), s = m.pozos[0];
    const cola = [];
    let anterior = 0, txt = "", blando = false;
    const anota = l => { txt += (m.k - anterior ? (m.k - anterior).toString(36) : "") + l; anterior = m.k; };
    return {
      m, s, dif,
      pide(a) { if (LETRA[a]) cola.push(a); },
      vacia() { cola.length = 0; },
      paso(bl) {
        for (const a of cola.splice(0)) {
          if (!actua(m, a)) continue;
          anota(LETRA[a]);
          if (op.alJugar) op.alJugar(a);
        }
        if (!!bl !== blando) { blando = !!bl; anota(blando ? "B" : "S"); }
        s.blando = blando;
        return m.paso();
      },
      prueba(extra) {
        if (elo) return Object.assign({ v: m.emp.ver, m: "elo", u: cuenta, j: m.emp.j, r: m.emp.elo, a: sal, n: m.k, e: txt }, extra || {});
        return Object.assign({ v: PRUEBA_V, m: "bots", d: dif, u: cuenta, a: sal, n: m.k, e: txt }, extra || {});
      },
      /* Batalla ELO: el puesto y el ELO nuevo al terminar. */
      resultado: gano => elo ? resultadoElo(m, gano) : null
    };
  }
  /* Una partida de la Batalla ELO que no se terminó (se recargó la página o
     se cerró a medias): cuenta como el último puesto. Su prueba no trae
     jugadas, solo lo que la empareja: nadie gana nada fingiendo perder. */
  function pruebaAbandono(cuenta, j, elo, ver) {
    const emp = emparejamiento(cuenta, j, elo, ver);
    return { prueba: { v: emp.ver, m: "elo", u: String(cuenta), j: emp.j, r: emp.elo, a: emp.sal, ab: 1 }, nuevo: emp.nuevos[3], delta: emp.delta[3], emp };
  }
  /* «3G12IC…» → [[paso, letra], …], con las letras de cada versión. */
  function leeJugadas(e, n, letras) {
    if (typeof e !== "string" || !new RegExp(`^(?:[0-9a-z]*[${letras}])*$`).test(e)) return null;
    const r = [];
    let k = 0;
    for (const [, d, l] of e.matchAll(new RegExp(`([0-9a-z]*)([${letras}])`, "g"))) {
      if (d.length > 7) return null;
      k += d ? parseInt(d, 36) : 0;
      if (k >= n) return null;
      r.push([k, l]);
    }
    return r;
  }
  /* Rehace una partida VS Bots desde su prueba, con las mismas reglas que
     `TM.rehace` (una jugada anotada que no hace nada, un blando doble o una
     partida que sigue tras terminar delatan una prueba tocada) y los bots
     jugando de nuevo, los de la versión de la prueba: `v:1` y `v:2` son
     récords de antes (bots congelados), `v:3` los de ahora. Devuelve lo de
     `TM.rehace` más `derrotados`. */
  function rehace(p, tope) {
    if (p && typeof p === "object" && VERSIONES_ELO.includes(p.v)) return rehaceElo(p, tope);
    if (!p || typeof p !== "object" || !VERSIONES.includes(p.v)) return { error: "La prueba no es de esta versión del juego." };
    if (p.m !== "bots" || !DIFS.includes(p.d)) return { error: "La prueba no dice la dificultad de los bots." };
    if (typeof p.u !== "string" || !p.u || p.u.length > 128 || !Number.isSafeInteger(p.a) || p.a < 0 || p.a > 0xffffffff)
      return { error: "La prueba no trae su semilla." };
    const n = p.n;
    if (!Number.isSafeInteger(n) || n < 1 || n > (tope || 180000)) return { error: "La duración de la partida no es válida." };
    const v1 = p.v === 1;
    const jug = v1 ? TM.leeJugadas(p.e, n) : leeJugadas(p.e, n, "IDGACHBSOPQR");
    if (!jug) return { error: "Las jugadas de la prueba no se pueden leer." };
    const m = (v1 ? mundoV1 : p.v === 2 ? mundoV2 : mundo)(p.u, p.a, p.d), s = m.pozos[0];
    const fijas = [];
    let i = 0, blando = false, fin = null;
    for (let k = 0; k < n; k++) {
      for (; i < jug.length && jug[i][0] === k; i++) {
        const l = jug[i][1];
        if (l === "B" || l === "S") {
          if ((l === "B") === blando) return { error: "La prueba trae un blando imposible." };
          blando = l === "B";
          continue;
        }
        const antes = s.piezas;
        if (v1 ? s.fin || !TM.accion(s, DE_LETRA[l]) : !actua(m, DE_LETRA[l])) return { error: "La prueba trae una jugada que no se puede hacer." };
        if (s.piezas > antes) fijas.push(k);
      }
      s.blando = blando;
      const ya = s.piezas;
      fin = m.paso();
      if (s.piezas > ya) fijas.push(k);
      s.eventos.length = 0;
      if (fin) {
        if (k !== n - 1) return { error: "La partida sigue después de terminar." };
        break;
      }
    }
    if (!fin) return { error: "La partida de la prueba no termina." };
    return { puntos: s.puntos, tiempo: s.tiempo, lineas: s.lineas, piezas: s.piezas, gano: fin.gano, pasos: n, fijas, jugadas: jug,
      derrotados: derrotados(m), enviadas: m.enviadas[0] };
  }
  /* Rehace una Batalla ELO (`v:4`). La sal tiene que ser la que le toca a la
     partida `j` de esa cuenta (si no, se podría elegir rivales). Una prueba
     de abandono (`ab`) no se juega: es el último puesto. Devuelve lo de
     `rehace` más el puesto, los medios puntos y el ELO nuevo. */
  function rehaceElo(p, tope) {
    if (p.m !== "elo") return { error: "La prueba no es de la Batalla ELO." };
    if (typeof p.u !== "string" || !p.u || p.u.length > 128) return { error: "La prueba no trae su cuenta." };
    if (!Number.isSafeInteger(p.j) || p.j < 0 || p.j > 1e6) return { error: "La prueba no dice cuántas partidas llevabas." };
    if (!Number.isSafeInteger(p.r) || p.r < ELO_MIN || p.r > ELO_MAX) return { error: "La prueba no trae un ELO válido." };
    if (p.a !== salElo(p.u, p.j)) return { error: "La semilla no es la que le toca a esta partida." };
    if (p.ab === 1) {
      const ab = pruebaAbandono(p.u, p.j, p.r, p.v);
      return { abandono: true, gano: false, lugar: RIVALES + 1, s2: 0, nuevo: ab.nuevo, delta: ab.delta, pasos: 0, fijas: [], jugadas: [], tiempo: 0 };
    }
    const n = p.n;
    if (!Number.isSafeInteger(n) || n < 1 || n > (tope || 180000)) return { error: "La duración de la partida no es válida." };
    const jug = leeJugadas(p.e, n, "IDGACHBSOPQR");
    if (!jug) return { error: "Las jugadas de la prueba no se pueden leer." };
    const m = mundoElo(p.u, p.j, p.r, p.v), s = m.pozos[0];
    const fijas = [];
    let i = 0, blando = false, fin = null;
    for (let k = 0; k < n; k++) {
      for (; i < jug.length && jug[i][0] === k; i++) {
        const l = jug[i][1];
        if (l === "B" || l === "S") {
          if ((l === "B") === blando) return { error: "La prueba trae un blando imposible." };
          blando = l === "B";
          continue;
        }
        const antes = s.piezas;
        if (!actua(m, DE_LETRA[l])) return { error: "La prueba trae una jugada que no se puede hacer." };
        if (s.piezas > antes) fijas.push(k);
      }
      s.blando = blando;
      const ya = s.piezas;
      fin = m.paso();
      if (s.piezas > ya) fijas.push(k);
      s.eventos.length = 0;
      if (fin) {
        if (k !== n - 1) return { error: "La partida sigue después de terminar." };
        break;
      }
    }
    if (!fin) return { error: "La partida de la prueba no termina." };
    const r = resultadoElo(m, fin.gano);
    return { puntos: s.puntos, tiempo: s.tiempo, lineas: s.lineas, piezas: s.piezas, gano: fin.gano, pasos: n, fijas, jugadas: jug,
      derrotados: derrotados(m), enviadas: m.enviadas[0], lugar: r.lugar, s2: r.s2, nuevo: r.nuevo, delta: r.delta };
  }

  return { RIVALES, SUBE_CADA, ATAQUE_MAX, DIFS, NOMBRE_DIF, NOMBRES, PERFIL, PERSONAS, PRUEBA_V, VERSIONES, mundo, mundoV1, mundoV2, terminada,
    derrotados, grabadora, rehace, pasoBot, crearBot, decide, pasoBotV1, crearBotV1, decideV1, pasoBotV2, crearBotV2, decideV2, actua,
    VERSION_ELO, VERSIONES_ELO, ANCLAS_V5, perfilEloV4, perfilEloV5, ELO_INICIAL, ELO_MIN, ELO_MAX, SUBE_CADA_ELO, ATAQUE_MAX_ELO, PERSONAS_ELO, NOMBRES_ELO, ANCLAS,
    perfilElo, salElo, kElo, esperado, nuevoElo, emparejamiento, furia, mundoElo, resultadoElo, rehaceElo, pruebaAbandono };
});
