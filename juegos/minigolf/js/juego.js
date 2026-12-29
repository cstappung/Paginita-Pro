/* ============================================================
   PRO GOLFITO — la pantalla

   Qué hace: junta las piezas. El motor (motor.js) dice qué pasa, mundo.js
   dibuja el hoyo, bots.js piensa por los rivales y sonido.js suena; este
   archivo pone la cámara, lee el dedo, el ratón o el teclado, y lleva la
   partida de turno en turno.

   La idea que lo ordena todo: hay DOS partidas en la mano.
     · `est`  la verdad: lo que dice el registro de jugadas completo;
     · `ver`  lo que ya se mostró. Va atrás mientras una bola rueda.
   Cuando `est` tiene un golpe que `ver` no, se anima ese golpe y recién
   ahí `ver` avanza. Así la sala en línea y la partida local son lo mismo:
   en una las jugadas llegan por la red y en la otra las escribe esta página.
   ============================================================ */
(function () {
  "use strict";
  const M = MinigolfMotor,
    B = MinigolfBots,
    W = MinigolfMundo,
    S = MinigolfSonido,
    HZ = M.HZ;
  const $ = id => document.getElementById(id),
    app = $("app"),
    cv = $("lienzo"),
    c = cv.getContext("2d");
  const ONLINE = new URLSearchParams(location.search).get("modo") === "online";
  const PADRE = "minigolf-padre",
    HIJO = "minigolf-hijo";
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches; // hay gente a la que el movimiento la marea
  const esc = s => String(s).replace(/[&<>"']/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]);
  const lee = (k, d) => {
    try {
      const v = localStorage.getItem("minigolf." + k);
      return v == null ? d : JSON.parse(v);
    } catch (_) {
      return d;
    }
  };
  const guarda = (k, v) => {
    try {
      localStorage.setItem("minigolf." + k, JSON.stringify(v));
    } catch (_) {
      /* sin memoria */
    }
  };
  /* Vibrar solo después del primer toque: antes, el navegador lo rechaza y lo anota como error. */
  const tiembla = p => {
    if (vibra && navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) navigator.vibrate(p);
  };
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const COLS = ["#ff4d5e", "#3d8bff", "#ffd23f", "#2fc774", "#ff8a2b", "#b06bff", "#2ed3c6", "#ff7ac0"];
  const COLEQ = { rojo: ["#ff4d5e", "#ff9a3d", "#ff7ac0", "#ffd23f"], azul: ["#3d8bff", "#2ed3c6", "#a58bff", "#7fd4ff"] };
  const BOTS = ["Don Putt", "Bogey", "Tee Rex", "Lady Green", "Hierro 7", "Birdie", "Caddie"];

  /* ---------- 1. estado ---------- */
  let G = null; // la partida: { js, o, jugadas, yo, mirando }
  let est = null,
    ver = null; // la verdad y lo mostrado (ver arriba)
  let H = null,
    V = null,
    fijo = null,
    hVis = -1,
    giro = 0; // el hoyo que está en pantalla
  let fis = [],
    mundo = { b: {}, e: -1 }; // bolas y botones que se ven
  const GUIA = 1,
    REBOTES = 1; // línea de puntería: segundos que adelanta y rebotes que muestra
  let fase = "menu"; // menu | espera | vuelo | listo | rueda | pausa | tabla | fin
  let T = 0,
    kMio = 0,
    kAtraso = 0,
    desfase = 0; // relojes: segundos, pasos locales, atraso visual, diferencia con el servidor
  let anim = null,
    bot = null,
    enviado = -1,
    tardeDe = -1;
  let salta = false; // «Saltar a mi turno»: los bots juegan de una vez, sin mostrar sus tiros
  let apunta = null; // { dx, dy, f, modo } mientras se apunta
  let rapido = lee("rapido", false),
    alReves = lee("alReves", false),
    vibra = lee("vibra", true);
  const ahora = () => Date.now() + desfase;
  /* El reloj del mundo. En línea sale de la hora del servidor: el molino está igual en todas las pantallas. */
  const kReal = () => (ONLINE ? Math.floor((ahora() * HZ) / 1000) % 207360000 : Math.floor(kMio));
  const kVis = () => Math.max(0, Math.floor(kReal() - kAtraso));
  const esMio = () =>
    !!(G && ver && ver.fase === "jugando" && ver.turno && (ONLINE ? ver.turno === G.yo && !G.mirando : !jug(ver.turno).bot));
  const jug = u => G.js.find(j => j.uid === u) || { nombre: "?", uid: u };
  const colorDe = i => {
    const b = ver.bolas[i];
    if (!b.eq) return COLS[i % 8];
    return ver.variante === "alterno" ? COLEQ[b.eq][0] : COLEQ[b.eq][Math.floor(i / 2) % 4];
  };
  const pielDe = i => {
    const u = ver.bolas[i].uids[0],
      n = est.piel[u] != null ? est.piel[u] : jug(u).piel;
    return n || 0;
  };

  /* ---------- 2. cámara ----------
     `cam` es lo que se ve y `meta` a dónde va: cada cuadro se acerca un poco.
     Las dos están en la «hoja» de mundo.js, no en píxeles. */
  let an = 0,
    al = 0,
    dpr = 1,
    libre = { x: 0, y: 0, w: 1, h: 1 };
  const cam = { x: 0, y: 0, q: 50 },
    meta = { x: 0, y: 0, q: 50 };
  let manual = false,
    todo = false;
  /* Si el aparato no da abasto, baja la resolución del dibujo (nunca de 1): vale más que ruede suave que que se vea finísimo. */
  let calidad = 2,
    lento = 0;
  function vigila(ms) {
    // ms: lo que tardó el último cuadro
    if (ms > 250 || document.hidden || dpr <= 1 || (fase !== "rueda" && fase !== "listo")) return;
    lento = ms > 27 ? lento + ms : Math.max(0, lento - ms * 2);
    if (lento > 2200) {
      lento = 0;
      calidad = Math.max(1, dpr * 0.75);
      mide();
      hazMapita();
    }
  }
  /* El alto que de verdad se ve. En algunos Android `100dvh` incluye la barra del navegador o la de gestos y el
     pie del menú quedaba cortado: de los tres altos que da el navegador vale el menor. (Con zoom, el visual no sirve.) */
  function altoReal() {
    const v = window.visualViewport,
      L = [innerHeight, document.documentElement.clientHeight, v && Math.abs(v.scale - 1) < 0.01 ? v.height : 0].filter(x => x > 0),
      h = Math.floor(Math.min(...L)) + "px";
    if (L.length && app.style.height !== h) app.style.height = h;
  }
  function mide() {
    altoReal();
    an = app.clientWidth || innerWidth;
    al = app.clientHeight || innerHeight;
    dpr = Math.min(calidad, devicePixelRatio || 1);
    const w = Math.round(an * dpr),
      h = Math.round(al * dpr);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const arriba = $("barra").offsetHeight || 0,
      abajo = al < 480 ? 6 : 46;
    libre = { x: 0, y: arriba, w: an, h: Math.max(80, al - arriba - abajo) }; // el pedazo de pantalla que no tapan las barras
  }
  const cabe = bb => Math.min((libre.w - 14) / (bb[2] - bb[0] + 0.5), (libre.h - 10) / (bb[3] - bb[1] + 0.6));
  const QMIN = () => (Math.min(an, al) < 520 ? 50 : 56); // más chico que esto la bola no se distingue
  const entera = () => cabe(V.bb) >= QMIN() * 0.92;
  function encuadra(ya) {
    if (!V) return;
    const bb = V.bb,
      f = cabe(bb),
      cx = (bb[0] + bb[2]) / 2,
      cy = (bb[1] + bb[3]) / 2;
    if (entera() || todo) {
      meta.q = Math.min(f, 112);
      meta.x = cx;
      meta.y = cy;
    } else {
      // no cabe entera: se sigue la bola mirando hacia donde sigue el camino
      meta.q = QMIN();
      const b = foco(),
        p = V.proy(b.x, b.y, b.z),
        W2 = libre.w / meta.q / 2,
        H2 = libre.h / meta.q / 2;
      /* se encuadra el pedazo que importa: la bola y los próximos seis pasos del camino */
      const L = [p, ...camino5(b).map(a => V.proy(a[0], a[1], M.suelo0(H, a[0], a[1])))],
        medio = i => (Math.min(...L.map(a => a[i])) + Math.max(...L.map(a => a[i]))) / 2;
      let x = lim(medio(0), p[0] - W2 * 0.68, p[0] + W2 * 0.68),
        y = lim(medio(1), p[1] - H2 * 0.68, p[1] + H2 * 0.68);
      const m = al > an ? 3 : 1.2; // cuánto puede asomarse más allá de la pista: así una salida pegada al borde no queda detrás del mapita
      x = bb[2] - bb[0] + 2 * m < 2 * W2 ? cx : lim(x, bb[0] - m + W2, bb[2] + m - W2);
      y = bb[3] - bb[1] + 2 * m < 2 * H2 ? cy : lim(y, bb[1] - m + H2, bb[3] + m - H2);
      meta.x = x;
      meta.y = y;
    }
    if (ya) Object.assign(cam, meta);
  }
  /* La bola que importa ahora: la que rueda o la del turno. */
  function foco() {
    const i = anim ? anim.i : ver ? ver.bolaT : 0,
      b = (anim ? anim.S.bolas : fis)[i];
    return b && !(b.d && !anim) ? b : { x: H.tee[0], y: H.tee[1], z: H.tz };
  }
  const centro = () => [libre.x + libre.w / 2, libre.y + libre.h / 2];
  const aPantalla = p => {
    const o = centro();
    return [(p[0] - cam.x) * cam.q + o[0], (p[1] - cam.y) * cam.q + o[1]];
  };

  /* Prepara el dibujo de un hoyo: elige si va parado o acostado según la forma de la pantalla. */
  function carga(campo, idx) {
    H = M.prepara(campo, idx);
    V = null;
    fijo = null;
    if (ver && ver.fase && fase !== "menu") hud(); // el HUD primero: su alto decide el tamaño del dibujo
    manual = false;
    todo = false;
    chispas.length = 0;
    estela.length = 0;
    giros = {};
    rearma();
    encuadra(true);
    if (fase !== "menu") S.tema(campo);
    app.dataset.campo = campo;
    patron = null;
  }
  function rearma() {
    if (!H) return;
    mide();
    const lista = previo && previo.H === H && previo.firma === firma() ? previo : planea(H);
    previo = null;
    V = lista.V;
    giro = lista.g;
    giros = {};
    while (!lista.fijo) {
      const r = lista.obra.next();
      if (r.done) lista.fijo = r.value;
    } // lo que falte de pintar, de una vez
    fijo = lista.fijo;
    hazMapita();
  }
  /* Decide cómo se verá un hoyo (parado o acostado, y a qué tamaño) y deja su dibujo empezado. */
  const firma = () => [an, al, dpr, libre.y, libre.h].join();
  function planea(H1) {
    const a = W.crea(H1, 0),
      b = W.crea(H1, 1),
      g = cabe(b.bb) > cabe(a.bb) * 1.12 ? 1 : 0,
      V1 = g ? b : a,
      f = cabe(V1.bb);
    return {
      H: H1,
      V: V1,
      g,
      firma: firma(),
      fijo: null,
      obra: V1.porPartes(Math.max(Math.min(f, 112), f >= QMIN() * 0.92 ? 0 : QMIN()) * dpr * 1.04)
    };
  }
  /* Mientras se mira la tarjeta se va pintando el hoyo que viene, 7 ms por cuadro: al abrirlo ya está listo. */
  let previo = null;
  function adelanta() {
    if (!ver || ver.fase === "fin" || ver.h === hVis) return;
    if (!previo) {
      const p = ver.pista[ver.h];
      previo = planea(M.prepara(p[0], p[1]));
      return;
    }
    const L = performance.now() + 7;
    while (!previo.fijo && performance.now() < L) {
      const r = previo.obra.next();
      if (r.done) previo.fijo = r.value;
    }
  }

  /* Mapita: si el hoyo no cabe en la pantalla, una miniatura muestra dónde está cada bola, el hoyo y lo que se ve. */
  let mini = null;
  function hazMapita() {
    const x = $("mapita");
    x.hidden = entera();
    mini = null;
    if (x.hidden) return;
    const w = V.bb[2] - V.bb[0],
      h = V.bb[3] - V.bb[1],
      q = Math.min((al < 480 ? 150 : 104) / w, (al < 480 ? 96 : 150) / h),
      f = Math.min(2, dpr),
      k = x.firstElementChild;
    k.width = w * q * f;
    k.height = h * q * f;
    k.style.width = w * q + "px";
    k.style.height = h * q + "px";
    const t = document.createElement("canvas");
    t.width = k.width;
    t.height = k.height;
    const e = fijo.cv.width / fijo.w;
    const tc = t.getContext("2d");
    tc.fillStyle = V.T.fondo;
    tc.fillRect(0, 0, t.width, t.height);
    tc.save();
    tc.scale(q * f, q * f);
    tc.translate(-V.bb[0], -V.bb[1]);
    V.pintaBajo(tc);
    tc.restore();
    tc.drawImage(fijo.cv, (V.bb[0] - fijo.x) * e, (V.bb[1] - fijo.y) * e, w * e, h * e, 0, 0, t.width, t.height);
    mini = { t, q: q * f, k };
  }
  /* El mapita nunca tapa la bola ni el hoyo: se pasa a la otra esquina y, si las dos estorban, se vuelve casi transparente. */
  /* Tres puntos del camino que sigue desde una bola: a 2, 4 y 6 pasos. */
  const camino5 = b => [2, 4, 6].map(l => B.adelante(H, b.x, b.y, l, b.z, (mundo && mundo.b) || {}));
  function correMapita() {
    if (!mini || apunta) return;
    const x = $("mapita"),
      w = x.offsetWidth,
      h = x.offsetHeight,
      b = foco(),
      izq = x.classList.contains("izq"),
      y0 = x.offsetTop;
    const P = [[b.x, b.y], [H.hoyo[0], H.hoyo[1]], ...camino5(b)].map(p => aPantalla(V.proy(p[0], p[1], M.suelo0(H, p[0], p[1])))), // tampoco tapa el camino que viene
      r = 26;
    const tapa = i => P.some(p => p[1] > y0 - r && p[1] < y0 + h + r && (i ? p[0] < 10 + w + r : p[0] > an - 10 - w - r));
    const aqui = tapa(izq),
      alla = tapa(!izq);
    if (aqui && !alla) x.classList.toggle("izq");
    x.classList.toggle("tenue", aqui && alla);
  }
  function pintaMapita() {
    if (!mini || !ver) return;
    const g = mini.k.getContext("2d"),
      q = mini.q,
      p2 = p => [(p[0] - V.bb[0]) * q, (p[1] - V.bb[1]) * q],
      bolas = anim ? anim.S.bolas : fis;
    g.clearRect(0, 0, mini.k.width, mini.k.height);
    g.drawImage(mini.t, 0, 0);
    const h = p2(V.proy(H.hoyo[0], H.hoyo[1], H.hz)),
      a = p2([cam.x - libre.w / cam.q / 2, cam.y - libre.h / cam.q / 2]);
    const u = dpr,
      v = h[1] < 14 * u ? -1 : 1;
    g.fillStyle = "#111";
    g.beginPath();
    g.arc(h[0], h[1], 2.6 * u, 0, 6.3);
    g.fill(); // el hoyo es una banderita: así no se confunde con una bola
    g.strokeStyle = "#fff";
    g.lineWidth = 1.6 * u;
    g.beginPath();
    g.moveTo(h[0], h[1]);
    g.lineTo(h[0], h[1] - 12 * u * v);
    g.stroke();
    g.fillStyle = "#ffe14d";
    g.beginPath();
    g.moveTo(h[0], h[1] - 13 * u * v);
    g.lineTo(h[0] + 9 * u, h[1] - 9.5 * u * v);
    g.lineTo(h[0], h[1] - 6 * u * v);
    g.fill();
    g.lineWidth = u;
    bolas.forEach((b, i) => {
      if (b.d || !(b.en || i === ver.bolaT)) return;
      const p = p2(V.proy(b.x, b.y, b.z));
      g.fillStyle = colorDe(i);
      g.beginPath();
      g.arc(p[0], p[1], (i === ver.bolaT ? 4.5 : 3) * dpr, 0, 6.3);
      g.fill();
      g.stroke();
    });
    for (const [co, gr] of [
      ["#10182699", 4],
      ["#ffe14d", 1.7]
    ]) {
      g.strokeStyle = co;
      g.lineWidth = gr * dpr;
      g.strokeRect(a[0], a[1], (libre.w / cam.q) * q, (libre.h / cam.q) * q);
    }
  }

  /* ---------- 3. dibujar ---------- */
  let patron = null,
    giros = {};
  const chispas = [],
    estela = [],
    ambiente = [];
  function fondo() {
    // el terreno: una baldosa que se repite
    if (!patron)
      patron = [0, 1].map(i =>
        ["pirata", "volcan", "espacio"].includes(H.campo) || !i ? c.createPattern(W.pideBaldosa(H.campo, i), "repeat") : null
      );
    const o = centro(),
      x0 = cam.x - o[0] / cam.q,
      y0 = cam.y - o[1] / cam.q,
      w = an / cam.q,
      h = al / cam.q,
      e = 8 / 640;
    const pinta = (P, dx, dy, a) => {
      c.save();
      c.globalAlpha = a;
      c.translate(dx, dy);
      c.scale(e, e);
      c.fillStyle = P;
      c.fillRect((x0 - dx) / e, (y0 - dy) / e, w / e, h / e);
      c.restore();
    };
    pinta(patron[0], 0, 0, 1);
    if (patron[1]) {
      const s = Math.sin(T * 0.8);
      if (H.campo === "pirata") pinta(patron[1], s * 0.25, Math.cos(T * 0.6) * 0.12, 0.8 + s * 0.2);
      else pinta(patron[1], 0, 0, H.campo === "volcan" ? 0.72 + 0.28 * Math.sin(T * 1.7) : 0.65 + 0.35 * s);
    }
  }
  /* Copos, brasas, pétalos o luces que cruzan la pantalla: van en píxeles, no en la hoja. */
  const AMB = {
    nieve: ["#ffffff", 34, 26, 12, 2.6],
    volcan: ["#ffb04d", 22, -30, 8, 1.8],
    jardin: ["#ffd0e6", 12, 16, 22, 3.2],
    feria: ["#ffe08a", 16, -12, 6, 2],
    pirata: ["#ffffff", 0, 0, 0, 0],
    espacio: ["#a9c8ff", 10, 5, 9, 1.5]
  };
  function pintaAmbiente(dt) {
    if (calma) return;
    const A = AMB[H.campo];
    while (ambiente.length < A[1]) ambiente.push({ x: Math.random(), y: Math.random(), v: 0.5 + Math.random(), f: Math.random() * 7 });
    ambiente.length = A[1];
    c.fillStyle = A[0];
    for (const p of ambiente) {
      p.y = (p.y + (A[2] * p.v * dt) / al + 1) % 1;
      p.x = (p.x + ((A[3] + Math.sin(T + p.f) * 12) * p.v * dt) / an + 1) % 1;
      c.globalAlpha = 0.35 + 0.3 * Math.sin(T * 2 + p.f);
      c.beginPath();
      c.arc(p.x * an, p.y * al, A[4] * (0.6 + p.v * 0.5), 0, 6.3);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function pinta(dt) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!V) {
      c.fillStyle = "#123";
      c.fillRect(0, 0, an, al);
      return;
    }
    const o = centro();
    c.save();
    c.translate(o[0], o[1]);
    c.scale(cam.q, cam.q);
    c.translate(-cam.x, -cam.y);
    fondo();
    V.pintaBajo(c);
    c.drawImage(fijo.cv, fijo.x, fijo.y, fijo.w, fijo.h);
    const k = anim ? M.relojDe(anim.S) : kVis(),
      bolas = anim ? anim.S.bolas : fis,
      m = anim ? anim.S.m : mundo;
    V.quien = anim ? anim.i : ver ? ver.bolaT : 0; // cada bola ve los poderes que a ella le faltan
    V.piezasBajo(c, k, T, m);
    if (ver && fase !== "menu") {
      pintaEstela(dt);
      if (apunta || (bot && bot.muestra)) pintaMira();
    }
    if (ver && fase !== "menu" && ver.h === hVis) {
      for (const o of ver.obst) if (o.a > ver.movs) V.obstaculo(c, o, T, 0.42 + 0.12 * Math.sin(T * 5)); // los que aparecen después de este golpe
      if (poniendo && punto) {
        V.obstaculo(c, { p: poniendo, x: punto[0], y: punto[1] }, T, punto[2] ? 0.8 : 0.3);
        const q = V.proy(punto[0], punto[1], M.suelo0(H, punto[0], punto[1]));
        c.beginPath();
        c.arc(q[0], q[1], M.TRAMPAS[poniendo].r + 0.16, 0, 6.3);
        c.strokeStyle = punto[2] ? "#7dff9b" : "#ff5a5a";
        c.lineWidth = 0.06;
        c.stroke();
      }
    }
    const L = V.piezas(k, T, m, bolas);
    if (ver && fase !== "menu")
      bolas.forEach((b, i) => {
        const turno = !anim && i === ver.bolaT && ver.fase === "jugando" && (fase === "listo" || fase === "vuelo");
        if (b.d ? !(b.cae > 0) : !(b.en || turno)) return;
        const p = V.proy(b.x, b.y, b.z),
          mal = anim ? (i === anim.i ? anim.S.de : "") : turno ? ver.pesa : "", // la trampa que lleva encima
          R = 0.135 * (mal === "gigante" ? 1.8 : mal === "chica" ? 0.62 : 1),
          g = giros[i] || (giros[i] = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], p });
        if (Math.hypot(p[0] - g.p[0], p[1] - g.p[1]) < 1) g.m = W.rueda3(g.m, p[0] - g.p[0], p[1] - g.p[1], R);
        g.p = p; // la bola rueda de verdad: gira lo que avanzó
        const s = V.proy(b.x, b.y, M.suelo0(H, b.x, b.y)),
          esc1 = b.d ? Math.max(0, b.cae) : 1 + Math.min(0.5, Math.max(0, s[1] - p[1]) * 0.12);
        L.push({
          s: p[1] + 0.05 + (b.r >= 0 && H.cosas[b.r].piel === "tubo" ? -0.4 : 0),
          f: c => {
            if (!b.d) {
              c.globalAlpha = 0.32;
              W.el(c, s[0] + 0.05, s[1] + 0.03, R * 1.05, R * 0.85, "#000");
              c.globalAlpha = 1;
            }
            if (turno && !apunta) {
              const a = 0.5 + 0.5 * Math.sin(T * 4.5);
              c.globalAlpha = 0.5 + 0.4 * a;
              c.beginPath();
              c.arc(p[0], p[1] - R * 0.8, R * (1.75 + 0.35 * a), 0, 6.3);
              c.strokeStyle = "#fff";
              c.lineWidth = 0.05;
              c.stroke();
              c.globalAlpha = 1;
            }
            const po = anim ? (i === anim.i ? anim.S.po : "") : turno ? poder : "";
            if (po && !b.d) {
              // aura del poder que lleva puesto
              W.brillo(c, p[0], p[1] - R * 0.8, 0.62 + 0.06 * Math.sin(T * 8), W.PODER[po][0], 0.85);
              c.beginPath();
              c.arc(p[0], p[1] - R * 0.8, R * 1.5, 0, 6.3);
              c.strokeStyle = W.PODER[po][0];
              c.lineWidth = 0.05;
              c.stroke();
              if (po === "fantasma" && anim) c.globalAlpha = 0.55;
            }
            W.bola(c, p[0], p[1] - R * 0.8 + (b.d ? (1 - b.cae) * 0.12 : 0), R * esc1, colorDe(i), pielDe(i), g.m);
            c.globalAlpha = 1;
          }
        });
      });
    L.sort((a, b) => a.s - b.s);
    for (const x of L) x.f(c);
    pintaChispas(dt);
    if (ver && apunta) pintaFuerza();
    c.restore();
    pintaAmbiente(dt);
    if (anim && anim.S.po === "tiempo") {
      // el mundo congelado se ve azulado
      c.fillStyle = "#8fe0ff30";
      c.fillRect(0, 0, an, al);
    }
    pintaNiebla();
    pintaRotulo(bolas);
    if (confeti.length) pintaConfeti(dt);
  }
  /* Nombre sobre la bola del turno, para no perderse con 8 jugadores. */
  function pintaRotulo(bolas) {
    if (!ver || fase !== "listo" || apunta || G.js.length < 2 || ver.fase !== "jugando") return;
    const b = foco(),
      p = aPantalla(V.proy(b.x, b.y, b.z)),
      t = ver.turno === G.yo && ONLINE ? "Tú" : jug(ver.turno).nombre;
    c.font = "700 13px system-ui,sans-serif";
    const w = c.measureText(t).width + 18,
      y = p[1] - 0.45 * cam.q - 16,
      x = lim(p[0], w / 2 + 6, an - w / 2 - 6);
    W.caj(c, x - w / 2, y - 12, w, 24, 12, "#10141fd9");
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(t, x, y + 1);
  }
  /* «Niebla»: solo se ve un círculo alrededor de la bola. La ve quien la sufre, y solo mientras apunta. */
  function pintaNiebla() {
    const si = ver && ver.pesa === "niebla" && fase === "listo" && esMio();
    $("mapita").classList.toggle("nublado", !!si);
    if (!si) return;
    const b = foco(),
      p = aPantalla(V.proy(b.x, b.y, b.z)),
      r = 2.1 * cam.q,
      g = c.createRadialGradient(p[0], p[1], r * 0.45, p[0], p[1], r);
    g.addColorStop(0, "#d9e2ec00");
    g.addColorStop(1, "#d9e2ecfa");
    c.fillStyle = g;
    c.fillRect(0, 0, an, al);
  }
  function pintaEstela(dt) {
    for (const e of estela) e.a -= dt * 1.5;
    while (estela.length && estela[0].a <= 0) estela.shift();
    c.lineCap = "round";
    for (let i = 1; i < estela.length; i++) {
      const a = estela[i - 1],
        b = estela[i];
      if (b.corte) continue;
      c.globalAlpha = Math.max(0, b.a) * 0.55;
      c.strokeStyle = b.col;
      c.lineWidth = 0.17 * Math.max(0.15, b.a);
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  /* Chispas: puntitos con velocidad y gravedad, en unidades de la hoja. */
  function salpica(p, n, col, v, g, r, dura) {
    if (calma) n = Math.ceil(n / 3);
    for (let i = 0; i < n && chispas.length < 260; i++) {
      const a = Math.random() * 6.3,
        q = v * (0.3 + Math.random() * 0.7);
      chispas.push({
        x: p[0],
        y: p[1],
        vx: Math.cos(a) * q,
        vy: Math.sin(a) * q - (g ? v * 0.6 : 0),
        g: g || 0,
        r: r * (0.6 + Math.random() * 0.7),
        a: 1,
        d: 1 / (dura || 0.6),
        col: Array.isArray(col) ? col[i % col.length] : col
      });
    }
  }
  function pintaChispas(dt) {
    for (let i = chispas.length - 1; i >= 0; i--) {
      const p = chispas[i];
      p.a -= dt * p.d;
      if (p.a <= 0) {
        chispas[i] = chispas[chispas.length - 1];
        chispas.pop();
        continue;
      }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.globalAlpha = Math.min(1, p.a * 1.6);
      c.fillStyle = p.col;
      c.beginPath();
      c.arc(p.x, p.y, p.r * (0.4 + 0.6 * p.a), 0, 6.3);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  const confeti = [];
  function fiesta(n) {
    if (calma) return;
    for (let i = 0; i < n; i++)
      confeti.push({
        x: an / 2 + (Math.random() - 0.5) * an * 0.4,
        y: al * (0.3 + Math.random() * 0.2), // repartidos: si nacen a la misma altura se ve una raya
        vx: (Math.random() - 0.5) * 620,
        vy: -220 - Math.random() * 480,
        w: 5 + Math.random() * 7,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 14,
        a: 2.6 + Math.random(),
        col: COLS[i % 8]
      });
  }
  function pintaConfeti(dt) {
    for (let i = confeti.length - 1; i >= 0; i--) {
      const p = confeti[i];
      p.a -= dt;
      if (p.a <= 0 || p.y > al + 20) {
        confeti.splice(i, 1);
        continue;
      }
      p.vy += 760 * dt;
      p.vx *= 1 - 1.3 * dt;
      p.vy = Math.min(p.vy, 210);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      c.save();
      c.globalAlpha = Math.min(1, p.a);
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.fillStyle = p.col;
      c.fillRect(-p.w / 2, (-p.w / 4) * Math.abs(Math.cos(p.r * 2)), p.w, (p.w / 2) * Math.abs(Math.cos(p.r * 2)) + 1);
      c.restore();
    }
  }

  /* ---------- 4. puntería ----------
     La línea de puntos no es un adorno: es el mismo motor simulando ese
     golpe en este instante. Muestra el primer tramo y un rebote. */
  const colF = f => (f < 0.5 ? `hsl(${130 - f * 150},90%,58%)` : `hsl(${55 - (f - 0.5) * 110},95%,58%)`); // verde → amarillo → rojo
  function ruta(t, i) {
    const b = Object.assign({}, fis[i], { en: true }),
      sim = M.arranca(H, [b], mundo, 0, Object.assign({ k: kVis() }, t)),
      P = [V.proy(b.x, b.y, b.z)],
      max = Math.round(GUIA * HZ);
    let muros = 0,
      visto = 0,
      fin = "";
    while (sim.n < max && !fin) {
      if (M.paso(sim)) fin = sim.bolas[0].d ? "hoyo" : "quieta";
      for (; visto < sim.ev.length; visto++) {
        const e = sim.ev[visto].e;
        if (e === "muro" || e === "tope" || e === "movil") {
          if (++muros > REBOTES) fin = "rebote";
        } else if (e === "riel" || e === "agua") fin = e;
      }
      if (fin !== "agua") {
        const q = sim.bolas[0],
          p = V.proy(q.x, q.y, q.z),
          a = P[P.length - 1];
        if ((p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2 > 0.045) P.push(p);
      }
    }
    return { P, fin };
  }
  /* «Mareo»: el golpe sale hacia donde apunta la flecha en ese instante, y la flecha se mece sola. */
  const sufre = p => !!ver && ver.pesa === p && esMio();
  function mece(t) {
    if (!sufre("mareo")) return t;
    const a = 0.24 * Math.sin(T * 2.1) + 0.09 * Math.sin(T * 3.7);
    return Object.assign({}, t, { dx: t.dx * Math.cos(a) - t.dy * Math.sin(a), dy: t.dx * Math.sin(a) + t.dy * Math.cos(a) });
  }
  function pintaMira() {
    if (apunta && sufre("ciego")) return;
    const t = apunta ? mece(apunta) : bot.muestra;
    if (t.f < 0.02) return;
    const r = ruta({ dx: t.dx, dy: t.dy, f: t.f, p: apunta ? poder : t.p, d: ver.pesa }, ver.bolaT),
      n = r.P.length,
      y = -0.108;
    for (let i = 1; i < n; i++) {
      const q = 1 - (i / n) * (r.fin === "hoyo" ? 0.1 : 0.75);
      c.globalAlpha = q * 0.5;
      W.el(c, r.P[i][0] + 0.02, r.P[i][1] + y + 0.03, 0.05, 0.05, "#000");
      c.globalAlpha = q;
      W.el(c, r.P[i][0], r.P[i][1] + y, 0.042 + q * 0.018, 0.042 + q * 0.018, "#fff");
    }
    c.globalAlpha = 1;
    if (r.fin === "hoyo") {
      const h = V.proy(H.hoyo[0], H.hoyo[1], H.hz);
      c.beginPath();
      c.arc(h[0], h[1], 0.36 + 0.05 * Math.sin(T * 9), 0, 6.3);
      c.strokeStyle = "#7dff9b";
      c.lineWidth = 0.07;
      c.stroke();
    }
  }
  function pintaFuerza() {
    // flecha y aro de fuerza alrededor de la bola
    const b = foco(),
      p = V.proy(b.x, b.y, b.z),
      t = mece(apunta),
      u = V.vec(t.dx, t.dy),
      f = apunta.f,
      col = colF(f),
      y = p[1] - 0.108;
    if (f < 0.02) return;
    const l = 0.42 + f * 1.15,
      x1 = p[0] + u[0] * 0.24,
      y1 = y + u[1] * 0.24,
      x2 = p[0] + u[0] * l,
      y2 = y + u[1] * l,
      n = [-u[1], u[0]];
    if (sufre("ciego")) {
      // a ciegas: queda el aro de fuerza, sin flecha
      c.beginPath();
      c.arc(p[0], y, 0.29, -Math.PI / 2, -Math.PI / 2 + 6.283 * f);
      c.strokeStyle = col;
      c.lineWidth = 0.09;
      c.stroke();
      return;
    }
    c.beginPath();
    c.moveTo(x1 + n[0] * 0.05, y1 + n[1] * 0.05);
    c.lineTo(x2 + n[0] * 0.08, y2 + n[1] * 0.08);
    c.lineTo(x2 + n[0] * 0.2, y2 + n[1] * 0.2);
    c.lineTo(x2 + u[0] * 0.27, y2 + u[1] * 0.27);
    c.lineTo(x2 - n[0] * 0.2, y2 - n[1] * 0.2);
    c.lineTo(x2 - n[0] * 0.08, y2 - n[1] * 0.08);
    c.lineTo(x1 - n[0] * 0.05, y1 - n[1] * 0.05);
    c.closePath();
    c.lineJoin = "round";
    c.strokeStyle = "#10141fcc";
    c.lineWidth = 0.09;
    c.stroke();
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.arc(p[0], y, 0.29, 0, 6.3);
    c.strokeStyle = "#0007";
    c.lineWidth = 0.09;
    c.stroke();
    c.beginPath();
    c.arc(p[0], y, 0.29, -Math.PI / 2, -Math.PI / 2 + 6.283 * f);
    c.strokeStyle = col;
    c.lineWidth = 0.075;
    c.stroke();
  }
  /* De píxeles arrastrados a golpe. Tirachinas: se tira hacia atrás y sale hacia adelante. */
  function deArrastre(px, py) {
    const l = Math.hypot(px, py),
      muerto = 12,
      max = lim(Math.min(an, al) * 0.36, 110, 230),
      s = alReves ? 1 : -1;
    if (l < muerto) return { dx: 0, dy: 1, f: 0 };
    const u = [(px / l) * s, (py / l) * s],
      w = giro ? [u[1], u[0]] : [u[0], -u[1]]; // de la hoja al mundo
    return { dx: w[0], dy: w[1], f: lim((l - muerto) / max, 0.02, 1) };
  }
  /* El poder elegido para el próximo golpe, y el último enviado (por si la sala no pudo anotarlo). */
  let poder = "",
    gastado = "";
  const miBolsa = () => (ver && ver.bolsa && fase === "listo" && ver.fase === "jugando" && esMio() && enviado !== est.movs ? ver.bolsa[ver.bolaT] : []);
  /* Tocar un poder lo prepara; tocarlo de nuevo lo guarda. */
  function elige(p) {
    if (!miBolsa().includes(p)) return;
    poder = poder === p ? "" : p;
    S.suena(poder ? "usa" : "clic");
    if (poder) cartel(`${M.PODERES[p].ico} ${M.PODERES[p].nombre}<small>${M.PODERES[p].que}</small>`, "bien", 1700);
    pintaBolsa();
    estado();
  }
  const vistos = new Set(String(lee("poderes", "")).split(",")); // los que ya se explicaron
  const fichas = {}; // el dibujo de cada poder para los botones, hecho una sola vez
  function ficha(p) {
    if (!fichas[p]) {
      const k = document.createElement("canvas");
      k.width = k.height = 96;
      W.poder(k.getContext("2d"), 48, 46, 40, p);
      fichas[p] = k.toDataURL();
    }
    return fichas[p];
  }
  function pintaBolsa() {
    const L = miBolsa(),
      x = $("poderes"),
      firma = L.join() + "|" + poder;
    if (x.dataset.f === firma) return;
    x.dataset.f = firma;
    x.hidden = !L.length;
    let puesto = false; // con dos iguales se marca solo uno
    x.innerHTML = L.map((p, i) => {
      const si = p === poder && !puesto;
      if (si) puesto = true;
      const d = M.PODERES[p];
      return `<button type="button" data-p="${p}" aria-pressed="${si}" title="${d.nombre}: ${d.que} (tecla ${i + 1})" aria-label="${d.nombre}: ${d.que}" style="--c:${W.PODER[p][0]}"><img src="${ficha(p)}" alt=""></button>`;
    }).join("");
  }
  /* ---- trampas y obstáculos ----
     Se lanzan cuando uno quiera, también en turno ajeno o con la bola rodando.
     `poniendo`: el obstáculo que espera un toque en la pista; `punto`: dónde está el dedo y si ahí se puede. */
  let poniendo = "",
    punto = null,
    abierta = "", // la trampa cuya lista de rivales está abierta
    avisadas = 0; // cuántos lanzamientos ya se anunciaron
  /* La bola de la persona que tiene el aparato (con varias personas en el mismo, la del turno). */
  function miBola() {
    if (!G || !ver || ver.fase !== "jugando" || G.mirando) return -1;
    const h = G.js.filter(j => !j.bot),
      u = ONLINE ? G.yo : h.length === 1 ? h[0].uid : esMio() ? ver.turno : "";
    return est.fuera[u] ? -1 : ver.bolas.findIndex(b => b.uids.includes(u));
  }
  function misMalas() {
    const i = miBola();
    if (i < 0) return [];
    const L = ver.malas[i].slice();
    for (const l of est.lanzadas.slice(ver.lanzadas.length)) if (l.i === i) L.splice(L.indexOf(l.p), 1); // las recién lanzadas ya no están
    return L;
  }
  const quienTira = i => (ONLINE ? G.yo : G.js.filter(j => !j.bot).length === 1 ? G.js.find(j => !j.bot).uid : ver.bolas[i].uids.includes(ver.turno) ? ver.turno : ver.bolas[i].uids[0]);
  const rivales = i => ver.bolas.map((_, q) => q).filter(q => q !== i && !(ver.bolas[q].eq && ver.bolas[q].eq === ver.bolas[i].eq) && ver.bolas[q].uids.some(u => !est.fuera[u]) && !est.cae[q] && !(est.h + 1 >= est.pista.length && est.fis[q].d)); // quien ya terminó el último hoyo no tiene próximo turno
  const nomBola = q => (ver.variante === "alterno" ? "Equipo " + ver.bolas[q].eq : jug(ver.bolas[q].uids[0]).nombre);
  function cierraTrampas() {
    poniendo = abierta = "";
    punto = null;
    pintaTrampas();
    estado();
  }
  /* Tocar una trampa: con un solo rival se lanza; con varios se elige; un obstáculo espera un toque en la pista. */
  function usaTrampa(p) {
    if (!misMalas().includes(p)) return;
    const era = poniendo || abierta;
    cierraTrampas();
    if (era === p) return;
    if (M.TRAMPAS[p].pone) {
      if (est.h !== hVis) return;
      poniendo = p;
      S.suena("clic");
      cartel(`${M.TRAMPAS[p].ico} ${M.TRAMPAS[p].nombre}<small>${M.TRAMPAS[p].que}. Toca la pista donde lo quieres.</small>`, "", 1500);
    } else {
      const L = rivales(miBola());
      if (!L.length) return cartel("Ahora no hay a quién lanzársela", "", 1200);
      if (L.length === 1) return lanza(p, L[0]);
      abierta = p;
      S.suena("clic");
    }
    pintaTrampas();
    estado();
  }
  function lanza(p, a) {
    const i = miBola();
    cierraTrampas();
    if (i < 0) return;
    S.suena("trampa");
    escribe({ t: "trampa", uid: quienTira(i), p, a });
    pintaTrampas();
  }
  /* Del dedo a la pista: se afina con la altura del suelo. */
  function apuntaObst(s) {
    const o = centro(),
      u = cam.x + (s[0] - o[0]) / cam.q,
      v = cam.y + (s[1] - o[1]) / cam.q;
    let w = V.mundo(u, v, 0);
    for (let i = 0; i < 3; i++) w = V.mundo(u, v, M.suelo0(H, w[0], w[1]));
    const x = Math.round(w[0] * 100) / 100,
      y = Math.round(w[1] * 100) / 100;
    punto = [x, y, est.h === hVis && M.puedePoner(H, est.fis, est.obst, poniendo, x, y)];
  }
  function ponObst() {
    if (!poniendo || !punto) return;
    if (!punto[2]) {
      S.suena("pena");
      cartel("Ahí no se puede<small>Ni pegado a una bola, ni al hoyo, ni en el agua</small>", "malo", 1300);
      return;
    }
    const p = poniendo,
      [x, y] = punto,
      i = miBola();
    cierraTrampas();
    if (i < 0) return;
    S.suena("pone");
    tiembla(15);
    escribe({ t: "trampa", uid: quienTira(i), p, x, y, h: est.h });
    pintaTrampas();
  }
  /* Un bot (o quien juega con mando) lanza sin apuntar: a un rival al azar, o en el camino de su bola. */
  function lanzaSola(i, p, uid) {
    if (!M.TRAMPAS[p].pone) {
      const L = rivales(i);
      if (L.length) escribe({ t: "trampa", uid, p, a: L[Math.floor(Math.random() * L.length)] });
      return !!L.length;
    }
    const L = ver.bolas.map((_, q) => q).filter(q => q !== i && !(ver.bolas[q].eq && ver.bolas[q].eq === ver.bolas[i].eq) && est.fis[q].en && !est.fis[q].d);
    if (!L.length || est.h !== hVis) return false;
    const b = est.fis[L[Math.floor(Math.random() * L.length)]];
    for (const l of [2, 2.6, 1.6, 3.4, 4.4]) {
      const [x, y] = B.adelante(H, b.x, b.y, l, b.z, mundo.b).map(v => Math.round(v * 100) / 100);
      if (M.puedePoner(H, est.fis, est.obst, p, x, y)) {
        escribe({ t: "trampa", uid, p, x, y, h: est.h });
        return true;
      }
    }
    return false;
  }
  function pintaTrampas() {
    const x = $("trampas"),
      L = fase === "menu" || fase === "vuelo" || fase === "tabla" || fase === "fin" ? [] : misMalas(),
      R = abierta && L.includes(abierta) ? rivales(miBola()) : [],
      firma = [L.join(), poniendo, abierta, R.join()].join("|");
    if (poniendo && !L.includes(poniendo)) {
      poniendo = "";
      punto = null;
    }
    x.classList.toggle("der", $("mapita").classList.contains("izq") && !$("mapita").hidden);
    if (x.dataset.f === firma) return;
    x.dataset.f = firma;
    x.hidden = !L.length;
    let puesta = false;
    $("t-fichas").innerHTML = L.map((p, i) => {
      const d = M.TRAMPAS[p],
        si = !puesta && (p === poniendo || p === abierta);
      if (si) puesta = true;
      return `<button type="button" data-t="${p}" aria-pressed="${si}" title="${d.nombre}: ${d.que} (tecla ${i + 4})" aria-label="${d.nombre}: ${d.que}" style="--c:${W.PODER[p][0]}"><img src="${ficha(p)}" alt=""></button>`;
    }).join("");
    $("rivales").hidden = !R.length;
    $("rivales").innerHTML = R.length
      ? `<p>${M.TRAMPAS[abierta].ico} ¿A quién?</p>` + R.map(q => `<button type="button" data-a="${q}" style="--c:${colorDe(q)}"><i></i><span translate="no">${esc(nomBola(q))}</span></button>`).join("")
      : "";
  }
  /* Cuenta en pantalla lo que se acaba de lanzar. */
  function anunciaTrampas() {
    const L = ver.lanzadas;
    if (L.length <= avisadas) {
      avisadas = L.length;
      return;
    }
    const l = L[L.length - 1],
      d = M.TRAMPAS[l.p],
      yo = miBola(),
      de = ONLINE && l.uid === G.yo ? "Tú" : jug(l.uid).nombre;
    avisadas = L.length;
    if (salta) return;
    if (l.i !== yo || G.js.filter(j => !j.bot).length > 1) S.suena(d.pone ? "pone" : "trampa");
    cartel(
      `${d.ico} ${d.nombre}<small><span translate="no">${esc(de)}</span> → ${d.pone ? "la pista, por una vuelta" : l.a === yo ? "tú, en tu próximo turno" : `<span translate="no">${esc(nomBola(l.a))}</span>`}</small>`,
      l.a === yo && l.i !== yo ? "malo" : "",
      1500
    );
  }
  function pega(t) {
    // ¡el golpe!
    if (fase !== "listo" || !ver || t.f < 0.02) return;
    t = mece(t);
    const l = Math.hypot(t.dx, t.dy),
      j = {
        t: "tiro",
        uid: ver.turno,
        dx: Math.round((t.dx / l) * 1e5) / 1e5,
        dy: Math.round((t.dy / l) * 1e5) / 1e5,
        f: Math.round(t.f * 1000) / 1000,
        r: kVis()
      },
      p = t.p != null ? t.p : poder; // el bot trae el suyo; a la persona le vale el que tocó
    if (p) j.p = p;
    gastado = jug(ver.turno).bot ? "" : p;
    poder = "";
    enviado = est.movs;
    enviadoT = Date.now();
    manual = false;
    todo = false;
    if (!ver.turno || !jug(ver.turno).bot) guarda("visto", 1);
    $("pista-ayuda").hidden = true;
    apunta = null;
    bot = null;
    tiembla(12);
    escribe(j);
    hud();
  }

  /* ---------- 5. la partida ---------- */
  function escribe(j) {
    if (ONLINE) {
      manda("jugar", { j });
      return;
    }
    G.jugadas.push(Object.assign({ at: Date.now() }, j));
    est = M.reducir(G.jugadas, G.js, G.o);
    avanza();
  }
  /* ¿Hay un golpe sin mostrar? Busca el tramo del registro que llega justo hasta él. */
  function siguiente() {
    if (!est || est.movs <= ver.movs) return null;
    const meta1 = est.movs - ver.movs > 3 ? est.movs : ver.movs + 1; // quien entra tarde ve solo el último
    if (meta1 === est.movs) return est;
    for (let i = 1; i <= G.jugadas.length; i++) {
      const e = M.reducir(G.jugadas.slice(0, i), G.js, G.o);
      if (e.movs === meta1) return e;
    }
    return est;
  }
  function avanza() {
    if (!ver || fase !== "listo") return;
    const e = siguiente();
    if (!e) {
      if (est !== ver) {
        const era = ver.turno + ver.fase;
        ver = est;
        if (ver.fase === "fin") return acaba();
        if (era !== ver.turno + ver.fase) turno();
        else hud();
      }
      return;
    }
    const u = e.ultimo;
    apunta = null;
    bot = null;
    if (!u || u.tarde) {
      ver = ponVer(e);
      cartel("⏰ ¡Tiempo! +1 golpe", "malo");
      S.suena("pena");
      fase = "pausa";
      luego(1100, trasGolpe);
      hud();
      return;
    }
    if (u.h !== hVis) {
      irA(u.h);
      fis = u.antes.bolas.map(b => Object.assign({}, b));
      mundo = u.antes.m;
    }
    /* arranca la misma simulación que hizo el motor, pero de a poquito */
    const sim = M.arranca(H, u.entra, u.antes.m, u.bola, u.tiro);
    fis.forEach((b, i) => {
      if (b.d) sim.bolas[i].d = true;
    });
    anim = { S: sim, i: u.bola, e, resto: 0, ev: 0 };
    fase = "rueda";
    estela.length = 0;
    if (salta) {
      hud();
      return;
    }
    const b = sim.bolas[u.bola];
    S.suena("golpe", Math.hypot(b.vx, b.vy));
    if (sim.po) {
      const d = M.PODERES[sim.po],
        q = jug(u.uid);
      S.suena("usa");
      cartel(`${d.ico} ${d.nombre}${G.js.length > 1 ? `<small translate="no">${esc(ONLINE && u.uid === G.yo ? "Tú" : q.nombre)}</small>` : ""}`, "bien", 900);
      salpica(V.proy(b.x, b.y, b.z), 22, [W.PODER[sim.po][0], "#ffffff"], 1.7, 0, 0.05, 0.6);
    }
    salpica(V.proy(b.x, b.y, b.z), 7, "#ffffff", 1.1, 0, 0.035, 0.3);
    hud();
  }
  function ponVer(e) {
    fis = e.fis && e.h === hVis ? e.fis : e.ultimo && !e.ultimo.tarde ? e.ultimo.bolas : fis;
    if (e.h === hVis) mundo = e.mundo;
    else if (e.ultimo.m) mundo = e.ultimo.m;
    const v = Object.assign({}, e);
    if (e.h !== hVis || e.fase === "fin") v.golpesVis = e.ultimo.golpes;
    return v;
  }
  const pend = new Set();
  function luego(ms, f) {
    const g = G,
      i = setTimeout(
        () => {
          pend.delete(i);
          if (g === G) f();
        },
        ms / (rapido && !ONLINE ? 1.8 : 1)
      );
    pend.add(i);
  }
  const olvida = () => {
    pend.forEach(clearTimeout);
    pend.clear();
  };

  /* La bola está rodando: avanza la simulación tantos pasos como tiempo pasó. */
  function rueda(dt) {
    const A = anim,
      sim = A.S,
      ajeno = !ONLINE && jug(A.e.ultimo.uid).bot,
      vel = ajeno && salta ? 400 : ajeno && rapido ? 4 : sim.n > HZ * 5 ? 1.8 : ajeno ? 1.3 : 1;
    A.resto += dt * HZ * vel;
    let fin = false;
    while (A.resto >= 1 && !fin) {
      A.resto--;
      fin = M.paso(sim);
      if (ajeno && salta) continue;
      for (; A.ev < sim.ev.length; A.ev++) suceso(sim.ev[A.ev], sim, A);
      if (sim.n % 3 === 0) {
        const b = sim.bolas[A.i],
          p = V.proy(b.x, b.y, b.z),
          a = estela[estela.length - 1];
        if (!b.d && !b.q)
          estela.push({ x: p[0], y: p[1] - 0.1, a: 1, col: colorDe(A.i), corte: !a || Math.hypot(a.x - p[0], a.y - p[1]) > 0.9 });
      }
    }
    if (!fin) return;
    kAtraso = ONLINE ? kReal() - sim.k : 0;
    if (!ONLINE) kMio = sim.k;
    if (Math.abs(kAtraso) > HZ * 30) kAtraso = 0;
    const caen = sim.bolas.map(b => b.cae);
    anim = null;
    fase = "pausa";
    const antes = ver;
    ver = ponVer(A.e);
    fis = fis.map((b, i) => (caen[i] > 0 ? Object.assign({}, b, { cae: caen[i] }) : b));
    luego(salta ? 60 : anuncia(A.e, A.por), trasGolpe);
    hud();
  }
  const AGUA = { agua: "💦 ¡Al agua! +1", lava: "🔥 ¡A la lava! +1", fuera: "¡Fuera de la pista! +1" };
  function suceso(e, sim, A) {
    const p = V.proy(e.x, e.y, e.z || 0),
      co = e.c != null ? H.cosas[e.c] : null;
    if (e.e === "hoyo") {
      const b = sim.bolas[e.i];
      b.cae = 1;
      const n = e.i === A.i ? A.e.ultimo.golpes[e.i] : 9;
      S.suena(n === 1 ? "uno" : "hoyo");
      salpica([p[0], p[1] - 0.1], n === 1 ? 60 : 24, ["#ffe14d", "#ffffff", colorDe(e.i)], 2.4, 5, 0.06, 0.9);
      tiembla(n === 1 ? [30, 40, 60] : 30);
      return;
    }
    if (e.e === "agua") {
      const l =
        e.por === "agua" || (e.por === "fuera" && H.campo === "pirata")
          ? "agua"
          : (e.por === "lava" && H.campo !== "espacio") || (e.por === "fuera" && H.campo === "volcan")
            ? "lava"
            : "fuera";
      S.suena(l);
      salpica(
        p,
        26,
        l === "agua" ? ["#bfefff", "#ffffff", "#5cc8ee"] : l === "lava" ? ["#ff7a22", "#ffd34d", "#ffffff"] : ["#ffffff", "#a9b7ff"],
        1.9,
        6,
        0.06,
        0.8
      );
      estela.length = 0;
      if (e.i === A.i) A.por = l;
      return;
    }
    if (e.e === "riel") {
      S.suena(co.piel === "canon" ? "canon" : co.piel === "portal" ? "portal" : "riel");
      V.golpe(e.c, T);
      if (co.piel === "canon") salpica([p[0], p[1] - 0.5], 26, ["#dddddd", "#ffb04d", "#8a8f9c"], 2, -0.5, 0.11, 0.9);
      return;
    }
    if (e.e === "tope" || e.e === "salto") V.golpe(e.c, T);
    S.suena(e.e, e.v);
    if (e.e === "rebotin") salpica([p[0], p[1] - 0.1], 12, ["#ff4f7a", "#ffffff"], 1.8, 0, 0.05, 0.45);
    if (e.e === "muro" && e.v > 1.2) salpica([p[0], p[1] - 0.1], 5, "#ffffff", 0.9, 0, 0.035, 0.3);
    else if (e.e === "arena") salpica(p, 14, ["#f4dca0", "#d8b56a"], 1.1, 4, 0.045, 0.5);
    else if (e.e === "tope" || e.e === "movil") salpica([p[0], p[1] - 0.1], 12, ["#ffe14d", "#ff7ac0", "#ffffff"], 1.8, 0, 0.05, 0.45);
    else if (e.e === "bola") salpica([p[0], p[1] - 0.1], 9, "#ffffff", 1.4, 0, 0.04, 0.35);
    else if (e.e === "estrella") {
      salpica([p[0], p[1] - 0.2], 26, ["#ffe14d", "#fff6c0"], 2, 3, 0.06, 0.8);
      cartel(G.js.length > 1 ? "⭐ ¡Estrella!<small>Si empatan en golpes, gana quien tenga más</small>" : "⭐ ¡Estrella!", "oro", 1500);
    } else if (e.e === "poder") {
      const mala = M.TRAMPAS[e.p],
        d = mala || M.PODERES[e.p],
        mia = e.i === A.i && !jug(A.e.ultimo.uid).bot && (!ONLINE || A.e.ultimo.uid === G.yo);
      salpica([p[0], p[1] - 0.25], 28, [W.PODER[e.p][0], "#ffffff"], 2, 2, 0.06, 0.8);
      const nuevo = mia && !vistos.has(e.p); // la explicación, solo la primera vez que recoges cada uno
      if (nuevo) {
        vistos.add(e.p);
        guarda("poderes", [...vistos].join());
      }
      cartel(nuevo ? `${d.ico} ${d.nombre}<small>${d.que}. ${mala ? "Tócala cuando quieras usarla" : "Tócalo abajo antes de pegar"}.</small>` : `${d.ico} ${d.nombre}`, "oro", nuevo ? 2400 : 800);
    } else if (e.e === "salva") {
      salpica(p, 24, ["#ff9138", "#ffffff", "#bfefff"], 1.8, 5, 0.06, 0.8);
      cartel("🛟 ¡Salvado!", "bien", 1000);
      estela.length = 0;
    } else if (e.e === "boton") cartel("🔓 ¡Puerta abierta!", "bien", 1000);
    else if (e.e === "salto") salpica(p, 20, ["#dff7ff", "#8fe6ff"], 1.6, 3, 0.07, 0.7);
  }
  /* El cartel de cómo salió el golpe. Devuelve cuánto esperar antes de seguir. */
  function anuncia(e, por) {
    const u = e.ultimo,
      b = u.bolas[u.bola],
      n = u.golpes[u.bola],
      d = n - u.par;
    if (b.d) {
      if (n === 1) {
        cartel("🎉 ¡HOYO EN UNO!", "oro", 2300);
        fiesta(150);
        return 2300;
      }
      cartel(
        d <= -2 ? "🦅 ¡Águila!" : d === -1 ? "🐦 ¡Birdie!" : d === 0 ? "👍 Par" : d === 1 ? "Bogey" : n + " golpes",
        d < 0 ? "oro" : d === 0 ? "bien" : "",
        1200
      );
      if (d < 0) fiesta(36);
      return 1300;
    }
    if (n >= H.tope) {
      cartel("Tope de " + H.tope + " golpes", "malo", 1200);
      return 1300;
    }
    if (b.out) {
      cartel(AGUA[por || "fuera"], "malo", 1000);
      return 1000;
    }
    return 420;
  }
  function trasGolpe() {
    if (ver.fase === "fin" || ver.h !== hVis) salta = false;
    if (ver.fase === "fin") {
      fase = "tabla";
      tabla(true, 3600);
      luego(3600, () => {
        if (fase === "tabla") acaba();
      });
      return;
    }
    if (ver.h !== hVis) {
      fase = "tabla";
      previo = null;
      tabla(true, ONLINE ? 5200 : 6000);
      luego(ONLINE ? 5200 : 6000, () => {
        if (fase === "tabla") sigueHoyo();
      });
      return;
    }
    fase = "listo";
    turno();
    avanza();
  }
  function sigueHoyo() {
    if (fase !== "tabla") return;
    $("hoja").hidden = true;
    if (ver.fase === "fin") return acaba();
    irA(ver.h);
    vuela();
  }
  function irA(h) {
    hVis = h;
    carga(ver.pista[h][0], ver.pista[h][1]);
    fis = ver.h === h ? ver.fis : fis;
    mundo = ver.h === h ? ver.mundo : { b: {}, e: -1, p: {}, o: [] };
  }
  /* Presentación del hoyo: en un mapa grande se ve entero primero y después la cámara baja a la salida. */
  let vuelo = 0;
  function vuela() {
    fase = "vuelo";
    vuelo = 0;
    delete ver.golpesVis;
    hud();
    encuadra(true);
    if (!entera() && !calma) {
      cam.x = (V.bb[0] + V.bb[2]) / 2;
      cam.y = (V.bb[1] + V.bb[3]) / 2;
      cam.q = cabe(V.bb) * 0.97;
    }
    const n = M.CAMPOS[H.campo];
    cartel(
      `<small>${n.icono} ${esc(n.nombre)}</small>${esc(H.nombre)}<small>Hoyo ${hVis + 1} de ${ver.pista.length} · Par ${H.par}</small>`,
      "titulo",
      1900
    );
    luego(calma ? 900 : entera() ? 1500 : 3000, () => {
      if (fase !== "vuelo") return;
      fase = "listo";
      turno();
      avanza();
    });
  }
  /* Un toque, Espacio o Enter se saltan la presentación. */
  function saltaVuelo() {
    if (fase !== "vuelo" || vuelo < 0.3) return;
    olvida();
    $("cartel").className = "";
    fase = "listo";
    turno();
    avanza();
  }
  /* Le toca a alguien. */
  function turno() {
    bot = null;
    apunta = null;
    tecl = null;
    poder = "";
    delete ver.golpesVis;
    estela.length = 0;
    /* En tu turno la cámara siempre vuelve a tu bola, aunque hayas estado paseando por el mapa. */
    if (esMio()) {
      manual = false;
      todo = false;
    }
    if (!manual) encuadra();
    hud();
    if (ver.fase !== "jugando") return;
    const j = jug(ver.turno);
    if (esMio()) {
      salta = false;
      if (G.js.length > 1) {
        S.suena("turno");
        if (ONLINE) tiembla(25);
        if (ver.pesa) {
          S.suena("trampa");
          cartel(`${M.TRAMPAS[ver.pesa].ico} ${M.TRAMPAS[ver.pesa].nombre}<small>${M.TRAMPAS[ver.pesa].te}</small>`, "malo", 2300);
        } else cartel(
          ONLINE || G.js.filter(q => !q.bot).length < 2 ? "¡Tu turno!" : "Juega " + `<span translate="no">${esc(j.nombre)}</span>`,
          "turno",
          900
        );
      }
      ayuda();
    } else if (j.bot) {
      const i = ver.bolaT;
      /* a veces lanza una trampa antes de pegar */
      if (ver.malas[i].length && Math.random() < 0.55) lanzaSola(i, ver.malas[i][0], j.uid);
      const
        k0 = kVis() + (rapido || salta ? 0 : 100),
        eq = ver.equipos && (q => ver.bolas[q].eq === ver.bolas[i].eq),
        en = fis.map((b, q) => Object.assign({}, b, { en: b.en || q === i }));
      bot = {
        g: B.plan(H, en, mundo, i, k0, j.nivel || "medio", Math.random, eq, rapido || salta ? 0.6 : 1.4, ver.bolsa[i], ver.pesa),
        t: null,
        desde: T,
        muestra: null
      };
    }
  }
  function piensa() {
    // el bot calcula 5 ms por cuadro y después espera SU instante
    const L = performance.now() + (salta ? 30 : rapido || T - bot.desde > 0.9 ? 11 : 6);
    while (!bot.t && performance.now() < L) {
      const r = bot.g.next();
      if (r.done) bot.t = r.value;
    }
    if (!bot.t) return;
    if (salta) {
      kMio = Math.max(kMio, bot.t.k);
      pega(bot.t);
      return;
    } // el reloj del mundo se adelanta hasta el instante que eligió
    const falta = (bot.t.k - kVis()) / HZ;
    if (falta < 0.75) bot.muestra = { p: bot.t.p, dx: bot.t.dx, dy: bot.t.dy, f: bot.t.f * lim(1 - falta / 0.75, 0.05, 1) };
    if (falta <= 0 && T - bot.desde > (rapido ? 0.15 : 0.6)) {
      const t = bot.t;
      pega(t);
    }
  }

  /* ---------- 6. textos encima de la pista ---------- */
  let relojCartel = 0;
  function cartel(h, tipo, ms) {
    const x = $("cartel");
    x.innerHTML = h;
    x.className = "ve " + (tipo || "");
    clearTimeout(relojCartel);
    relojCartel = setTimeout(() => {
      x.className = "";
    }, ms || 1100);
  }
  function ayuda() {
    const a = $("pista-ayuda");
    a.hidden = !!lee("visto", 0);
    if (a.hidden) return;
    const b = foco(),
      pad = window.Mando && Mando.conectado();
    a.classList.toggle("alto", aPantalla(V.proy(b.x, b.y, 0))[1] > al * 0.55); // que no tape la bola
    a.innerHTML = `<i class="dedo"></i><b>${pad ? "Apunta con la palanca y pega con el botón de abajo" : alReves ? "Arrastra hacia donde quieres pegar" : "Arrastra hacia atrás y suelta"}</b><span>${pad ? "Izquierda y derecha giran; arriba y abajo cambian la fuerza." : matchMedia("(pointer:coarse)").matches ? "Desde cualquier parte de la pantalla. Con dos dedos mueves la cámara." : "Mientras más lejos, más fuerte. También sirven las flechas y Espacio."}</span>`;
  }
  const difTxt = d => (d === 0 ? "E" : d > 0 ? "+" + d : "−" + -d); // como en la tele: E es «en el par»
  function hud() {
    if (!ver) return;
    anunciaTrampas();
    const act = ver.golpesVis || ver.golpes;
    $("f-hoyo").textContent = hVis + 1 + "/" + ver.pista.length;
    $("f-nombre").innerHTML = esc(H.nombre) + "<small>" + ["", "🟢", "🟡", "🔴"][H.nv] + " Par " + H.par + "</small>";
    const L = $("jugadores"),
      M1 = Object.fromEntries(ver.marcador.map(f => [f.id, f]));
    L.classList.remove("corto", "sinpar", "mini", "muchos");
    /* en «Mejor bola» van primero los dos totales de equipo: eso es lo que decide */
    const equipos =
      ver.variante === "mejor"
        ? ["rojo", "azul"]
            .filter(q => M1[q])
            .map(q => `<div role="listitem" class="jug eq" title="Equipo ${q}: total contra el par" style="--c:${COLEQ[q][0]}"><i></i><b>${difTxt(M1[q].par)}</b></div>`)
            .join("")
        : "";
    L.innerHTML = equipos + ver.bolas
      .map((b, i) => {
        const t = i === ver.bolaT && ver.fase === "jugando" && !ver.golpesVis,
          u = t ? ver.turno : b.uids[0],
          f = M1[b.id],
          ido = b.uids.every(x => ver.fuera[x]);
        const nom =
          ver.variante === "alterno"
            ? (b.id === "rojo" ? "Rojo" : "Azul") + (t ? " · " + jug(u).nombre : "")
            : ONLINE && u === G.yo
              ? "Tú"
              : jug(u).nombre;
        const tot = f ? f.par : ver.tarjeta[i].reduce((a, v, h) => a + v - M.prepara(ver.pista[h][0], ver.pista[h][1]).par, 0);
        return `<div role="listitem" class="jug${b.eq ? " de" + b.eq : ""}${t ? " va" : ""}${ido ? " ido" : ""}${fis[i] && fis[i].d ? " listo" : ""}" style="--c:${colorDe(i)}"><i></i><span translate="no">${esc(nom)}</span><b title="Golpes en este hoyo">${fis[i] && fis[i].d ? "✓" : ""}${act[i]}</b>${est.cae[i] ? `<u title="Le espera: ${M.TRAMPAS[est.cae[i]].nombre}">${M.TRAMPAS[est.cae[i]].ico}</u>` : ""}<em title="Total contra el par">${difTxt(tot)}</em></div>`;
      })
      .join("");
    /* Si no cabe, se achica por pasos: nombres recortados, sin el total, aún más angosto y, al final, sin nombres. */
    for (const paso of ["corto", "sinpar", "mini", "muchos"]) if (L.scrollWidth > L.clientWidth + 4) L.classList.add(paso);
    L.classList.toggle("corre", L.scrollWidth > L.clientWidth + 4);
    const v = L.querySelector(".va");
    if (v && L.scrollWidth > L.clientWidth) L.scrollLeft = v.offsetLeft - (equipos ? 100 : 20);
    estado();
  }
  let ultEstado = null;
  function estado() {
    let t = "";
    const e = $("estado");
    if (ver && ver.fase === "jugando") {
      if (ONLINE && est.desde && fase === "listo") {
        const r = Math.ceil(M.RELOJ - (ahora() - est.desde) / 1000);
        if (r <= 15) t = "⏱ " + Math.max(0, r) + " s · ";
        if (r <= 5 && r > 0 && esMio() && ultEstado.indexOf("⏱ " + r + " ") < 0) S.suena("tic");
      }
      if (ONLINE && fase === "listo" && enviado === est.movs)
        t += Date.now() - enviadoT > 4000 ? "Sin conexión, reintentando…" : "Enviando…";
      else if (fase === "listo")
        t += esMio()
          ? apunta && apunta.f < 0.02 // la fuerza no se escribe: la muestran la flecha y el aro de la bola
            ? "Suelta aquí para cancelar"
            : poniendo
              ? "Toca la pista"
              : poder
              ? M.PODERES[poder].nombre + " listo"
              : ver.pesa ? M.TRAMPAS[ver.pesa].ico + " " + M.TRAMPAS[ver.pesa].nombre : "Te toca"
          : "Juega " + jug(ver.turno).nombre + (jug(ver.turno).bot ? "…" : "");
    } else if (ONLINE && !ver) t = "Esperando la partida…";
    if (t !== ultEstado) {
      ultEstado = t;
      e.textContent = t;
      e.hidden = !t;
    }
    pintaBolsa();
    pintaTrampas();
    $("b-rapido").hidden = ONLINE || !G || !G.js.some(j => j.bot) || fase === "menu";
    $("b-rapido").setAttribute("aria-pressed", String(rapido));
    $("b-salta").hidden =
      ONLINE ||
      salta ||
      !(ver && ver.fase === "jugando" && (anim ? jug(anim.e.ultimo.uid).bot : fase === "listo" && ver.turno && jug(ver.turno).bot)) ||
      !G.js.some(j => !j.bot && !ver.bolas.some((b, i) => b.uids.includes(j.uid) && fis[i] && fis[i].d));
    $("b-centra").hidden = !V || fase === "menu" || (!manual && entera());
    $("b-centra").textContent = manual || todo ? "⌖" : "⤢";
  }

  /* ---------- 7. tarjeta y final ---------- */
  /* En un celular angosto no caben 9 hoyos: la tarjeta parte corrida hasta el hoyo actual (el Total queda fijo a la derecha). */
  function miraHoyo(x) {
    const t = x.querySelector(".tw"),
      v = t && t.querySelector("th.va");
    if (v) t.scrollLeft = Math.max(0, v.offsetLeft - t.querySelector("td").offsetWidth - 8); // la columna de nombres queda fija encima
  }
  function tarjeta() {
    const P = ver.pista.map(p => M.prepara(p[0], p[1]).par),
      n = P.length;
    const nom = f =>
      ver.equipos
        ? (f.id === "rojo" ? "🔴 Rojo" : "🔵 Azul") + `<small translate="no">${f.uids.map(u => esc(jug(u).nombre)).join(", ")}</small>`
        : `<span translate="no">${esc(ONLINE && f.id === G.yo ? "Tú" : jug(f.id).nombre)}</span>`;
    const col = f => (ver.equipos ? COLEQ[f.id][0] : colorDe(f.i)),
      cl = (v, p) => (v == null ? "" : v === 1 ? "uno" : v < p ? "bajo" : v === p ? "" : "sobre");
    return `<div class="tw"><table><thead><tr><th>Hoyo</th>${P.map((_, i) => `<th${i === hVis ? ' class="va"' : ""}>${i + 1}</th>`).join("")}<th>⭐</th><th class="fin">Total</th></tr><tr class="par"><td>Par</td>${P.map(p => `<td>${p}</td>`).join("")}<td></td><td class="fin">${P.reduce((a, b) => a + b, 0)}</td></tr></thead><tbody>${ver.marcador
      .map(
        (f, q) =>
          `<tr${f.va ? "" : ' class="ido"'}><td style="--c:${col(f)}"><i></i>${q + 1}. ${nom(f)}</td>${P.map((p, i) => `<td><b class="${cl(f.hoyos[i], p)}">${f.hoyos[i] == null ? "·" : f.hoyos[i]}</b></td>`).join("")}<td>${f.estrellas || ""}</td><td class="fin"><b class="tot">${f.total}</b> <small>${difTxt(f.par)}</small></td></tr>`
      )
      .join("")}</tbody></table></div>`;
  }
  function hoja(h, cl) {
    const x = $("hoja");
    x.onclick = null; // la ventana anterior no le deja su manejador a esta
    x.innerHTML = `<div class="caja ${cl || ""}" role="dialog" aria-modal="true">${h}</div>`;
    x.hidden = false;
    const b = x.querySelector(".pri");
    if (b && !ONLINE) b.focus({ preventScroll: true });
    return x;
  }
  function tabla(auto, ms) {
    const ult = auto && ver.fase === "fin";
    if (auto) S.suena("clic");
    const x = hoja(
      `<h2>${auto ? "Fin del hoyo " + (hVis + 1) : "Tarjeta de puntos"}</h2>${tarjeta()}<div class="bots"><button class="pri" type="button">${auto ? (ult ? "Ver el resultado" : "Siguiente hoyo ▸") : "Volver"}</button></div>${auto ? `<div class="cuenta" style="animation-duration:${ms / (rapido && !ONLINE ? 1.8 : 1)}ms"></div>` : ""}`,
      "ancha"
    );
    miraHoyo(x);
    x.querySelector(".pri").onclick = () => {
      S.suena("clic");
      x.hidden = true;
      if (auto) sigueHoyo();
    };
  }
  function acaba() {
    fase = "fin";
    ver.fase = "fin";
    olvida();
    $("hoja").hidden = true;
    hud();
    estado();
    const m = ver.marcador,
      g = ver.ganador,
      a = m[0],
      mio = ONLINE ? [G.yo] : G.js.filter(j => !j.bot).map(j => j.uid),
      solo = G.js.length === 1;
    const gane = g && (g.startsWith("eq:") ? mio.some(u => "eq:" + ver.equipos[u] === g) : mio.includes(g)),
      quien = !g ? "" : g.startsWith("eq:") ? "el equipo " + g.slice(3) : jug(g).nombre;
    let rec = "";
    if (!ONLINE && ver.motivo !== "abandono") {
      // récord: el mejor total contra el par con estas mismas opciones
      const f = m.filter(q => q.uids.some(u => mio.includes(u))).sort((p, q) => p.par - q.par)[0],
        ll = [G.o.campo, ver.pista.length, G.o.variante, ver.dificultad].join("."),
        R = lee("records", {});
      if (f && (R[ll] == null || f.par < R[ll])) {
        rec = R[ll] == null ? "" : `<p class="rec">🏅 ¡Récord personal! Antes: ${difTxt(R[ll])}</p>`;
        R[ll] = f.par;
        guarda("records", R);
      } else if (f) rec = `<p class="rec">Tu récord con estas opciones: ${difTxt(R[ll])}</p>`;
    }
    const tit = solo
      ? a.par < 0
        ? "¡Bajo el par!"
        : a.par === 0
          ? "¡En el par!"
          : "¡Recorrido completo!"
      : !g
        ? "¡Empate!"
        : gane && mio.length === 1
          ? "¡Ganaste!"
          : `Gana <span translate="no">${esc(quien)}</span>`;
    S.suena(solo || gane || !g ? "fin" : "pena");
    if (solo ? a.par <= 0 : gane) {
      fiesta(170);
      S.suena("aplauso", 2);
    }
    const st = ver.stats[mio[0]],
      dat = st
        ? [
            ["🏌️", st.golpes, "golpes"],
            ["🎯", st.unos, "hoyos en uno"],
            ["🐦", st.birdies, "bajo el par"],
            ["⭐", st.estrellas, "estrellas"],
            ["💦", st.agua, "caídas"],
            ["💥", st.choques, "choques"]
          ]
        : [];
    const x = hoja(
      `<div class="copa">${solo ? "⛳" : gane ? "🏆" : g ? "🏁" : "🤝"}</div><h2>${tit}</h2>${ver.motivo === "golfestrellas" ? "<p>Empate en golpes: decidieron las estrellas ⭐</p>" : ver.motivo === "abandono" ? "<p>Los demás se fueron de la partida.</p>" : ""}${rec}${tarjeta()}<div class="datos">${dat.map(d => `<div><span>${d[0]}</span><b>${d[1]}</b><small>${d[2]}</small></div>`).join("")}</div>${ONLINE ? "" : '<div class="bots"><button class="pri" type="button" data-a="otra">Revancha</button><button type="button" data-a="menu">Cambiar partida</button></div>'}`,
      "ancha"
    );
    x.onclick = e => {
      const a = e.target.dataset.a;
      if (!a) return;
      x.onclick = null;
      x.hidden = true;
      S.suena("clic");
      if (a === "otra") empieza(G.receta);
      else menu();
    };
    if (ONLINE) manda("ocupado", { v: false });
  }

  /* ---------- 8. menú ---------- */
  const DEF = { campo: "gira", hoyos: 6, variante: "individual", dificultad: "normal", bots: 2, amigos: 1, nivel: "auto", piel: 1 };
  /* Lo guardado puede venir de una versión vieja: cada campo se revisa y lo que no calza vuelve a su valor de fábrica. */
  function sana(r) {
    r = Object.assign({}, DEF, r && typeof r === "object" ? r : {});
    const n = (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d);
    if (r.campo !== "gira" && !Object.prototype.hasOwnProperty.call(M.CAMPOS, r.campo)) r.campo = DEF.campo;
    if (!["individual", "mejor", "alterno"].includes(r.variante)) r.variante = DEF.variante;
    if (!Object.prototype.hasOwnProperty.call(M.DIFICULTADES, r.dificultad)) r.dificultad = DEF.dificultad;
    if (!["auto", "facil", "medio", "dificil"].includes(r.nivel)) r.nivel = DEF.nivel;
    r.amigos = n(r.amigos, 1, 6, 1);
    r.bots = Math.min(8 - r.amigos, n(r.bots, 0, 7, 2));
    r.piel = n(r.piel, 0, W.PIELES.length - 1, 1);
    r.hoyos = n(r.hoyos, 1, 9, 6);
    return r;
  }
  let R = sana(lee("receta", {}));
  const NIVEL_AUTO = { facil: "facil", normal: "medio", experto: "medio", mixta: "medio" };
  const DIFTXT = {
    facil: "Mapas amables: caminos anchos y uno o dos obstáculos a la vez.",
    normal: "Recorridos por tramos: atajos arriesgados, desniveles, viento, hielo y barro combinados.",
    experto: "Los más largos: varios pisos, bifurcaciones, bordes sin baranda y trampas en cadena.",
    mixta: "Parte con mapas fáciles y termina con los expertos."
  };
  function menu() {
    olvida();
    G = null;
    ver = est = null;
    anim = bot = apunta = null;
    fase = "menu";
    app.dataset.vista = "menu";
    $("hoja").hidden = true;
    $("cartel").className = "";
    $("pista-ayuda").hidden = true;
    confeti.length = 0;
    estado();
    pintaMenu();
    escaparate();
  }
  let vit = 0;
  function escaparate() {
    const id = R.campo === "gira" ? Object.keys(M.CAMPOS)[vit++ % 6] : R.campo;
    carga(id, (vit * 5) % 6);
    S.tema("menu");
    $("menu").style.setProperty("--tono", M.CAMPOS[id].color);
  } // el fondo del menú es un hoyo vivo
  const seg = (k, L) =>
    `<div class="seg" role="radiogroup">${L.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(R[k]) === String(v)}" data-k="${k}" data-v="${v}">${t}</button>`).join("")}</div>`;
  /* Una línea con todo lo elegido: en un celular se ve sin tener que bajar por el menú. */
  function resumen() {
    const m = R.campo === "gira" ? "🌍 Gira mundial" : M.CAMPOS[R.campo].icono + " " + M.CAMPOS[R.campo].nombre,
      q = (n, a, b) => n + " " + (n === 1 ? a : b);
    return [
      m,
      M.DIFICULTADES[R.dificultad].nombre,
      q(R.hoyos, "hoyo", "hoyos"),
      { individual: "Individual", mejor: "Mejor bola", alterno: "Una bola" }[R.variante],
      (R.amigos === 1 ? "tú" : q(R.amigos, "persona", "personas")) + (R.bots ? " y " + q(R.bots, "bot", "bots") : "")
    ].join(" · ");
  }
  function pintaMenu() {
    const x = $("menu"),
      eq = R.variante !== "individual",
      tot = R.amigos + R.bots,
      mun = Object.entries(M.CAMPOS),
      topeH = M.largosDe(R);
    if (!topeH.includes(R.hoyos)) R.hoyos = topeH.includes(6) ? 6 : topeH[topeH.length - 1];
    const sc = (x.querySelector(".cuerpo") || {}).scrollTop || 0,
      foc = document.activeElement && x.contains(document.activeElement) ? document.activeElement.dataset : null;
    const paso = (k, t, a, b, s) =>
      `<div class="paso"><span>${t}<small>${s}</small></span><button type="button" data-p="${k}" data-d="-1" aria-label="Menos" ${R[k] <= a ? "disabled" : ""}>−</button><b>${R[k]}</b><button type="button" data-p="${k}" data-d="1" aria-label="Más" ${R[k] >= b || tot >= 8 ? "disabled" : ""}>+</button></div>`;
    x.innerHTML = `<div class="panel"><header><h1 translate="no">PRO <em>GOLFITO</em></h1><p>${mun.reduce((t, m) => t + m[1].hoyos.length, 0)} mapas de minigolf en 6 mundos</p></header><div class="cuerpo"><div>
      <h3>Escenario</h3><div class="mundos" role="radiogroup">${[["gira", { icono: "🌍", nombre: "Gira mundial", color: "#f2b632", lema: "Un poco de cada mundo" }], ...mun].map(([id, m]) => `<button type="button" role="radio" aria-checked="${R.campo === id}" data-k="campo" data-v="${id}" style="--c:${m.color}" title="${esc(m.lema)}"><i>${m.icono}</i><b>${esc(m.nombre)}</b></button>`).join("")}</div>
      <h3>Dificultad</h3>${seg(
        "dificultad",
        Object.entries(M.DIFICULTADES).map(([k, d]) => [k, { facil: "🟢 ", normal: "🟡 ", experto: "🔴 ", mixta: "📈 " }[k] + d.nombre])
      )}<p class="nota">${DIFTXT[R.dificultad]}</p>
      <h3>Hoyos</h3>${seg(
        "hoyos",
        topeH.map(n => [n, n])
      )}
      ${topeH.length < 3 ? `<p class="nota">Cada mundo tiene 3 mapas por dificultad. Para partidas más largas elige «Gira mundial» o «En subida».</p>` : ""}
      </div><div><h3>Modalidad</h3>${seg("variante", [
        ["individual", "Individual"],
        ["mejor", "Mejor bola"],
        ["alterno", "Una bola"]
      ])}<p class="nota">${{ individual: "Cada quien con su bola. Gana quien haga menos golpes.", mejor: "Equipos rojo y azul: en cada hoyo cuenta la mejor bola del equipo.", alterno: "Cada equipo tiene una sola bola y se turnan para pegarle." }[R.variante]}</p>
      <h3>Quiénes juegan</h3>${paso("amigos", "Personas", 1, 6, "En este aparato, por turnos")}${paso("bots", "Bots", 0, 7, "Rivales automáticos")}
      ${eq && (tot < 4 || tot % 2) ? `<p class="nota">Los equipos se completan con bots hasta ${Math.max(4, tot + (tot % 2))}.</p>` : ""}
      ${
        R.bots || eq
          ? `<p class="nota et">Nivel de los bots</p>${seg("nivel", [
              ["auto", "Según dificultad"],
              ["facil", "Novato"],
              ["medio", "Aficionado"],
              ["dificil", "Pro"]
            ])}`
          : ""
      }
      <h3>Tu bola</h3><div class="pieles" role="radiogroup">${W.PIELES.map((p, i) => `<button type="button" role="radio" aria-checked="${R.piel === i}" data-k="piel" data-v="${i}" aria-label="${esc(p.n)}" title="${esc(p.n)}"><canvas width="88" height="88" data-piel="${i}"></canvas></button>`).join("")}</div>
      </div></div><footer><button type="button" class="baja" tabindex="-1">▾ Más opciones</button><button type="button" class="pri" id="jugar">▶ Jugar</button><p class="resumen">${resumen()}</p></footer></div>`;
    x.hidden = false;
    x.querySelectorAll("[data-piel]").forEach(q => {
      const g = q.getContext("2d");
      W.bola(g, 44, 42, 34, COLS[0], +q.dataset.piel, W.rueda3([1, 0, 0, 0, 1, 0, 0, 0, 1], 14, 22, 34));
    });
    const cu = x.querySelector(".cuerpo"),
      quedan = () => x.querySelector(".panel").classList.toggle("mas", cu.scrollHeight - cu.scrollTop - cu.clientHeight > 24);
    cu.scrollTop = sc;
    cu.onscroll = quedan; // mientras quede algo abajo, se ve el aviso «más opciones»
    quedan();
    if (foc) {
      const q = foc.k ? `[data-k="${foc.k}"][data-v="${foc.v}"]` : foc.p ? `[data-p="${foc.p}"][data-d="${foc.d}"]` : "";
      if (q && x.querySelector(q)) x.querySelector(q).focus({ preventScroll: true });
    }
  }
  $("menu").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    S.abre();
    S.suena("clic");
    if (b.classList.contains("baja")) {
      // solo baja la lista: si además se repintara el menú, volvería arriba al instante
      const cu = b.closest(".panel").querySelector(".cuerpo");
      cu.scrollBy({ top: cu.clientHeight * 0.8, behavior: calma ? "auto" : "smooth" });
      return;
    }
    if (b.id === "jugar") {
      guarda("receta", R);
      empieza(R);
      return;
    }
    if (b.dataset.p) {
      R[b.dataset.p] = lim(R[b.dataset.p] + +b.dataset.d, b.dataset.p === "amigos" ? 1 : 0, 7);
    } else if (b.dataset.k) {
      const v = b.dataset.v;
      R[b.dataset.k] = b.dataset.k === "hoyos" || b.dataset.k === "piel" ? +v : v;
      if (b.dataset.k === "campo") escaparate();
    }
    guarda("receta", R);
    pintaMenu();
  });
  function empieza(r) {
    olvida();
    salta = false;
    r = Object.assign({}, r);
    const js = [];
    let bots = r.bots;
    const eq = r.variante !== "individual";
    if (eq) {
      let t = r.amigos + bots;
      t = Math.max(4, t + (t % 2));
      bots = t - r.amigos;
    }
    for (let i = 0; i < r.amigos; i++)
      js.push({ uid: "p" + i, nombre: r.amigos === 1 ? "Tú" : "Jugador " + (i + 1), piel: i ? (r.piel + i) % 8 : r.piel });
    const nom = BOTS.slice(),
      niv = r.nivel === "auto" ? NIVEL_AUTO[r.dificultad] : r.nivel;
    for (let i = 0; i < bots; i++)
      js.push({
        uid: "b" + i,
        nombre: nom.splice(Math.floor(Math.random() * nom.length), 1)[0] || "Bot " + (i + 1),
        bot: true,
        nivel: niv,
        piel: [0, 2, 4, 5, 6, 7, 3][i % 7]
      });
    /* La semilla se elige entre muchas: la que menos hoyos repite de las últimas cuatro partidas de este aparato. */
    const o = { campo: r.campo, hoyos: r.hoyos, variante: r.variante, dificultad: r.dificultad, pista: r.pista },
      ant = Array.isArray(lee("vistos", [])) ? lee("vistos", []) : [];
    o.semilla = M.semillaFresca(o, ant, () => Math.floor(Math.random() * 4294967296));
    if (!o.pista) guarda("vistos", ant.concat([M.recorrido(o)]).slice(-4));
    G = { js, receta: r, jugadas: [], yo: "p0", o };
    if (bots >= 3 && lee("rapido", null) === null) rapido = true; // con muchos bots se parte acelerado, salvo que la persona ya haya elegido
    kMio = Math.floor(Math.random() * 5000);
    kAtraso = 0;
    comienza();
  }
  function comienza() {
    est = M.reducir(G.jugadas, G.js, G.o);
    ver = est;
    avisadas = ver.lanzadas.length;
    enviado = -1; // el último golpe de la partida anterior ya no cuenta como «enviándose»
    poniendo = abierta = "";
    punto = null;
    anim = bot = apunta = null;
    confeti.length = 0;
    $("menu").hidden = true;
    $("hoja").hidden = true;
    app.dataset.vista = "juego";
    if (est.fase === "fin") {
      hVis = est.h;
      irA(est.h);
      fis = est.fis;
      acaba();
      return;
    }
    irA(ver.h);
    vuela();
  }
  /* Panel ☰ dentro de la partida. */
  function pausa() {
    const sw = (k, t, v) => `<label class="sw"><span>${t}</span><input type="checkbox" data-s="${k}" ${v ? "checked" : ""}></label>`;
    const x = hoja(
      `<h2>Opciones</h2>${sw("alReves", "Apuntar hacia adelante (en vez de tirar hacia atrás)", alReves)}${sw("vibra", "Vibración", vibra)}${sw("musica", "Música", S.musica())}<div class="bots col"><button class="pri" type="button" data-a="sigue">Seguir jugando</button>${ONLINE ? "" : '<button type="button" data-a="otra">Empezar de nuevo</button><button type="button" data-a="menu">Salir al menú</button>'}</div>`
    );
    x.onclick = e => {
      const s = e.target.dataset.s,
        a = e.target.dataset.a;
      if (s) {
        const v = e.target.checked;
        if (s === "musica") {
          S.musica(v);
          pintaMusica();
        } else if (s === "vibra") guarda("vibra", (vibra = v));
        else {
          guarda("alReves", (alReves = v));
        }
        return;
      }
      if (!a && e.target !== x) return;
      x.onclick = null;
      x.hidden = true;
      S.suena("clic");
      if (a === "otra") empieza(G.receta);
      else if (a === "menu") menu();
    };
  }

  /* ---------- 9. entrada: dedo, ratón y teclado ---------- */
  const dedos = new Map();
  let ini = null,
    tecl = null;
  const loc = e => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) * an) / (r.width || 1), ((e.clientY - r.top) * al) / (r.height || 1)];
  };
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("pointerdown", e => {
    S.abre();
    if (fase === "menu" || !ver) return;
    e.preventDefault();
    if (fase === "vuelo") return saltaVuelo();
    if (abierta) return cierraTrampas(); // un toque afuera cierra la lista
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {
      /* puntero sintético */
    }
    dedos.set(e.pointerId, loc(e));
    if (dedos.size === 2) {
      apunta = null;
      const [a, b] = [...dedos.values()];
      ini = {
        t: "dos",
        d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
        m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        x: cam.x,
        y: cam.y,
        q: cam.q
      };
    } else if (dedos.size === 1) {
      const p = loc(e);
      if (poniendo && !e.button) {
        ini = { t: "pone", p };
        apuntaObst(p);
      } else if (e.button === 2 || e.button === 1 || !(fase === "listo" && esMio() && enviado !== est.movs))
        ini = { t: "mueve", p, x: cam.x, y: cam.y };
      else {
        ini = { t: "apunta", p };
        tecl = null;
        apunta = { dx: 0, dy: 1, f: 0 };
        $("pista-ayuda").hidden = true;
      }
    }
    estado();
  });
  cv.addEventListener("pointermove", e => {
    if (poniendo && !dedos.size) apuntaObst(loc(e)); // con ratón, el obstáculo sigue al cursor
    if (!dedos.has(e.pointerId) || !ini) return;
    dedos.set(e.pointerId, loc(e));
    const p = loc(e);
    if (ini.t === "pone" && poniendo) apuntaObst(p);
    else if (ini.t === "apunta" && apunta) {
      apunta = deArrastre(p[0] - ini.p[0], p[1] - ini.p[1]);
      estado();
    } else if (ini.t === "mueve") {
      if (Math.hypot(p[0] - ini.p[0], p[1] - ini.p[1]) > 6) {
        manual = true;
        ponCam(ini.x - (p[0] - ini.p[0]) / cam.q, ini.y - (p[1] - ini.p[1]) / cam.q, cam.q);
      }
    } else if (ini.t === "dos" && dedos.size >= 2) {
      const [a, b] = [...dedos.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        q = lim((ini.q * d) / ini.d, 22, 150),
        o = centro();
      manual = true;
      const wx = ini.x + (ini.m[0] - o[0]) / ini.q,
        wy = ini.y + (ini.m[1] - o[1]) / ini.q;
      ponCam(wx - (m[0] - o[0]) / q, wy - (m[1] - o[1]) / q, q);
    }
  });
  function ponCam(x, y, q) {
    const b = V.bb;
    cam.q = meta.q = q;
    cam.x = meta.x = lim(x, b[0] - 1, b[2] + 1);
    cam.y = meta.y = lim(y, b[1] - 1, b[3] + 1);
    estado();
  }
  function suelta(e) {
    if (!dedos.has(e.pointerId)) return;
    dedos.delete(e.pointerId);
    const era = ini && ini.t;
    if (era === "apunta" && apunta) {
      const t = apunta;
      apunta = null;
      if (e.type === "pointerup" && t.f >= 0.02) pega(t);
    }
    if (era === "pone" && e.type === "pointerup") ponObst();
    if (era === "dos" && dedos.size) {
      ini = null;
      return;
    } // al levantar el primero de los dos dedos no se dispara
    if (!dedos.size) ini = null;
    estado();
  }
  cv.addEventListener("pointerup", suelta);
  cv.addEventListener("pointercancel", suelta);
  cv.addEventListener("lostpointercapture", suelta);
  cv.addEventListener(
    "wheel",
    e => {
      if (!V || fase === "menu") return;
      e.preventDefault();
      const p = loc(e),
        o = centro(),
        q = lim(cam.q * Math.exp(-e.deltaY * 0.0015), 22, 150),
        wx = cam.x + (p[0] - o[0]) / cam.q,
        wy = cam.y + (p[1] - o[1]) / cam.q;
      manual = true;
      ponCam(wx - (p[0] - o[0]) / q, wy - (p[1] - o[1]) / q, q);
    },
    { passive: false }
  );
  const teclas = new Set();
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key;
    if ((k === "f" || k === "F") && !e.repeat) {
      pleno();
      return;
    }
    if (k === "Escape") {
      if (poniendo || abierta) cierraTrampas();
      else if (apunta) {
        apunta = tecl = null;
        ini = null;
        estado();
      } else if (!$("hoja").hidden && fase !== "tabla" && fase !== "fin") $("hoja").hidden = true;
      else if (fase !== "menu" && fase !== "fin" && fase !== "tabla" && ver) pausa();
      return;
    }
    if (fase === "vuelo" && (k === " " || k === "Enter") && !e.repeat && $("hoja").hidden) return saltaVuelo();
    if (/^[4-6]$/.test(k) && !e.repeat && $("hoja").hidden) return usaTrampa(misMalas()[k - 4]);
    if (fase !== "listo" || !esMio() || enviado === est.movs || !$("hoja").hidden) return;
    if (/^[1-3]$/.test(k) && !e.repeat) {
      elige(miBolsa()[k - 1]);
      return;
    }
    if (/^Arrow/.test(k)) {
      e.preventDefault();
      S.abre();
      teclas.add(k);
      if (!tecl) {
        const b = foco(),
          x = H.hoyo[0] - b.x,
          y = H.hoyo[1] - b.y;
        tecl = { dx: x, dy: y, f: 0.45 };
        mira();
      }
    } else if ((k === " " || k === "Enter") && !e.repeat && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      if (tecl) {
        const t = tecl;
        tecl = null;
        pega(t);
      } else {
        const b = foco();
        tecl = { dx: H.hoyo[0] - b.x, dy: H.hoyo[1] - b.y, f: 0.45 };
        mira();
      }
    }
  });
  $("poderes").addEventListener("click", e => {
    const b = e.target.closest("[data-p]");
    if (b) elige(b.dataset.p);
  });
  $("trampas").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.t) usaTrampa(b.dataset.t);
    else lanza(abierta, +b.dataset.a);
  });
  addEventListener("keyup", e => teclas.delete(e.key));
  addEventListener("blur", () => teclas.clear());
  function mira() {
    $("pista-ayuda").hidden = true;
    const l = Math.hypot(tecl.dx, tecl.dy) || 1;
    tecl.dx /= l;
    tecl.dy /= l;
    apunta = { dx: tecl.dx, dy: tecl.dy, f: tecl.f };
    estado();
  }
  let pulso = 0,
    enviadoT = 0;
  function conTeclas(dt) {
    // ← → giran (despacio al principio, para afinar) y ↑ ↓ cambian la fuerza
    if (!tecl) return;
    const g = (teclas.has("ArrowRight") ? 1 : 0) - (teclas.has("ArrowLeft") ? 1 : 0),
      f = (teclas.has("ArrowUp") ? 1 : 0) - (teclas.has("ArrowDown") ? 1 : 0);
    if (!g && !f) {
      pulso = 0;
      return;
    }
    pulso += dt;
    const a = g * (giro ? 1 : -1) * dt * Math.min(1.9, 0.25 + pulso * 1.5),
      x = tecl.dx,
      y = tecl.dy;
    tecl.dx = x * Math.cos(a) - y * Math.sin(a);
    tecl.dy = x * Math.sin(a) + y * Math.cos(a);
    tecl.f = lim(tecl.f + f * dt * 0.5, 0.03, 1);
    mira();
  }

  /* ---------- 10. pantalla completa ----------
     Tres casos: (1) dentro de una sala, la pide la sala, que también estira
     el marco y muestra su propio botón de salir; (2) en su propia página, la
     API del navegador; (3) iPhone, que no la ofrece: el botón se esconde
     porque la página ya ocupa todo. */
  const raizD = document.documentElement,
    pide = raizD.requestFullscreen || raizD.webkitRequestFullscreen,
    enPleno = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function pleno() {
    if (ONLINE) {
      manda("pleno");
      return;
    }
    if (!pide) return;
    try {
      const r = enPleno()
        ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
        : pide.call(raizD, { navigationUI: "hide" });
      if (r && r.catch) r.catch(() => {});
    } catch (_) {
      /* el navegador no la dio */
    }
  }
  if (!ONLINE && !pide) $("b-pleno").hidden = true;
  let relojMide = 0;
  function cambiaTam() {
    previo = null;
    mide();
    if (V) {
      if (!manual) encuadra(true);
      clearTimeout(relojMide);
      relojMide = setTimeout(() => {
        if (!H) return;
        const g = giro;
        rearma();
        if (g !== giro) {
          apunta = null;
          ini = null;
          estela.length = 0;
          chispas.length = 0;
          manual = false;
        }
        if (!manual) encuadra(true);
        estado();
      }, 140);
    }
  }
  for (const ev of ["fullscreenchange", "webkitfullscreenchange"])
    document.addEventListener(ev, () => {
      $("b-pleno").setAttribute("aria-pressed", String(enPleno()));
      cambiaTam();
    });
  /* `#app` lleva el alto escrito a mano: hay que rehacerlo cuando cambia la ventana o aparecen las barras del celular. */
  addEventListener("resize", altoReal);
  if (window.visualViewport) visualViewport.addEventListener("resize", altoReal);
  for (const ms of [300, 1200]) setTimeout(altoReal, ms); // Android a veces corrige sus medidas después de cargar
  if (window.ResizeObserver) new ResizeObserver(cambiaTam).observe(app);
  else addEventListener("resize", cambiaTam);
  addEventListener("orientationchange", () => setTimeout(cambiaTam, 250));
  const pintaMusica = () => $("b-musica").setAttribute("aria-pressed", String(S.musica()));
  $("b-pleno").onclick = pleno;
  $("b-musica").onclick = () => {
    S.abre();
    S.musica(!S.musica());
    pintaMusica();
  };
  pintaMusica();
  $("b-tabla").onclick = () => {
    if (ver && fase !== "tabla" && fase !== "fin") tabla(false);
  };
  $("b-menu").onclick = () => {
    if (ver && fase !== "tabla" && fase !== "fin") pausa();
  };
  /* Un botón pulsado con el ratón se queda con el teclado: se suelta, para que Espacio vuelva a pegar. */
  for (const id of ["utiles", "pie", "mapita"])
    $(id).addEventListener("click", e => {
      const b = e.target.closest("button");
      if (b && e.detail > 0) b.blur();
    });
  $("b-salta").onclick = () => {
    salta = true;
    estado();
  };
  $("b-rapido").onclick = () => {
    guarda("rapido", (rapido = !rapido));
    estado();
  };
  $("mapita").onclick = () => {
    manual = false;
    todo = !todo;
    encuadra();
    estado();
  };
  $("b-centra").onclick = () => {
    if (manual) {
      manual = false;
      todo = false;
    } else todo = !todo;
    encuadra();
    estado();
  };
  for (const t of ["pointerdown", "keydown"]) addEventListener(t, () => S.abre(), { capture: true });
  if (window.Mando)
    Mando.configura({
      stick: { izq: "ArrowLeft", der: "ArrowRight", arriba: "ArrowUp", abajo: "ArrowDown" },
      botones: {
        a: "Space",
        izq: "ArrowLeft",
        der: "ArrowRight",
        arriba: "ArrowUp",
        abajo: "ArrowDown",
        b: "Escape",
        start: () => $("b-menu").click(),
        y: () => $("b-tabla").click(),
        x: () => $("b-centra").click(),
        /* RB va pasando por los poderes guardados; después del último, ninguno */
        rb: () => {
          const L = [...new Set(miBolsa())],
            i = L.indexOf(poder);
          if (L.length) elige(i + 1 < L.length ? L[i + 1] : poder);
        },
        /* LB lanza la primera trampa sin apuntar */
        lb: () => {
          const p = misMalas()[0],
            i = miBola();
          if (p) lanzaSola(i, p, quienTira(i));
        }
      },
      menu: () => fase === "menu" || fase === "fin" || fase === "tabla" || !$("hoja").hidden,
      inicio: "#jugar",
      pistas: [
        ["stickL", "apuntar y fuerza"],
        ["a", "pegar"],
        ["rb", "elegir poder"],
        ["lb", "lanzar trampa"],
        ["y", "tarjeta"],
        ["start", "opciones"]
      ]
    });

  /* ---------- 11. en línea: hablar con la sala ---------- */
  function manda(tipo, d) {
    if (parent !== window) parent.postMessage(Object.assign({ canal: HIJO, tipo }, d || {}), location.origin);
  }
  if (ONLINE)
    addEventListener("message", e => {
      if (e.source !== parent || e.origin !== location.origin || !e.data || e.data.canal !== PADRE) return;
      const d = e.data;
      if (typeof d.desfase === "number") desfase = d.desfase;
      if (d.tipo === "config") {
        G = { js: d.jugadores, o: d.o, yo: d.yo, mirando: d.mirando, jugadas: d.lista || [] };
        enviado = tardeDe = -1;
        olvida();
        comienza();
        if (!d.mirando) manda("jugar", { j: { t: "piel", n: R.piel } });
      } else if (d.tipo === "rechazada") {
        // la sala no pudo anotar la jugada: se puede repetir
        if (d.t === "tiro" && est && enviado === est.movs) {
          enviado = -1;
          poder = gastado;
          cartel("No se envió. Pega otra vez", "malo", 1800);
          estado();
        } else if (d.t === "tarde" || d.t === "arranca")
          setTimeout(() => {
            tardeDe = -1;
          }, 3000);
      } else if (d.tipo === "pleno") $("b-pleno").setAttribute("aria-pressed", String(!!d.v));
      else if (d.tipo === "jugadas" && G) {
        G.jugadas = d.lista;
        est = M.reducir(G.jugadas, G.js, G.o);
        if (est.movs === ver.movs && est.fase !== "fin" && fase !== "listo") {
          ver.desde = est.desde;
        }
        avanza();
        if (est.fase === "fin" && fase === "vuelo") {
          fase = "listo";
          avanza();
        }
      }
    });
  function relojes() {
    if (!ONLINE || !G || !ver || G.mirando || est.fase === "fin" || est.fuera[G.yo]) return;
    if (!est.desde && !est.movs) {
      if (tardeDe !== -2) {
        tardeDe = -2;
        manda("jugar", { j: { t: "arranca" } });
      }
      return;
    } // la hora de salida la pone quien entra primero
    const pasa = (ahora() - est.desde) / 1000 - M.RELOJ,
      turnoMio = est.turno === G.yo ? 0 : 1.5 + G.js.findIndex(j => j.uid === G.yo); // avisa quien se atrasó y, si no está, los demás por orden
    if (pasa > turnoMio && tardeDe !== est.movs && enviado !== est.movs) {
      tardeDe = est.movs;
      manda("jugar", { j: { t: "tarde", n: est.movs } });
    }
  }

  /* ---------- 12. el cuadro ---------- */
  let ant = 0,
    relojSeg = 0;
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    vigila(ms - ant);
    const dt = Math.min(0.05, (ms - ant) / 1000 || 0);
    ant = ms;
    T += dt;
    if (!ONLINE) kMio += dt * HZ;
    if (kAtraso) {
      kAtraso *= Math.exp(-dt * 2.2);
      if (Math.abs(kAtraso) < 1) kAtraso = 0;
    } // el mundo se pone al día de a poco, sin saltos
    if (fase === "rueda" && anim) {
      rueda(dt);
      if (anim && !manual && !entera()) encuadra();
    } else if (fase === "listo") {
      conTeclas(dt);
      if (bot && $("hoja").hidden) piensa();
      if (apunta && ONLINE === false) estado();
    } else if (fase === "vuelo") vuelo += dt;
    else if (fase === "tabla") adelanta();
    for (const b of anim ? anim.S.bolas : fis) if (b && b.cae > 0) b.cae -= dt * 4.5;
    const v = fase === "vuelo" && !entera() ? (vuelo < 1.5 ? 0 : 2.8) : fase === "rueda" ? 5 : 4.2,
      s = 1 - Math.exp(-dt * v);
    cam.x += (meta.x - cam.x) * s;
    cam.y += (meta.y - cam.y) * s;
    cam.q += (meta.q - cam.q) * s;
    if ((relojSeg += dt) > 0.25) {
      relojSeg = 0;
      correMapita();
      if (fase !== "menu") estado();
      relojes();
    }
    fondoSonoro();
    pinta(dt);
    pintaMapita();
  }
  /* Con una ventana abierta, Tab no se escapa a los botones de atrás. */
  new MutationObserver(() => {
    for (const id of ["barra", "pie", "mapita", "trampas"]) $(id).inert = !$("hoja").hidden;
  }).observe($("hoja"), { attributes: true, attributeFilter: ["hidden"] });
  /* Lo que suena de fondo: la bola rodando y el viento que esté soplando cerca de ella. */
  function fondoSonoro() {
    if (!H || !ver || fase === "menu" || fase === "fin") return S.fondo(0, "", 0);
    const b = foco(),
      k = anim ? M.relojDe(anim.S) : kVis(),
      rueda = anim && !b.d && !b.q && !(b.r >= 0) && b.z < M.suelo0(H, b.x, b.y) + 0.08;
    let v = 0;
    for (const o of H.cosas) if (o.t === "viento" && M.sopla(o, k) && enViento(o, b)) v = 1;
    S.fondo(rueda ? Math.hypot(b.vx, b.vy) : 0, H.campo, v);
  }
  const enViento = (o, b) => o.poli && o.poli.some(p => Math.hypot(p[0] - b.x, p[1] - b.y) < 4);
  setInterval(() => {
    if (ONLINE && document.hidden) relojes();
  }, 2000);
  setInterval(() => {
    if (fase === "menu" && R.campo === "gira" && !document.hidden) escaparate();
  }, 9000);

  mide();
  if (ONLINE) {
    app.dataset.vista = "juego";
    fase = "espera";
    $("menu").hidden = true;
    carga("jardin", 2);
    manda("listo");
    estado();
  } else menu();
  requestAnimationFrame(cuadro);
  window.__minigolf = {
    get fase() {
      return fase;
    },
    get ver() {
      return ver;
    },
    get est() {
      return est;
    },
    get G() {
      return G;
    },
    get cam() {
      return Object.assign({ entera: V && entera(), giro }, cam);
    },
    empieza,
    hoyo: (c1, i, d, mas) => empieza(Object.assign({}, DEF, { campo: c1, pista: [[c1, i]], bots: 0, dificultad: d || "normal" }, mas)),
    pantalla: (x, y, z) => aPantalla(V.proy(x, y, z || 0)),
    get H() {
      return H;
    },
    kVis,
    pega
  };
})();
