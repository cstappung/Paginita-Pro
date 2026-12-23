/* ============================================================
   Tetris — la sala multijugador. Cada navegador simula **su propio pozo**
   con el motor compartido (`juegos/club/tetris/motor.js`) y la semilla de
   la sala, así que todos reciben las mismas piezas en el mismo orden.
   Al registro solo sube lo que el resto necesita para decidir quién gana:
   `{t:"ataque", a, n}` cuando limpio líneas (basura para mi objetivo) y
   `{t:"cae", l, p}` cuando me sale el pozo por arriba.

   El objetivo: cada uno ataca a un solo rival, que se ve en pantalla (la
   diana sobre su pozo). Empieza siendo el siguiente vivo (`blancoTetris`,
   lo que hacía siempre la sala) y se cambia tocando un rival o con la
   tecla de objetivo. El reductor ya aceptaba cualquier `a` vivo, así que
   no cambia nada en el registro ni en las reglas. Para que cada uno vea
   quién lo tiene en la mira, el objetivo viaja en el directo (`o` en
   `vivo/<pid>/t/<uid>`); de quien no lo manda (una pestaña vieja) se
   supone el siguiente vivo, que es a quien ataca.
   `redTetris` suma la basura que me mandaron; aquí se inyecta la que
   todavía no había recibido.

   Lo que se ve de los rivales viaja por `vivo/<pid>/t/<uid>` (el pozo en
   200 letras, cada ~250 ms): es desechable, nada se reconstruye con ello.
   El límite honesto: cada uno juega en su máquina y el servidor no lo
   arbitra, así que una consola puede mentir líneas. No hay forma de
   evitarlo sin un servidor, que es justo lo que este sitio no tiene.
   ============================================================ */
import TM from "../../../juegos/club/tetris/motor.js";
import TFX from "../../../juegos/club/tetris/fx.js";
import TV from "../../../juegos/club/tetris/vs.js";
import TT from "../../../juegos/club/tetris/tactil.js";
import TA from "../../../juegos/club/tetris/acomodo.js";
import { blancoTetris } from "./motor.js";
import { salidaFx, silenciado, silenciar } from "./sonido.js";
import * as fb from "../fb-juegos.js";

const CELDA = 26;
const VIVO_MS = 250;
/* Más rápida que antes (era 30 s), como la Batalla ELO del Club: el nivel
   sube cada 20 s y desde el minuto la basura pega más fuerte (`TV.furia`:
   +20 % cada 20 s, hasta el triple), así ninguna sala se eterniza. El tope
   de 12 líneas por ataque es el del reductor y sigue igual. */
const SUBE_CADA = TV.SUBE_CADA_ELO;
const MISIL_MS = 520;

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function crearTetris(ctx) {
  const { uid, pid, jugar, terminar } = ctx;
  let raiz = null, p = null, est = null, s = null, muerto = false;
  let raf = 0, t0 = 0, vivoT = 0, aplicada = 0, finPedido = false, fondoT = 0;
  let caidaSonada = false, caidaEnVuelo = false, caidaOtra = 0;
  /* La largada: el pozo propio espera tres segundos de cuenta atrás antes
     de caer (3, 2, 1 en rojo y un «¡YA!», con su pitido de carrera). Cada
     pozo es de su navegador, así que la cuenta también: nada viaja por la
     red. `largadaHasta` es el instante del «¡YA!»; 0 cuando ya se juega. */
  let largadaHasta = 0, cuentaVista = 0, cartel = null;
  let vivos = {}, desVivo = null, visto = null;
  /* Mi objetivo ("" = aún sin elegir: el siguiente vivo) y quiénes me
     apuntaban en el último repintado (para avisar de los nuevos). */
  let miObj = "", apuntaban = null;
  const firmas = {};
  const W = TM.W, HV = TM.H - TM.OCULTAS;
  /* Efectos y sonido de fx.js. El sonido sale por el bus de efectos de la
     página (`salidaFx`), así que el 🔊 y el deslizador lo gobiernan. */
  let fx = TFX.crearEfectos({ TM, celda: CELDA }), sonM = null, latidoT = 0;
  const son = (k, ...a) => {
    const o = salidaFx();
    if (!o) return;
    if (!sonM || sonM.ctx !== o.ctx) sonM = TFX.crearSonido(o.ctx, o.destino);
    if (sonM[k]) sonM[k](...a);
  };

  const jugador = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombre = u => u === uid ? "tú" : ((jugador(u) || {}).nombre || "alguien");
  const Nombre = u => { const t = nombre(u); return t.charAt(0).toUpperCase() + t.slice(1); };
  const juego = () => !ctx.mirando && !!jugador(uid) && est && est.fase === "jugando" && !est.fuera[uid];
  /* ---------- objetivos ---------- */
  const enPie = u => !!u && !!jugador(u) && !est.fuera[u];
  function miObjetivo() {
    if (!est) return "";
    if (miObj === uid || !enPie(miObj)) miObj = blancoTetris(est, uid);
    return miObj;
  }
  /* A quién ataca `u`: lo que dice su directo, o el siguiente vivo. */
  const objetivoDe = u => {
    if (u === uid && juego()) return miObjetivo();
    const o = (vivos[u] || {}).o;
    return typeof o === "string" && o !== u && enPie(o) ? o : blancoTetris(est, u);
  };
  function apunta(u) {
    if (!juego() || u === uid || !enPie(u) || u === miObjetivo()) return;
    miObj = u; vivoT = 0;
    son("fijado");
    pintaRivales();
  }
  /* La tecla de objetivo: el siguiente vivo, en el orden de los asientos. */
  function cicla() {
    const ids = est.jugadores.map(j => j.uid), i = ids.indexOf(miObjetivo());
    for (let k = 1; k < ids.length; k++) { const c = ids[(i + k) % ids.length]; if (c !== uid && enPie(c)) return apunta(c); }
  }
  /* Modo celular: mientras se juega, la sala ocupa toda la pantalla, de pie o
     apaisada, con el mismo reparto, la misma botonera y los mismos gestos que
     Tetris Club (tactil.js), y el arreglo que cada quien haya hecho allá para
     la Batalla ELO (acomodo.js). El aspecto está en juegos.html
     (html.jg-tt-inm). En el PC nada cambia. `verSala`: la persona pidió ver
     la sala (☰), y se respeta hasta que vuelva a entrar con «Jugar en grande». */
  let verSala = false, movil = null, toque = null;
  const celular = () => {
    try { return matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) <= 600; }
    catch { return false; }
  };
  const enCelular = () => document.documentElement.classList.contains("jg-tt-inm");
  const deLado = () => innerWidth > innerHeight;
  const deRaiz = q => () => raiz && raiz.querySelector(q);
  const BLOQUES = TA.bloques({ pozo: deRaiz(".jg-tt-pozo"), barra: deRaiz("#ttHud"), guarda: deRaiz("#ttCajaG"), cola: deRaiz("#ttCajaC"), datos: deRaiz("#ttDatos"),
    rivales: deRaiz("#ttRivales"), batalla: deRaiz("#ttHist"), mueve: deRaiz(".tp-mueve"), medio: deRaiz(".tp-medio"), gira: deRaiz(".tp-gira") });
  const botones = () => !toque || toque.conBotones();
  const acomodo = TA.crear({ host: () => raiz, bloques: BLOQUES, clave: TA.CLAVE, ids: () => TA.ids(true, botones()), cual: () => TA.cual(true, deLado(), botones()), titulo: () => "", aplica: () => ajustaMovil() });
  const alGirar = () => {
    const v = !muerto && !!raiz && !!juego() && !verSala && celular();
    document.documentElement.classList.toggle("jg-tt-inm", v);
    if (raiz) raiz.classList.toggle("jg-tt-chica", !v && !!juego() && celular());
    ajustaMovil();
  };
  /* El pozo se dibuja siempre en las mismas unidades; `n` son los píxeles de
     lienzo por unidad, para que en un teléfono no se vea borroso. */
  const lienzo = (cv, w, h, n) => {
    const a = Math.round(w * n), b = Math.round(h * n);
    if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; }
    cv.getContext("2d").setTransform(n, 0, 0, n, 0, 0);
  };
  const PW = W * CELDA, PH = HV * CELDA;
  function ajustaMovil() {
    if (!raiz) return;
    const pz = raiz.querySelector("#ttPozo"), cg = raiz.querySelector("#ttGuarda"), cc = raiz.querySelector("#ttCola");
    if (!enCelular()) {
      if (!movil) return;
      movil = null; delete raiz.dataset.forma; acomodo.quita();
      for (const c of [pz, cg, cc]) c.style.width = c.style.height = "";
      lienzo(pz, PW, PH, 1); lienzo(cg, 96, 72, 1); lienzo(cc, 96, 300, 1); fx.nitidez(1);
      return;
    }
    const cs = getComputedStyle(raiz), px = k => parseFloat(cs[k]) || 0;
    const w = raiz.clientWidth - px("paddingLeft") - px("paddingRight"), h = raiz.clientHeight - px("paddingTop") - px("paddingBottom");
    if (w < 200 || h < 200) return;
    const r = TT.reparte(w, h, { elo: true, botones: botones() }), d = Math.min(3, window.devicePixelRatio || 1);
    const m = TT.medidas(r, { elo: true, rivales: est ? est.jugadores.length - 1 : 3, suelto: acomodo.pon(w, h), dir: b => BLOQUES[b].el().dataset.dir });
    movil = { med: m, nit: d };
    raiz.dataset.forma = r.tipo;
    for (const k in m.vars) raiz.style.setProperty("--" + k, m.vars[k] + "px");
    raiz.classList.toggle("muchos", m.muchos); raiz.classList.toggle("sin-botones", !botones());
    const n = Math.min(3, Math.max(1, Math.ceil(r.pw * d / PW * 2) / 2));
    lienzo(pz, PW, PH, n); fx.nitidez(n); movil.pozo = n;
    for (const [c, q] of [[cg, m.g], [cc, m.c]]) { lienzo(c, q.w, q.h, d); c.style.width = q.w + "px"; c.style.height = q.h + "px"; }
  }
  const pon = (id, html) => {
    if (firmas[id] === html) return;
    firmas[id] = html;
    const el = raiz && raiz.querySelector("#" + id);
    if (el) el.innerHTML = html;
  };

  const accion = a => {
    if (!s || !juego() || s.fin) return;
    if (a === "objetivo") return cicla();
    if (largadaHasta || a === "pausa") return;
    const ok = TM.accion(s, a);
    if (ok && (a === "izq" || a === "der")) son("mueve", s.p && s.p.x);
  };
  const mando = TM.crearMando(accion);
  let configurando = false;
  const teclaAbajo = e => {
    if (!juego() || configurando) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    mando.baja(e);
  };
  const teclaArriba = e => mando.sube(e);
  // Mando de consola (juegos/audio/mando.js): botones → las mismas teclas.
  let cfgMando = null;
  const ponMando = t => {
    if (!window.Mando) return;
    cfgMando = Object.assign(TM.mandoTetris(t), { menu: () => !juego() || configurando || !s || s.fin, zonas: [{ sel: "#ttTeclasTxt" }] });
    window.Mando.configura(cfgMando);
  };
  /* Una pestaña oculta no recibe `requestAnimationFrame`, y antes eso
     congelaba su pozo: quien cambiaba de pestaña no perdía nunca y la sala
     no se acababa. En una partida a la vez el pozo sigue cayendo: oculta,
     la avanza un temporizador (el navegador lo frena a uno por segundo, y
     `paso` trocea lo que pasó en tramos de 100 ms). */
  const alOcultar = () => {
    clearInterval(fondoT); fondoT = 0;
    if (!document.hidden) { t0 = performance.now(); return; }
    mando.suelta();
    fondoT = setInterval(() => {
      const ahora = performance.now();
      let falta = Math.min(60000, ahora - t0);
      t0 = ahora;
      while (falta > 0 && !muerto) { const d = Math.min(100, falta); falta -= d; paso(ahora, d); }
    }, 1000);
  };

  function montar(host) {
    raiz = document.createElement("div");
    raiz.className = "jg-tt";
    raiz.innerHTML = `
      <div class="jg-barra"><span id="ttFase"></span><span class="jg-tt-ayuda"><span id="ttTeclasTxt"></span> <button type="button" id="ttTeclas" class="jg-btn-mini">⌨ Teclas</button></span><button type="button" id="ttPleno" class="jg-btn-mini jg-tt-pleno" title="Pantalla completa: el pozo a toda la altura">⛶</button></div>
      <div id="ttHud" class="jg-tt-hud"><button type="button" id="ttSala" aria-label="Ver la sala"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="jg-tt-hud-datos" id="ttHudD"></div><button type="button" id="ttCfg" aria-label="Controles táctiles">🎮</button><button type="button" id="ttMudo" aria-label="Sonido"></button></div>
      <div id="ttMira" class="jg-tt-mira" hidden></div>
      <div class="jg-tablero jg-tt-sala">
        <div class="jg-tt-yo">
          <div class="jg-tt-lado"><div class="jg-tt-caja" id="ttCajaG"><small>Guardada</small><canvas id="ttGuarda" width="96" height="72"></canvas></div><div id="ttDatos" class="jg-tt-datos"></div></div>
          <div class="jg-tt-pozo" id="ttPozoCaja"><div id="ttBasura" class="jg-tt-basura"></div><canvas id="ttPozo" width="${W * CELDA}" height="${HV * CELDA}"></canvas><div id="ttAviso" class="jg-tt-aviso"></div><div id="ttAlerta" class="jg-tt-alerta"></div><div id="ttSello" class="jg-tt-cartelazo"></div></div>
          <div class="jg-tt-lado"><div class="jg-tt-caja" id="ttCajaC"><small>Siguientes</small><canvas id="ttCola" width="96" height="300"></canvas></div></div>
        </div>
        <div id="ttRivales" class="jg-tt-rivales"></div>
      </div>
      <button type="button" id="ttGrande" class="jg-tt-grande">📱 Jugar en grande</button>
      <div class="jg-tt-tactil" id="ttTactil"></div>
      <div id="ttHist" class="jg-tt-hist"></div>`;
    host.appendChild(raiz);
    cartel = TFX.cartelCuenta(raiz.querySelector(".jg-tt-pozo"));
    window.addEventListener("resize", alGirar);
    /* La barra del modo celular: salir a ver la sala, los controles y el sonido. */
    const mudo = raiz.querySelector("#ttMudo"), pintaMudo = () => { mudo.textContent = silenciado() ? "🔇" : "🔊"; };
    pintaMudo();
    /* Pulsa el altavoz de la cabecera (tapada en el modo celular), para que los
       dos digan siempre lo mismo. */
    mudo.addEventListener("click", () => { const b = document.getElementById("btnSonido"); if (b) b.click(); else silenciar(!silenciado()); pintaMudo(); });
    raiz.querySelector("#ttSala").addEventListener("click", () => { verSala = true; alGirar(); });
    raiz.querySelector("#ttGrande").addEventListener("click", () => { verSala = false; pintaMudo(); alGirar(); });
    raiz.querySelector("#ttCfg").addEventListener("click", () => { mando.suelta(); configurando = true; toque.panel(() => { configurando = false; }, "🎛 Para mover y estirar cada bloque: Tetris Club → Batalla ELO → Acomodar. Aquí vale el mismo arreglo."); });
    const pintaTeclas = () => { raiz.querySelector("#ttTeclasTxt").textContent = TM.textoTeclas(); };
    pintaTeclas(); ponMando();
    /* ⛶: el modo inmersivo de la sala (el mismo botón de la cabecera), que
       en Tetris agranda el pozo a toda la altura (juegos.html, html.jg-inm .jg-tt). */
    raiz.querySelector("#ttPleno").addEventListener("click", e => { e.currentTarget.blur(); const b = document.getElementById("jgInm"); if (b) b.click(); });
    raiz.querySelector("#ttTeclas").addEventListener("click", () => {
      configurando = true; mando.suelta();
      TM.panelTeclas(document, t => { mando.recarga(t); pintaTeclas(); ponMando(t); }, () => { configurando = false; });
    });
    /* Los dedos: la botonera, los gestos sobre el pozo y la vibración son los
       de Tetris Club. Aquí las acciones se aplican al momento (no hay prueba
       que rehacer), así que «cabe al lado» se pregunta sin columnas pedidas. */
    toque = TT.crear({
      pad: raiz.querySelector("#ttTactil"), zona: raiz,
      ignora: "button,a,input,select,.tp-pad,.jg-barra,.jg-tt-hud,.jg-tt-rival,.jg-tt-hist,#ttCajaG",
      vale: e => enCelular() || !!e.target.closest(".jg-tt-pozo"),
      pozo: () => raiz.querySelector("#ttPozo"), mando, accion,
      cabe: d => TT.cabeAlLado(TM, s, d),
      activo: () => !!juego() && !!s && !s.fin && !largadaHasta && !configurando,
      alCambiar: () => ajustaMovil()
    });
    /* Tocar la caja de la guardada guarda. */
    raiz.querySelector("#ttCajaG").addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" || !juego() || largadaHasta || configurando) return;
      e.preventDefault(); TT.vibra("toque"); accion("guarda");
    });
    document.addEventListener("keydown", teclaAbajo);
    document.addEventListener("keyup", teclaArriba);
    document.addEventListener("visibilitychange", alOcultar);
    /* Tocar un rival lo vuelve mi objetivo. */
    raiz.querySelector("#ttRivales").addEventListener("pointerdown", e => {
      const el = e.target.closest(".jg-tt-rival[data-u]");
      if (!el || !juego()) return;
      e.preventDefault();
      apunta(el.dataset.u);
    });
    desVivo = fb.watchTetrisVivo(pid, v => { vivos = v || {}; pintaRivales(); });
    t0 = performance.now();
    alOcultar();
    raf = requestAnimationFrame(bucle);
  }

  function arranca() {
    if (s || !est || est.fase === "espera") return;
    s = TM.crear({ semilla: est.semilla || 1, subeCada: SUBE_CADA });
    fx = TFX.crearEfectos({ TM, celda: CELDA });
    if (movil) fx.nitidez(movil.pozo);
    aplicada = 0;
    if (juego()) { largadaHasta = performance.now() + 3150; cuentaVista = 0; if (celular() && toque) toque.pista(raiz.querySelector(".jg-tt-pozo")); }
  }
  /* Mientras dure la cuenta devuelve true (el pozo no avanza); cada número
     aparece y suena una vez, y en el «¡YA!» suelta el pozo. */
  function enCuenta(ahora) {
    if (!largadaHasta) return false;
    const falta = largadaHasta - ahora;
    if (falta > 3000) return true;
    const n = Math.max(0, Math.ceil(falta / 1000));
    if (n !== cuentaVista) { cuentaVista = n; if (cartel && !document.hidden) cartel.pon(n); son("cuenta", n); }
    if (n > 0) return true;
    largadaHasta = 0;
    mando.suelta();
    if (toque) toque.sinPista();
    return false;
  }

  /* ---------- el bucle ---------- */
  function bucle(ahora) {
    if (muerto) return;
    raf = requestAnimationFrame(bucle);
    const dt = Math.min(100, ahora - t0);
    t0 = ahora;
    if (!s || !est) return;
    fx.paso(dt);
    paso(ahora, dt);
    dibuja();
  }

  /* Un tramo de partida. Fuera del `!s.fin` a propósito: casi siempre se
     pierde con una tecla (caída instantánea o un giro que ya no cabe), y
     las teclas corren fuera del bucle. Antes el aviso de que me ahogué
     solo salía si el pozo se llenaba por gravedad dentro de este tramo;
     perdiendo con una tecla, el tramo siguiente veía `s.fin` y se lo
     saltaba entero, así que el `cae` no se escribía nunca y la sala seguía
     diciendo que todos estaban en pie. */
  function paso(ahora, dt) {
    if (!s || !est) return;
    if (juego()) {
      if (enCuenta(ahora)) return;
      if (!s.fin) {
        const deben = est.basura[uid] || 0;
        if (deben > aplicada) { const n = deben - aplicada; TM.recibe(s, n); aplicada = deben; if (s.tiempo > 500) { fx.amenaza(n); son("alarma", n); } }
        if (toque) toque.paso(ahora);
        mando.paso(dt);
        s.blando = mando.blando;
        TM.avanza(s, dt);
      }
      eventos();
      if (s.salida > 0) {
        const n = Math.min(12, Math.max(s.salida, Math.floor(s.salida * TV.furia(s.tiempo) / 100)));
        s.salida = 0;
        const a = miObjetivo();
        if (a) { jugar({ t: "ataque", uid, a, n }).catch(() => {}); son("envia", n); misil(uid, a, n); }
      }
      if (!s.fin) { latido(dt); vigilaFuria(); }
      else avisaCaida();
      if (ahora - vivoT > VIVO_MS) {
        vivoT = ahora;
        fb.tetrisVivo(pid, uid, { r: TM.resumen(s), l: s.lineas, p: s.puntos, n: s.nivel, f: s.fin ? 1 : 0, o: s.fin ? "" : miObjetivo() });
      }
    } else if (s && !s.fin && est.fuera[uid]) s.fin = true;
  }

  /* El `cae` se insiste hasta que el reductor me cuente fuera (entonces
     `juego()` deja de llamar aquí): una escritura que falla o que `jugar`
     abandona devuelve false sin lanzar, y antes eso dejaba la caída sin
     escribir para siempre. Un `cae` repetido no hace nada en el reductor. */
  function avisaCaida() {
    const t = performance.now();
    if (caidaEnVuelo || t < caidaOtra) return;
    if (!caidaSonada) { caidaSonada = true; son("fin"); TT.vibra("fin"); if (toque) toque.suelta(); }
    caidaEnVuelo = true;
    Promise.resolve(jugar({ t: "cae", uid, l: s.lineas, p: s.puntos }))
      .then(ok => { caidaOtra = performance.now() + (ok ? 3000 : 1500); },
        () => { caidaOtra = performance.now() + 1500; })
      .then(() => { caidaEnVuelo = false; });
  }

  function eventos() {
    let seco = false;
    for (const e of s.eventos.splice(0)) {
      fx.evento(e);
      if (e.e === "gira") son("gira", s.p && s.p.t, s.p && s.p.x);
      else if (e.e === "guarda") son("guarda");
      else if (e.e === "seco") { seco = true; son("seco", e.a - e.de, e.celdas[0][0]); }
      else if (e.e === "basura") { TT.vibra("golpe"); son("impacto", e.n); alerta(raiz && raiz.querySelector(".jg-tt-pozo"), "atacado"); }
      else if (e.e === "nivel") son("nivel");
      else if (e.e === "fija") {
        if (toque) toque.corta();
        if (e.n || e.ts) TT.vibra(e.n === 4 || e.ts || e.pc ? "tetris" : "linea");
        if (e.n || e.ts) { son("linea", e.n, e.combo, e.ts, e.pc, e.b2b); aviso(e); }
        else if (!seco) son("fija", Math.min(1, TFX.altura(s) / 20), e.bloq && e.bloq[0] && e.bloq[0][0]);
      }
    }
  }
  /* La furia sube (cada pozo la mide con su propio reloj, que arrancó a la
     vez): un sello en el pozo y una sirena. */
  let furiaVista = 100, selloT = 0;
  function vigilaFuria() {
    const fu = TV.furia(s.tiempo);
    if (fu <= furiaVista) return;
    furiaVista = fu;
    sello(`FURIA ×${(fu / 100).toLocaleString("es", { maximumFractionDigits: 1 })}`, "#ff7a3d", fu === 120 ? "la basura pega más fuerte" : "");
    son("furia");
    pintaRivales();
  }
  /* El sello grande en medio del pozo: K.O., la furia. */
  function sello(txt, c, sub) {
    const el = raiz && raiz.querySelector("#ttSello");
    if (!el) return;
    el.innerHTML = `<b style="--c:${c}">${txt}</b>${sub ? `<small>${sub}</small>` : ""}`;
    el.classList.remove("ve"); void el.offsetWidth; el.classList.add("ve");
    clearTimeout(selloT); selloT = setTimeout(() => el.classList.remove("ve"), 1500);
  }
  /* Con la pila a cinco filas del techo late un corazón, y más deprisa si
     además viene basura en camino. */
  function latido(dt) {
    const a = TFX.altura(s), pend = TM.pendiente(s);
    if (a < 15 && !(a >= 11 && pend >= 3)) { latidoT = 0; return; }
    latidoT -= dt;
    if (latidoT <= 0) {
      const k = Math.min(1, Math.max(0, (a - 12) / 8) + pend * 0.06);
      son("latido", k); latidoT = 900 - k * 420;
    }
  }
  /* Una clase que se reinicia, para que la animación vuelva a empezar. */
  const reinicios = new WeakMap();
  function alerta(el, cls, ms = 600) {
    if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    clearTimeout(reinicios.get(el));
    reinicios.set(el, setTimeout(() => el.classList.remove(cls), ms));
  }
  /* El ataque se ve viajar: un proyectil del color de quien lo manda, del
     pozo que limpia al que lo recibe. Va por el DOM (WAAPI, el compositor
     lo mueve) y se borra al llegar. */
  const elDe = u => {
    if (!raiz) return null;
    if (u === uid && jugador(uid) && !ctx.mirando) return raiz.querySelector("#ttPozo");
    return raiz.querySelector(`.jg-tt-rival[data-u="${CSS.escape(u)}"] canvas`);
  };
  const colorDe = u => { const c = (jugador(u) || {}).color; return /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#ff4a3a"; };
  function misil(de, a, n) {
    const d = elDe(a);
    TFX.misil(elDe(de), d, { color: colorDe(de), n, clase: "jg-tt-misil", dura: MISIL_MS, alLlegar: () => {
      if (muerto) return;
      if (a === uid) alerta(raiz && raiz.querySelector(".jg-tt-pozo"), "atacado");
      else if (d) alerta(d.closest(".jg-tt-rival"), "golpe", 450);
    } });
  }
  let alertaT = 0;
  function avisaAtaque(de, n) {
    const el = raiz && raiz.querySelector("#ttAlerta");
    if (!el) return;
    alertaHasta = performance.now() + 1700;
    el.innerHTML = `<span style="--c:${colorDe(de)}">⚠ <b translate="no">${esc(Nombre(de))}</b> te manda ${n}</span>`;
    el.classList.remove("ve"); void el.offsetWidth; el.classList.add("ve");
    clearTimeout(alertaT);
    alertaT = setTimeout(() => el.classList.remove("ve"), 1700);
  }
  /* Alguien me pone en la mira: el mismo cartel, más corto, si no hay ya
     uno de ataque en pantalla. */
  let alertaHasta = 0;
  function avisaMira(de) {
    const el = raiz && raiz.querySelector("#ttAlerta");
    if (!el || performance.now() < alertaHasta) return;
    el.innerHTML = `<span class="mira" style="--c:${colorDe(de)}">👁 <b translate="no">${esc(Nombre(de))}</b> te apunta</span>`;
    el.classList.remove("ve"); void el.offsetWidth; el.classList.add("ve");
    clearTimeout(alertaT);
    alertaT = setTimeout(() => el.classList.remove("ve"), 1300);
  }
  let avisoT = 0;
  function aviso(e) {
    const nom = ["", "Simple", "Doble", "Triple", "¡TETRIS!"][e.n] || "";
    const partes = [];
    if (e.ts) partes.push("T-Spin");
    if (nom) partes.push(nom);
    if (e.pc) partes.push("Limpieza total");
    if (e.b2b) partes.push("B2B");
    if (e.combo > 0) partes.push("Combo ×" + e.combo);
    if (e.atq) partes.push("+" + e.atq + " ⇢");
    const el = raiz && raiz.querySelector("#ttAviso");
    if (!el) return;
    el.textContent = partes.join(" · ");
    el.dataset.k = e.pc ? "pc" : e.n >= 4 ? "tetris" : e.ts ? "ts" : "combo";
    el.classList.remove("ve"); void el.offsetWidth; el.classList.add("ve");
    clearTimeout(avisoT);
    avisoT = setTimeout(() => el.classList.remove("ve"), 1400);
  }

  function dibuja() {
    const cv = raiz.querySelector("#ttPozo");
    const c = cv.getContext("2d");
    const pend = TM.pendiente ? TM.pendiente(s) : 0;
    fx.pinta(c, s, { pendiente: s.fin ? 0 : pend });
    fx.sacude(cv);
    const g = raiz.querySelector("#ttGuarda").getContext("2d"), q = raiz.querySelector("#ttCola").getContext("2d");
    if (movil) TT.pintaCajas(TFX, TM, g, q, movil.med, s, movil.nit);
    else {
      g.clearRect(0, 0, 96, 72);
      TFX.pintaPieza(g, TM, s.guardada, 48, 36, 18, s.puedeGuardar ? 1 : 0.35);
      q.clearRect(0, 0, 96, 300);
      s.cola.slice(0, 5).forEach((t, i) => TFX.pintaPieza(q, TM, t, 48, 30 + i * 60, i ? 14 : 18));
    }
    pon("ttBasura", `<i class="${pend >= 4 ? "carga peligro" : pend ? "carga" : ""}" style="height:${Math.min(100, pend * 100 / HV)}%"></i>`);
    /* El borde del pozo late en rojo con la pila cerca del techo. */
    const a = s.fin ? 0 : TFX.altura(s), pel = a >= 17 ? 3 : a >= 14 || a >= 11 && pend >= 4 ? 2 : a >= 11 ? 1 : 0;
    const caja = raiz.querySelector("#ttPozoCaja");
    if (caja && caja.dataset.peligro !== String(pel)) caja.dataset.peligro = pel;
    pon("ttDatos", `<p><small>Líneas</small><b>${s.lineas}</b></p><p><small>Puntos</small><b>${s.puntos}</b></p><p><small>Nivel</small><b>${s.nivel}</b></p>`);
  }

  /* Los rivales, y quién apunta a quién: mi objetivo lleva la diana y el
     sello «Objetivo»; quien me apunta se enciende en rojo y dice «→ TÚ»;
     cada tarjeta dice a quién ataca ese rival. Mi pozo se enrojece por
     cada rival que me tiene en la mira, y la barra de encima lo resume. */
  function pintaRivales() {
    if (!raiz || !est) return;
    const cont = raiz.querySelector("#ttRivales");
    const otros = est.jugadores.filter(j => j.uid !== uid || ctx.mirando || !jugador(uid));
    const firma = otros.map(j => j.uid + (est.fuera[j.uid] ? "x" : "")).join(",");
    if (firmas.ttRivales !== firma) {
      firmas.ttRivales = firma;
      cont.innerHTML = otros.map(j => `
        <div class="jg-tt-rival${est.fuera[j.uid] ? " fuera" : ""}${est.ganador === j.uid ? " gana" : ""}" data-u="${esc(j.uid)}">
          <em class="jg-tt-sello">🎯 Objetivo</em>
          <span class="jg-tt-lienzo"><span class="jg-tt-diana" aria-hidden="true"><i></i><i></i><i></i><i></i></span><canvas width="${W * 9}" height="${HV * 9}"></canvas></span>
          <span class="nom" style="--c:${esc(j.color || "#888")}" translate="no">${esc(j.nombre || "")}</span>
          <small class="apunta"></small>
          <small class="dat"></small>
        </div>`).join("");
    }
    const jugando = est.fase === "jugando", yo = juego(), obj = yo ? miObjetivo() : "";
    const meApuntan = [];
    for (const j of otros) {
      const el = cont.querySelector(`[data-u="${CSS.escape(j.uid)}"]`);
      if (!el) continue;
      const v = vivos[j.uid] || {}, fuera = !!est.fuera[j.uid];
      TM.pintaResumen(el.querySelector("canvas").getContext("2d"), v.r || "", { celda: 9, muerto: fuera });
      const l = fuera ? est.lineas[j.uid] : (v.l || 0);
      el.querySelector(".dat").textContent = `${l} líneas · ${est.enviadas[j.uid] || 0} enviadas${fuera ? " · fuera" : ""}`;
      const o = jugando && !fuera ? objetivoDe(j.uid) : "";
      if (o && o === uid && yo) meApuntan.push(j.uid);
      el.classList.toggle("objetivo", !!obj && obj === j.uid);
      el.classList.toggle("teapunta", !!o && o === uid && yo);
      el.title = yo && !fuera ? "Atacar a " + (j.nombre || "") : "";
      const ap = el.querySelector(".apunta"), txt = !o ? "" : o === uid && yo ? "→ TÚ" : "→ " + nombre(o);
      if (ap.textContent !== txt) { ap.textContent = txt; ap.style.setProperty("--c", o === uid && yo ? "#ff4a5e" : colorDe(o)); }
    }
    /* Los que me apuntan ahora y antes no: aviso y dos pitidos. */
    if (yo && apuntaban) for (const u of meApuntan) if (!apuntaban.includes(u)) { son("teApuntan"); avisaMira(u); break; }
    apuntaban = yo ? meApuntan : null;
    const caja = raiz.querySelector("#ttPozoCaja");
    if (caja) caja.dataset.apuntan = Math.min(3, meApuntan.length);
    if (toque) toque.objetivo(yo, obj ? Nombre(obj) : "Objetivo", obj ? colorDe(obj) : "");
    if (yo && movil) {
      const fur = s ? TV.furia(s.tiempo) : 100, falta = s ? Math.max(0, Math.ceil((60000 - s.tiempo) / 1000)) : 60;
      pon("ttHudD", `<span><small>En pie</small><b>${est.vivos.length}</b></span>` +
        `<span class="${fur > 100 ? "arde" : ""}"><small>Furia</small><b>${fur > 100 ? "×" + (fur / 100).toLocaleString("es", { maximumFractionDigits: 1 }) : `en ${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, "0")}`}</b></span>` +
        `<span class="${meApuntan.length ? "peligro" : ""}"><small>Te apuntan</small><b>${meApuntan.length}</b></span>`);
    }
    const mira = raiz.querySelector("#ttMira");
    mira.hidden = !yo;
    if (yo) {
      const teclas = (TM.leeTeclas().objetivo || []).map(TM.nombreTecla).join(" / ");
      const chip = u => `<b class="jg-tt-chip" style="--c:${colorDe(u)}" translate="no">${esc(Nombre(u))}</b>`;
      const fu = s ? TV.furia(s.tiempo) : 100;
      raiz.dataset.furia = fu >= 200 ? 3 : fu >= 150 ? 2 : fu > 100 ? 1 : 0;
      pon("ttMira", `<span class="jg-tt-vivos"><b>${est.vivos.length}</b> en pie</span>` +
        `<span class="jg-tt-furia${fu > 100 ? " arde" : ""}">${fu > 100 ? `🔥 Furia <b>×${(fu / 100).toLocaleString("es", { maximumFractionDigits: 1 })}</b>` : "🔥 Furia en 1:00"}</span>` +
        `<span>🎯 Atacas a ${obj ? chip(obj) : "—"} <small>${teclas ? "cambia con " + esc(teclas) + " o " : ""}tocando un rival</small></span>` +
        `<span class="${meApuntan.length ? "peligro" : "calma"}">${meApuntan.length ? "👁 Te apunta" + (meApuntan.length > 1 ? "n " : " ") + meApuntan.map(chip).join(" ") : "👁 Nadie te apunta"}</span>`);
    }
  }

  function pintaHist() {
    const verbo = (u, tu, el) => u === uid ? tu : Nombre(u) + " " + el;
    const txt = e => {
      if (e.e === "ataque") return verbo(e.uid, "Mandas", "manda") + ` ${e.n} de basura a ${e.a === uid ? "ti" : nombre(e.a)}`;
      if (e.e === "cae") return verbo(e.uid, "Te sale el pozo por arriba", "queda fuera");
      if (e.e === "abandona") return verbo(e.uid, "Abandonas", "abandona");
      if (e.e === "gana") return e.uid === uid ? "¡Ganas la sala!" : Nombre(e.uid) + " gana la sala";
      return "";
    };
    pon("ttHist", est.hist.slice(-6).reverse().map(e => `<p>${esc(txt(e))}</p>`).join(""));
  }

  function actualizar(partida, estado) {
    p = partida; est = estado;
    arranca();
    let f;
    if (est.fase === "espera") f = "Esperando jugadores";
    else if (est.fase === "fin") f = est.ganador === uid ? "¡Ganaste!" : est.ganador ? Nombre(est.ganador) + " gana" : "Fin";
    else if (ctx.mirando || !jugador(uid)) f = "Mirando · " + est.vivos.length + " en pie";
    else if (est.fuera[uid]) f = "Fuera · quedan " + est.vivos.length;
    else f = "Quedan " + est.vivos.length + " en pie";
    /* Mientras no llega nadie, el atajo a la Batalla ELO de Tetris Club. */
    pon("ttFase", esc(f) + (est.fase === "espera" ? ` · <a href="#solo/tetris">¿Sin rivales? Batalla ELO contra bots en Tetris Club</a>` : ""));
    raiz.classList.toggle("mirando", !juego());
    alGirar();
    const n = est.hist.length ? est.hist[est.hist.length - 1].i : -1;
    /* La primera vez solo se toma nota (no se repite lo de antes de entrar). */
    if (visto !== null && n > visto) {
      for (const e of est.hist) {
        if (e.i <= visto) continue;
        if (e.e === "cae" && e.uid !== uid) { sello("K.O.", colorDe(e.uid), `${Nombre(e.uid)} queda fuera`); son("ko", false); continue; }
        if (e.e !== "ataque") continue;
        if (e.a === uid && e.uid !== uid) { avisaAtaque(e.uid, e.n); misil(e.uid, uid, e.n); }
        else if (e.uid !== uid) misil(e.uid, e.a, e.n);
      }
    }
    visto = n;
    pintaHist();
    pintaRivales();
    if (est.fase === "fin") {
      if (s) s.fin = true;
      if (!finPedido && !ctx.mirando && jugador(uid) && !(p.fin && p.fin.at)) {
        finPedido = true;
        Promise.resolve(terminar(est.ganador, est.motivo)).catch(() => { finPedido = false; })
          .then(() => fb.borraVivo(pid));
      }
      if (ctx.listo) ctx.listo();
    }
  }

  function destruir() {
    muerto = true;
    window.removeEventListener("resize", alGirar);
    document.documentElement.classList.remove("jg-tt-inm");
    if (toque) toque.destruir();
    cancelAnimationFrame(raf);
    clearTimeout(avisoT); clearTimeout(alertaT); clearTimeout(selloT); clearInterval(fondoT);
    document.removeEventListener("keydown", teclaAbajo);
    document.removeEventListener("keyup", teclaArriba);
    if (window.Mando && cfgMando) window.Mando.libera(cfgMando);
    document.removeEventListener("visibilitychange", alOcultar);
    if (desVivo) desVivo();
    if (raiz) raiz.remove();
  }

  return { montar, actualizar, destruir, ocupado: () => false };
}
