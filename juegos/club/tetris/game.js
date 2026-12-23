/* Tetris Club: el pozo en solitario, sobre el mismo motor que la sala
   multijugador (TetrisMotor). Cuatro modos: Maratón (hasta que no quepa),
   Sprint (40 líneas contra el reloj), Ultra (dos minutos) y la Batalla ELO
   (tú contra tres bots de tu nivel, todos contra todos; la tabla es el ELO
   de cada uno, suba o baje: TetrisVS, vs.js, versión 4). */
(() => {
  'use strict';
  const TM = window.TetrisMotor, FX = window.TetrisFX, TV = window.TetrisVS, TT = window.TetrisTactil, TA = window.TetrisAcomodo;
  const $ = id => document.getElementById(id);
  const CLAVE = window.Club?.storageKey('tetris-club-v1') || 'tetris-club-v1';
  const SPRINT = TM.SPRINT, ULTRA_MS = TM.ULTRA_MS;
  /* La cuenta entra en la semilla de cada partida (TM.semillaDe): la
     prueba de un récord no le sirve a otra persona. */
  const CUENTA = new URLSearchParams(location.search).get('cuenta') || 'local';
  const NOMBRE = { maraton: 'Maratón', sprint: 'Sprint', ultra: 'Ultra', elo: 'Batalla ELO' };
  /* ¿Se guarda en una cuenta? Solo dentro de Juegos y con sesión: el ELO de
     un invitado (o de esta página abierta suelta) vive solo en el navegador. */
  const PARAMS = new URLSearchParams(location.search);
  const CONECTADO = window.parent !== window && PARAMS.get('invitado') !== '1' && CUENTA !== 'invitado' && CUENTA !== 'local';
  /* Los colores de los tres bots (miniatura, nombre y aviso de ataque). */
  const COLOR_BOT = ['#ff9f43', '#2fd3e8', '#ff4fa3'];
  /* El tuyo: tus misiles y la diana sobre tu objetivo. */
  const COLOR_TU = '#ffd23f';

  let guardado = {};
  try { guardado = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (_) { /* Storage es opcional. */ }
  /* El VS Bots de tres dificultades se reemplazó por la Batalla ELO. */
  let modo = guardado.modo === 'bots' ? 'elo' : NOMBRE[guardado.modo] ? guardado.modo : 'maraton';
  let sonido = guardado.sonido !== false;
  const records = guardado.records || {};
  /* El ELO de esta cuenta en este navegador: `elo`, `j` (partidas jugadas,
     lo que la tabla guarda como `tiempo`), los números para el panel y
     `enCurso` = {j, elo} mientras se juega una batalla: si la página se
     cierra o se recarga a medias, al volver cuenta como último puesto (si
     no, recargar sería elegir otra vez la misma partida sabiendo las piezas). */
  const ELO0 = () => ({ elo: TV.ELO_INICIAL, j: 0, mejor: TV.ELO_INICIAL, gano: 0, podios: 0, racha: 0, mejorRacha: 0, ult: [], enCurso: null });
  let elo = Object.assign(ELO0(), guardado.elo && typeof guardado.elo === 'object' ? guardado.elo : {});
  if (!Number.isSafeInteger(elo.elo) || !Number.isSafeInteger(elo.j)) elo = ELO0();
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ modo, sonido, records, elo })); } catch (_) { /* nada */ } };
  const tabla = () => modo;
  /* En Sprint compite el tiempo (menos es mejor). */
  const porTiempo = () => modo === 'sprint';
  const esElo = () => modo === 'elo';

  /* `g` graba la partida (TM.grabadora); `resto` es el tiempo real que
     aún no llega a un paso entero; `pared` mide, con el reloj del
     sistema, cuánto se jugó de verdad (va en la prueba: un reloj del
     juego frenado a mano se nota contra él). */
  let s = null, g = null, estado = 'menu', ultimo = 0, resto = 0, pared = 0, paredAntes = 0;
  /* La largada: tres segundos de cuenta atrás (estado 'cuenta') antes de que
     corra nada. Durante la cuenta el pozo ya tiene su pieza pero no hay
     pasos, ni teclas, ni reloj de pared, ni registro de pulsaciones: la
     prueba empieza en el «¡YA!», igual que si la cuenta no existiera. */
  const LARGADA_MS = 3000;
  let cuentaIni = 0, cuentaVista = 0, porLargar = false, reanudando = false;
  /* Las pulsaciones de la partida (TM.registroTeclas), para la capa
     anti-bot: instante, cuánto se mantuvo y de dónde vino cada una. */
  let pulsos = null;
  const hayMando = () => { try { return [...(navigator.getGamepads?.() || [])].some(p => p && p.connected); } catch (_) { return false; } };
  /* De dónde viene un evento: el teclado o el dedo de verdad (isTrusted),
     el mando (mando.js despacha teclas sintéticas marcadas `__mando`, y
     valen si hay un mando conectado) o nadie (un script). */
  const origen = (e, tactil) => e.__mando ? (hayMando() ? 'M' : 'X') : !e.isTrusted ? 'X' : tactil ? 'T' : '';
  const pozo = $('pozo'), cx = pozo.getContext('2d');
  const cxG = $('guarda').getContext('2d'), cxC = $('cola').getContext('2d');
  /* Los efectos (fx.js) se rehacen en cada partida: no hay nada que
     arrastrar de la anterior. */
  /* El pozo se dibuja siempre en 300 × 600 unidades; `nit` son los píxeles de
     lienzo por unidad (mesa.js agranda el pozo y así no se ve borroso). */
  const PW = pozo.width, PH = pozo.height;
  let nit = 1, nitC = 1;
  const nuevosEfectos = () => { const f = FX.crearEfectos({ TM, celda: PW / TM.W }); f.nitidez(nit); return f; };
  let fx = nuevosEfectos();
  const lienzo = (cv, w, h, n) => { const a = Math.round(w * n), b = Math.round(h * n); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } cv.getContext('2d').setTransform(n, 0, 0, n, 0, 0); };
  /* Las siguientes, de pie o a lo ancho y de una a cinco. */
  let cola = { n: 5, acostada: false };
  /* El reparto del modo celular (TT.reparte), o null fuera de él. Mientras
     dura, los tamaños los pone `ajustaMovil` y no la mesa. */
  let movil = null;
  const medCola = () => cola.acostada ? [cola.n * 72 + 4, 62] : [100, cola.n * 62 + 10];
  function ponCola(c) { cola = c; if (movil) return; const [w, h] = medCola(), cv = $('cola'); lienzo(cv, w, h, nitC); cv.style.width = w + 'px'; }
  const mesa = window.TetrisMesa.crear({
    clave: window.Club?.storageKey('tetris-club-mesa') || 'tetris-club-mesa',
    elo: () => esElo(), alFormar: ponCola,
    alEscalar(k, kc) {
      if (movil) return;
      const d = Math.min(2, window.devicePixelRatio || 1), paso = v => Math.min(3, Math.max(1, Math.ceil(v * d * 2 - .1) / 2));
      nit = paso(k * 320 / PW); nitC = paso(kc);
      lienzo(pozo, PW, PH, nit); lienzo($('guarda'), 100, 70, nitC); lienzo($('cola'), ...medCola(), nitC);
      fx.nitidez(nit);
    },
    alAbrir() {
      if (estado === 'jugando' || estado === 'cuenta') pausa();
      configurando = true; mando.suelta(); bloqueaModos(true);
      batallaFirma = ''; rivalesFirma = ''; pintaRivales();
    },
    alCerrar() {
      configurando = false; bloqueaModos(estado === 'pausa');
      batallaFirma = ''; rivalesFirma = ''; pintaRivales();
      (estado === 'pausa' ? pozo : $('acomoda')).focus({ preventScroll: true });
    }
  });
  /* Lo mismo en el celular (acomodo.js): cada bloque se mueve y se estira, y
     cada teléfono guarda lo suyo; un arreglo para la batalla y otro para los
     demás modos, de pie y apaisado, con botones y sin ellos. Se entra desde
     «Controles táctiles» o desde la pausa. */
  const bloque = (q, nombre, min, mas) => Object.assign({ el: () => document.querySelector(q), nombre, min }, mas);
  const BLOQUES = {
    pozo: bloque('.tt-pozo', 'Pozo', [108, 208], { fijo: true, pozo: true }),
    barra: bloque('#hud', 'Barra', [200, 40], { fijo: true, dir: [3.2, 99] }),
    guarda: bloque('.tt-guarda', 'Guardada', [44, 46]),
    cola: bloque('.tt-sig', 'Siguientes', [44, 46]),
    datos: bloque('.tt-datos', 'Datos', [48, 40], { dir: [3, 1], base: { x: .3, y: .2, w: .3, h: .14 } }),
    rivales: bloque('#rivales', 'Rivales', [52, 78], { dir: [.95, 99] }),
    batalla: bloque('#batalla', 'Registro', [120, 24], { base: { x: .2, y: .6, w: .6, h: .1 } }),
    mueve: bloque('.tp-mueve', 'Mover', [88, 48], { fijo: true, dir: [3, 1.9] }),
    medio: bloque('.tp-medio', 'Guardar', [44, 44], { dir: [1.15, 99] }),
    gira: bloque('.tp-gira', 'Girar y soltar', [88, 48], { fijo: true, dir: [3, 1.9] })
  };
  /* Cómo está el teléfono, medido en la ventana de arriba: el marco del juego
     cambia de forma solo, al llenar la pantalla. */
  const deLado = () => { let w = window; try { if (window.top.innerWidth) w = window.top; } catch (_) { /* otra página nos enmarca */ } return w.innerWidth > w.innerHeight; };
  const acomodo = TA.crear({
    host: () => document.querySelector('.tt-centro'), bloques: BLOQUES, clave: 'jg.tetris.acomodo',
    ids: () => ['pozo', 'barra', 'guarda', 'cola', 'datos', ...(esElo() ? ['rivales', 'batalla'] : []), ...(toque.conBotones() ? ['mueve', 'medio', 'gira'] : [])],
    cual: () => `${esElo() ? 'elo' : 'solo'}-${deLado() ? 'lado' : 'pie'}${toque.conBotones() ? '' : '-gestos'}`,
    titulo: () => `${esElo() ? 'Batalla ELO' : 'Maratón, Sprint y Ultra'} · ${deLado() ? 'apaisado' : 'de pie'}`,
    aplica: () => ajustaMovil(),
    alAbrir() {
      if (estado === 'jugando' || estado === 'cuenta') pausa();
      configurando = true; autoHasta = 0; mando.suelta();
      document.documentElement.classList.add('tt-acomodando');
      inmersivo(true);
      batallaFirma = ''; rivalesFirma = ''; if (esElo()) pintaRivales();
    },
    alCerrar() {
      configurando = false;
      document.documentElement.classList.remove('tt-acomodando');
      batallaFirma = ''; rivalesFirma = ''; if (esElo()) pintaRivales();
      if (estado === 'menu') inmersivo(false);
    }
  });
  const acomodando = () => mesa.editando() || acomodo.editando();
  const abreAcomodo = () => { if (window.Club?.celular?.({ apaisado: true })) acomodo.edita(); };
  /* Lo que se ve al acomodar sin partida: un pozo a medio llenar. */
  let muestra = null;
  function deMuestra() {
    if (muestra) return muestra;
    muestra = TM.grabadora({ cuenta: 'muestra', sal: 7, modo: 'maraton' }).s;
    const filas = ['.....TTT..', 'LLL..OOTSS', 'LJJJIOO.SS', 'ZZJ.ISSTTT', 'JZZOOSST.L'];
    filas.forEach((f, i) => [...f].forEach((t, x) => { muestra.pozo[(TM.H - filas.length + i) * TM.W + x] = t === '.' ? '' : t; }));
    muestra.guardada = 'T';
    return muestra;
  }
  const cartel = FX.cartelCuenta(pozo.parentElement);

  const reloj = ms => { const t = Math.max(0, ms) / 1000, f = porTiempo(); return `${Math.floor(t / 60)}:${(t % 60).toFixed(f ? 2 : 0).padStart(f ? 5 : 2, '0')}`; };
  const cat = () => `club-tetris-${tabla()}`;
  const mejor = r => esElo() ? String(elo.elo) : porTiempo() ? (r?.tiempo ? reloj(r.tiempo) : '—') : (r?.puntos ? String(r.puntos) : '—');
  function mejora(r) {
    if (esElo()) return false;
    const a = records[tabla()];
    if (porTiempo()) return !a?.tiempo || r.tiempo < a.tiempo;
    return !a?.puntos || r.puntos > a.puntos;
  }
  window.addEventListener('club-record', e => {
    const d = e.detail; if (!d || d.categoria !== cat()) return;
    if (d.categoria === 'club-tetris-elo') return eloDeNube(d);
    if (mejora(d)) { records[tabla()] = { puntos: d.puntos, tiempo: d.tiempo }; guarda(); pintaDatos(); }
  });
  /* La tabla del ELO llegó (con tu fila o sin ella): desde ahí se sabe de
     qué ELO partes, y se puede jugar. */
  window.addEventListener('club-tabla', e => {
    const d = e.detail; if (!d || d.categoria !== 'club-tetris-elo') return;
    if (d.propio) eloDeNube(d.propio);
    nubeLista = true; revisaAbandono(); ponElo();
  });

  /* ---------- sonido ---------- */
  let audio = null, sonando = false, fresco = true;
  function iniciaAudio() {
    if (!sonido) return;
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!audio && A && window.Chip && window.Temas) {
        const c = new A(), m = c.createGain(), mu = c.createGain(), fx = c.createGain();
        m.gain.value = .6; mu.gain.value = .45; fx.gain.value = .75;
        mu.connect(m); fx.connect(m); m.connect(c.destination);
        /* Dos temas: «Neón 84» para jugar solo y «Batalla de bloques» (168,
           con bombeo) para la Batalla ELO. */
        const T = window.Temas.temas;
        audio = { ctx: c, fx, mu, tema: 'neon', reps: {}, son: FX.crearSonido(c, fx) };
        audio.repDe = k => audio.reps[k] || (audio.reps[k] = new window.Chip.Reproductor(c, mu, T[k] || T.neon));
        audio.rep = audio.repDe('neon');
      }
      if (audio?.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
    } catch (_) { audio = null; }
  }
  function musica() {
    if (!audio) return;
    const quiere = esElo() ? 'tetris-batalla' : 'neon';
    if (audio.tema !== quiere) { audio.rep.detener(); audio.tema = quiere; audio.rep = audio.repDe(quiere); fresco = true; sonando = false; }
    const r = audio.rep;
    if (!sonido || estado !== 'jugando' || audio.ctx.state !== 'running') {
      if (sonando || r.voces.size) r.detener();
      sonando = false; return;
    }
    if (fresco) { r.reinicia(); fresco = false; }
    sonando = true;
    const alto = altura();
    if (esElo() && g?.m) {
      /* La batalla aprieta: el tempo sube con el nivel y la furia, y el
         arpegio entra cuando la pila sube, te apuntan o la furia ya pega. */
      const fu = g.m.furia(), ap = [1, 2, 3].filter(i => g.m.fuera[i] < 0 && g.m.objetivo[i] === 0).length;
      r.tempo = 1 + Math.min(.1, (s.nivel - 1) * .008) + (fu > 100 ? .03 : 0) + (alto > 14 ? .05 : 0);
      r.capas.arp = alto > 10 || ap >= 2 || fu > 100 ? 1 : 0;
      r.capas.lead = alto > 16 ? .7 : 1;
    } else r.tempo = 1 + Math.min(.12, (s.nivel - 1) * .01) + (alto > 14 ? .06 : 0);
    try { r.tick(.2); } catch (_) { /* el sonido nunca bloquea */ }
  }
  /* Los efectos suenan con el motor de fx.js (el pozo como instrumento),
     no con el chip: ver la cabecera de fx.js. */
  function efecto(k, ...a) {
    if (!sonido || !audio || !audio.son[k]) return;
    audio.son[k](...a);
  }
  const altura = () => s ? FX.altura(s) : 0;
  /* El latido: con la pila a cinco filas del techo, un corazón que se
     acelera cuanto más cerca está. */
  let latidoT = 0;
  function latido(dt) {
    const a = altura();
    if (estado !== 'jugando' || a < 15) { latidoT = 0; return; }
    latidoT -= dt;
    if (latidoT <= 0) { const k = (a - 14) / 6; efecto('latido', k); latidoT = 900 - k * 380; }
  }

  /* ---------- partida ---------- */
  function empieza() {
    if (esElo() && !eloListo()) return;
    iniciaAudio();
    let sal = (Math.random() * 2 ** 32) >>> 0;
    try { sal = crypto.getRandomValues(new Uint32Array(1))[0]; } catch (_) { /* con Math.random basta */ }
    const alJugar = a => { if ((a === 'izq' || a === 'der') && s && s.p) efecto('mueve', s.p.x); };
    /* La Batalla ELO graba igual, pero con el mundo de cuatro pozos de vs.js
       y la sal que le toca a esta partida (sale de la cuenta y de `j`). */
    g = esElo() ? TV.grabadora({ cuenta: CUENTA, elo: { j: elo.j, elo: elo.elo }, alJugar }) : TM.grabadora({ cuenta: CUENTA, sal, modo, alJugar });
    s = g.s;
    rivalesFirma = ''; batallaFirma = ''; feed = []; furiaVista = 100; $('sello').className = 'tt-sello-grande';
    $('capaElo').hidden = true; avisoAbandono = '';
    fx = nuevosEfectos();
    pulsos = null;
    mando.suelta();
    $('capa').hidden = true;
    bloqueaModos(true);
    reanudando = false;
    cuenta();
    inmersivo(true);
    if (matchMedia('(pointer:coarse)').matches) toque.pista(pozo.parentElement);
    document.getElementById('tt').classList.add('en-batalla');
    if (esElo()) pintaRivales();
    mesa.ajusta(); mesa.aLaVista();
    pozo.focus({ preventScroll: mesa.activa() });
  }
  function cuenta() {
    estado = 'cuenta'; porLargar = false;
    // Un respiro antes del «3»: el audio recién despertado por el clic tarda unos ms en sonar.
    cuentaIni = performance.now() + 150; cuentaVista = 0;
  }
  // Cada número aparece y suena una vez; en el «¡YA!» empieza la partida de verdad.
  function cuentaPaso(t) {
    if (t < cuentaIni) return;
    const n = Math.max(0, 3 - Math.floor(Math.max(0, t - cuentaIni) / (LARGADA_MS / 3)));
    if (n === cuentaVista) return;
    cuentaVista = n;
    cartel.pon(n); efecto('cuenta', n);
    if (n === 0) largada();
  }
  function largada() {
    toque.sinPista();
    /* Volver de una pausa en el celular: la partida sigue donde estaba, con
       las mismas pulsaciones y el mismo reloj de pared. */
    if (reanudando) { reanudando = false; estado = 'jugando'; ultimo = 0; paredAntes = 0; mando.suelta(); return; }
    estado = 'jugando'; fresco = true; ultimo = 0; resto = 0; pared = 0; paredAntes = 0;
    pulsos = TM.registroTeclas(performance.now());
    mando.suelta();
    /* Desde el «¡YA!» la batalla cuenta: si no se termina, es el último puesto. */
    if (esElo()) { elo.enCurso = { j: elo.j, elo: elo.elo }; guarda(); }
  }
  function termina(gano) {
    /* En el celular el resultado se ve en la misma pantalla del juego (la
       capa la llena): antes volvía la página del sitio, desplazada arriba, y
       «Otra vez» quedaba bajo el borde. */
    estado = 'fin';
    toque.suelta(); TT.vibra('fin');
    bloqueaModos(false);
    mando.suelta();
    document.getElementById('tt').classList.remove('en-batalla');
    if (esElo()) return terminaElo(gano);
    const r = { puntos: s.puntos, tiempo: Math.max(1, Math.round(s.tiempo)) };
    const vale = modo === 'sprint' ? gano : r.puntos >= 1;
    const nuevo = vale && mejora(r);
    if (nuevo) { antesDelRecord = { tabla: tabla(), cat: cat(), r: records[tabla()] }; records[tabla()] = r; guarda(); }
    if (vale) window.Club?.result({ categoria: cat(), puntos: modo === 'sprint' ? SPRINT : r.puntos, tiempo: r.tiempo },
      g.prueba({ w: Math.round(pared), k: pulsos.texto() }));
    efecto(nuevo ? 'record' : 'fin');
    $('capaElo').hidden = true;
    capa(
      modo === 'sprint' ? (gano ? '¡40 líneas!' : 'Se llenó') : modo === 'ultra' && gano ? '¡Tiempo!' : 'Se acabó',
      modo === 'sprint' ? (gano ? `En ${reloj(r.tiempo)}${nuevo ? ' · ¡récord!' : ''}` : `${s.lineas} de ${SPRINT} líneas`)
        : `${r.puntos} puntos · ${s.lineas} líneas${nuevo ? ' · ¡récord!' : ''}`,
      'Otra vez');
    pintaDatos();
  }
  /* ---------- la Batalla ELO ---------- */
  /* Los rangos, para que el número cuente algo: cada 200 puntos uno nuevo. */
  const RANGOS = [[0, 'Hierro', '⚙️'], [800, 'Bronce', '🥉'], [1000, 'Plata', '🥈'], [1200, 'Oro', '🥇'], [1400, 'Platino', '💠'],
    [1600, 'Diamante', '💎'], [1800, 'Maestro', '🔮'], [2000, 'Gran Maestro', '👑'], [2200, 'Leyenda', '🌟']];
  function rango(e) {
    let i = 0;
    while (i < RANGOS.length - 1 && e >= RANGOS[i + 1][0]) i++;
    const sig = RANGOS[i + 1];
    return { nombre: RANGOS[i][1], icono: RANGOS[i][2], sig: sig ? sig[1] : '', prog: sig ? (e - RANGOS[i][0]) / (sig[0] - RANGOS[i][0]) : 1, falta: sig ? sig[0] - e : 0 };
  }
  /* Con sesión no se juega hasta saber el ELO de la nube (otro aparato pudo
     jugar más partidas); si la página no contesta en unos segundos, se
     sigue con el de aquí. */
  let nubeLista = !CONECTADO;
  if (CONECTADO) setTimeout(() => { if (!nubeLista) { nubeLista = true; revisaAbandono(); ponElo(); } }, 5000);
  const eloListo = () => nubeLista && !elo.enCurso;
  /* La fila de la nube manda si va más adelante (más partidas) o si va
     igual con otro ELO; si va atrás, lo de aquí todavía no subió. */
  function eloDeNube(f) {
    if (!f || !Number.isSafeInteger(f.puntos) || !Number.isSafeInteger(f.tiempo)) return;
    if (f.tiempo > elo.j || f.tiempo === elo.j && f.puntos !== elo.elo) {
      if (estado === 'jugando' || estado === 'cuenta' || estado === 'pausa') return;
      if (elo.enCurso && elo.enCurso.j < f.tiempo) elo.enCurso = null;
      elo.elo = f.puntos; elo.j = f.tiempo; elo.mejor = Math.max(elo.mejor, f.puntos);
      guarda(); ponElo(); pintaDatos(); pintaSiguiente();
    }
  }
  /* Lo que se manda a la página con cada batalla: la fila nueva y su prueba. */
  function mandaElo(nuevo, prueba) {
    if (!CONECTADO) return;
    window.Club?.result({ categoria: 'club-tetris-elo', puntos: nuevo, tiempo: elo.j }, prueba);
  }
  function apunta(delta, lugar) {
    elo.ult = [{ d: delta, l: lugar }].concat(elo.ult || []).slice(0, 10);
    if (lugar === 1) { elo.gano++; elo.racha = Math.max(1, (elo.racha > 0 ? elo.racha : 0) + 1); }
    else elo.racha = lugar <= 2 ? Math.max(0, elo.racha) : Math.min(-1, (elo.racha < 0 ? elo.racha : 0) - 1);
    if (lugar <= 2) elo.podios++;
    elo.mejorRacha = Math.max(elo.mejorRacha || 0, elo.racha);
    elo.mejor = Math.max(elo.mejor, elo.elo);
  }
  /* Una batalla que quedó a medias (se cerró o recargó la página después del
     «¡YA!»): último puesto, con su prueba de abandono. */
  function revisaAbandono() {
    const c = elo.enCurso;
    if (!c || !nubeLista || estado === 'jugando' || estado === 'cuenta' || estado === 'pausa') return;
    elo.enCurso = null;
    if (c.j !== elo.j || c.elo !== elo.elo) { guarda(); return; }
    const ab = TV.pruebaAbandono(CUENTA, c.j, c.elo);
    elo.elo = ab.nuevo; elo.j = c.j + 1;
    apunta(ab.delta, 4);
    guarda();
    mandaElo(ab.nuevo, ab.prueba);
    avisoAbandono = `La batalla anterior quedó a medias: cuenta como 4.º puesto (${ab.delta} ELO).`;
    ponElo();
  }
  let avisoAbandono = '';
  /* Entre batallas: cuánto falta para que la siguiente empiece sola. */
  const AUTO_MS = 8000;
  let autoHasta = 0;
  /* En el celular no arranca sola salvo que se pida: guardar el teléfono en
     el bolsillo tras una batalla costaba un 4.º puesto en la siguiente. */
  const autoSi = () => elo.auto === undefined ? !enCelular() : elo.auto !== false;
  /* La próxima batalla en la capa del final: los rivales y lo que se gana o
     pierde en cada puesto, y si arranca sola. Sale del mismo emparejamiento
     que el panel (no cambia al recargar). */
  function pintaSiguiente() {
    const el = $('resSig');
    if (!el) return;
    const emp = TV.emparejamiento(CUENTA, elo.j, elo.elo), lug = ['1.º', '2.º', '3.º', '4.º'];
    el.innerHTML = `<h4>Siguiente batalla</h4>` +
      `<div class="tt-res-riv">${emp.bots.map((b, i) => `<span style="--c:${COLOR_BOT[i]}" title="${b.lema}"><b>${b.nombre}</b> ${b.elo}<small>${b.rol}</small></span>`).join('')}</div>` +
      `<div class="tt-res-prem">${emp.delta.map((d, i) => `<span class="${d > 0 ? 'mas' : d < 0 ? 'menos' : ''}"><small>${lug[i]}</small><b>${d >= 0 ? '+' : '−'}${Math.abs(d)}</b></span>`).join('')}</div>` +
      `<label class="tt-res-auto"><input type="checkbox" id="resAuto"${autoSi() ? ' checked' : ''}> Empezar sola</label>`;
    el.querySelector('#resAuto').addEventListener('change', e => {
      elo.auto = e.target.checked; guarda();
      autoHasta = elo.auto ? performance.now() + AUTO_MS : 0;
    });
  }
  /* La cuenta regresiva entre batallas, en el botón. */
  let autoVisto = -1;
  function autoPaso(t) {
    if (!autoHasta) { if (autoVisto !== -1) { autoVisto = -1; if (estado === 'fin' && esElo()) $('jugar').textContent = 'Siguiente batalla'; } return; }
    if (estado !== 'fin' || !esElo() || document.hidden || configurando) { autoHasta = 0; return; }
    const falta = Math.ceil((autoHasta - t) / 1000);
    if (falta <= 0) { autoHasta = 0; autoVisto = -1; empieza(); return; }
    if (falta !== autoVisto) { autoVisto = falta; $('jugar').textContent = `Siguiente batalla · ${falta}`; }
  }
  function terminaElo(gano) {
    const r = g.resultado(gano), antes = elo.elo;
    elo.elo = r.nuevo; elo.j = g.m.emp.j + 1; elo.enCurso = null;
    apunta(r.delta, r.lugar);
    guarda();
    mandaElo(r.nuevo, g.prueba({ w: Math.round(pared), k: pulsos.texto() }));
    efecto(r.lugar === 1 ? 'record' : 'fin');
    pintaRivales();
    const ra = rango(antes), rn = rango(r.nuevo);
    const lugarTxt = ['', '¡Victoria!', '2.º puesto', '3.º puesto', '4.º puesto'][r.lugar];
    capa(lugarTxt, `${r.lugar === 1 ? 'Los tres bots fuera' : `Quedaste ${r.lugar}.º de 4`} · ${reloj(Math.round(s.tiempo))} · ${s.lineas} líneas · ${g.m.enviadas[0]} enviadas`, 'Siguiente batalla');
    $('capa').classList.add('resultado');
    const ce = $('capaElo'), emp = g.m.emp, dec = x => (x >= 0 ? '+' : '−') + Math.abs(x).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    ce.hidden = false;
    ce.dataset.signo = r.delta > 0 ? 'mas' : r.delta < 0 ? 'menos' : '';
    /* La cuenta, a la vista: contra cada bot, si quedaste arriba o abajo, lo
       que se esperaba por los ELO y cuánto sumó o restó. La suma, redondeada,
       es lo que cambió tu ELO. */
    const fila = (b, i) => {
      const x = r.porBot[i], txt = x.s2 === 2 ? 'cayó antes que tú' : x.s2 === 1 ? 'cayeron juntos' : r.lugar === 1 ? '' : 'te ganó';
      return `<li class="${x.s2 === 2 ? 'gano' : x.s2 === 1 ? 'empate' : 'perdio'}"><i style="--c:${COLOR_BOT[i]}">${x.s2 === 2 ? '✔' : x.s2 === 1 ? '=' : '✘'}</i>` +
        `<b>${b.nombre}</b><span>${b.elo}</span><em>${txt}</em><strong>${dec(x.aporte)}</strong></li>`;
    };
    const espTotal = emp.esp / 1000;
    ce.innerHTML = `<div class="tt-res-elo"><b data-elo>${antes}</b><em>${r.delta >= 0 ? '+' : '−'}${Math.abs(r.delta)}</em></div>` +
      `<small class="tt-res-rango">${rn.icono} ${rn.nombre}${rn.nombre !== ra.nombre ? (r.nuevo > antes ? ' · ¡subiste de rango!' : ' · bajaste de rango') : rn.sig ? ` · faltan ${rn.falta} para ${rn.sig}` : ''}</small>` +
      `<span class="tt-res-barra"><i style="width:${Math.round(rn.prog * 100)}%"></i></span>` +
      `<ul class="tt-res-cuenta">${emp.bots.map(fila).join('')}</ul>` +
      `<p class="tt-res-nota">Se esperaba que les ganaras a ${espTotal.toLocaleString('es', { maximumFractionDigits: 1 })} de 3; les ganaste a ${(r.s2 / 2).toLocaleString('es')}. Cada rival vale hasta ±${(emp.k / 3).toLocaleString('es', { maximumFractionDigits: 1 })} (K ${emp.k}${emp.j < 15 ? ', calibrando' : ''}).</p>` +
      `<div class="tt-res-sig" id="resSig"></div>`;
    pintaSiguiente();
    /* El número cuenta hasta el nuevo ELO. */
    const b = ce.querySelector('[data-elo]'), t0 = performance.now(), dura = 900;
    const sube = t => { const k = Math.min(1, (t - t0) / dura); b.textContent = Math.round(antes + (r.nuevo - antes) * (1 - Math.pow(1 - k, 3))); if (k < 1 && !ce.hidden) requestAnimationFrame(sube); };
    requestAnimationFrame(sube);
    /* Y la siguiente arranca sola si así lo quiere (se corta con cualquier
       otra cosa: pausa, otra pestaña, cambiar de modo, la casilla). */
    autoHasta = autoSi() ? performance.now() + AUTO_MS : 0;
    pintaDatos(); ponElo();
  }
  /* El panel de arriba: tu ELO, tu rango, tus números y la próxima batalla
     (los rivales y lo que ganarías o perderías en cada puesto). Sale del
     emparejamiento, que no cambia al recargar. */
  let eloFirma = '';
  function ponElo() {
    const panel = $('eloPanel');
    if (!esElo()) { panel.hidden = true; return; }
    panel.hidden = false;
    const emp = TV.emparejamiento(CUENTA, elo.j, elo.elo), ra = rango(elo.elo);
    const f = [elo.elo, elo.j, nubeLista, !!elo.enCurso, avisoAbandono, estado === 'menu' || estado === 'fin'].join('|');
    if (f === eloFirma) return; eloFirma = f;
    $('eloYo').textContent = elo.elo;
    $('eloRango').textContent = ra.nombre + (ra.sig ? ` · ${ra.falta} para ${ra.sig}` : '');
    $('eloInsignia').textContent = ra.icono;
    $('eloProg').style.width = Math.round(ra.prog * 100) + '%';
    const racha = elo.racha > 1 ? ` · 🔥 racha de ${elo.racha}` : elo.racha < -1 ? ` · ❄ ${-elo.racha} sin podio` : '';
    $('eloStats').textContent = elo.j ? `${elo.j} ${elo.j === 1 ? 'batalla' : 'batallas'} · ${elo.gano} ${elo.gano === 1 ? 'victoria' : 'victorias'} · máx. ${elo.mejor}${racha}` : 'Todos parten con 1000. Gana batallas para subir de rango.';
    $('eloK').textContent = elo.j < 15 ? `· calibrando (${elo.j < 5 ? 'cuenta doble' : 'cuenta más'})` : '';
    $('eloRivales').innerHTML = emp.bots.map((b, i) => `<div class="tt-elo-rival" style="--c:${COLOR_BOT[i]}"><b>${b.nombre}</b><span>${b.elo}</span><small>${b.rol}</small><em>${b.lema}</em></div>`).join('');
    const lug = ['1.º', '2.º', '3.º', '4.º'];
    $('eloPremios').innerHTML = emp.delta.map((d, i) => `<span class="${d > 0 ? 'mas' : d < 0 ? 'menos' : ''}"><small>${lug[i]}</small><b>${d >= 0 ? '+' : ''}${d}</b><i>${emp.nuevos[i]}</i></span>`).join('');
    $('eloNota').textContent = avisoAbandono || (!nubeLista ? 'Cargando tu ELO de la cuenta…' : !CONECTADO ? 'Sin sesión, tu ELO se queda en este navegador y no entra en la clasificación.' :
      'Recargar no cambia la batalla. Si la dejas a medias, cuenta como 4.º.');
    $('jugar').disabled = (estado === 'menu' || estado === 'fin') && !eloListo();
  }

  /* Si la página no acepta la partida, el récord local tampoco cuenta. */
  let antesDelRecord = null;
  window.addEventListener('club-rechazo', e => {
    const d = e.detail; if (!d) return;
    if (antesDelRecord && d.categoria === antesDelRecord.cat) {
      if (antesDelRecord.r) records[antesDelRecord.tabla] = antesDelRecord.r; else delete records[antesDelRecord.tabla];
      antesDelRecord = null; guarda(); pintaDatos();
    }
    if (estado === 'fin' && d.categoria === cat()) $('capaP').textContent = 'No se guardó: ' + (d.motivo || 'la partida no cuadra.');
  });
  function capa(t, p, b) {
    $('capaT').innerHTML = `${t}<span>.</span>`.replace(/([.!])<span>\.<\/span>$/, '$1');
    $('capaP').textContent = p; $('jugar').textContent = b; $('jugar').disabled = false; $('capa').hidden = false;
    $('capa').classList.remove('resultado'); autoHasta = 0;
  }
  /* En el celular la pausa se queda en la pantalla del juego: la capa la
     llena, con «Seguir» al alcance del pulgar. Al seguir hay cuenta atrás,
     porque el dedo que toca «Seguir» no está sobre los controles. */
  function pausa() {
    if (estado === 'cuenta' && reanudando) { estado = 'pausa'; reanudando = false; cartel.limpia(); mando.suelta(); capa('Pausa', `${nombreModo()} · nivel ${s.nivel}`, 'Seguir'); }
    else if (estado === 'cuenta') { estado = 'pausa'; porLargar = true; cartel.limpia(); toque.sinPista(); mando.suelta(); capa('Pausa', `${nombreModo()} · aún no empieza`, 'Seguir'); }
    else if (estado === 'pausa' && porLargar) { $('capa').hidden = true; inmersivo(true); cuenta(); pozo.focus(); }
    else if (estado === 'jugando') { estado = 'pausa'; toque.suelta(); mando.suelta(); g.vacia(); pend = 0; capa('Pausa', `${nombreModo()} · nivel ${s.nivel}`, 'Seguir'); }
    else if (estado === 'pausa') {
      $('capa').hidden = true; inmersivo(true); pozo.focus();
      if (enCelular()) { reanudando = true; cuenta(); } else { estado = 'jugando'; ultimo = 0; paredAntes = 0; }
    }
  }
  /* Modo celular (CLAUDE.md): desde «Jugar», el juego ocupa la pantalla, de
     pie o apaisado, también en pausa y al terminar; se sale con «Menú y
     clasificación». En PC Club.celular() es falso y no cambia nada. */
  const enCelular = () => document.documentElement.classList.contains('club-inm');
  function inmersivo(v) { window.Club?.inmersivo?.(v, { apaisado: true }); ajustaMovil(); }
  function bloqueaModos(b) { document.querySelectorAll('[data-modo]').forEach(x => { x.disabled = b; }); }
  const nombreModo = () => NOMBRE[modo];

  function acciones(a) {
    if (a === 'pausa') return pausa();
    if (estado !== 'jugando') return;
    /* No se aplica aquí: se deja para el comienzo del próximo paso, que
       es como la rehace el verificador. */
    if (a === 'izq') pend--; else if (a === 'der') pend++;
    g.pide(a);
  }
  const mando = TM.crearMando(acciones);
  let configurando = false;
  /* Los dedos (tactil.js): la botonera y los gestos sobre el pozo piden las
     mismas acciones que el teclado. `pend`: las columnas ya pedidas que el
     próximo paso todavía no aplicó. */
  let pend = 0, manoVista = '';
  const toque = TT.crear({
    pad: $('tactil'), zona: document.querySelector('.tt-centro'),
    ignora: 'button,input,select,.tp-pad,.tt-pie,.tt-hud,.tt-rival,.tt-capa,.tt-guarda,.tt-asas,.tt-ed',
    vale: e => enCelular() || !!e.target.closest('.tt-pozo'),
    pozo: () => pozo, mando, accion: acciones,
    cabe: d => TT.cabeAlLado(TM, s, pend + d),
    activo: () => estado === 'jugando' && !configurando,
    pulso(baja, id, e) { if (!pulsos) return; if (baja) pulsos.baja(id, e.timeStamp, origen(e, true)); else pulsos.sube(id, e.timeStamp); },
    alTocar: iniciaAudio,
    alCambiar(c) {
      if (manoVista && c.mano !== manoVista) acomodo.espeja(['mueve', 'medio', 'gira']);
      manoVista = c.mano; ajustaMovil();
    }
  });
  const abreTactil = () => {
    if (estado === 'jugando' || estado === 'cuenta') pausa();
    configurando = true; autoHasta = 0;
    /* En el teléfono la hoja llena la pantalla también desde el menú: dentro
       de la página el marco es más alto que la ventana y quedaba abajo. */
    inmersivo(true);
    toque.panel(sigue => { configurando = false; if (estado === 'menu' && !sigue) inmersivo(false); }, enCelular() ? abreAcomodo : null);
  };
  $('tactilCfg').addEventListener('click', abreTactil); $('capaTactil').addEventListener('click', abreTactil);
  $('capaAcomoda').addEventListener('click', abreAcomodo);
  $('capaMenu').addEventListener('click', () => { autoHasta = 0; inmersivo(false); });
  /* Tocar la caja de la guardada guarda, como en los Tetris de teléfono. */
  document.querySelector('.tt-guarda').addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || estado !== 'jugando' || configurando) return;
    e.preventDefault(); pulsos.baja('caja-guarda', e.timeStamp, origen(e, true)); TT.vibra('toque'); acciones('guarda');
  });
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, e => { if (pulsos) pulsos.sube('caja-guarda', e.timeStamp); });
  const pintaTeclas = () => { $('teclasTxt').textContent = TM.textoTeclas(); };
  // Mando de consola: mismas acciones que el teclado (ver TM.mandoTetris).
  const ponMando = t => window.Mando && window.Mando.configura(Object.assign(TM.mandoTetris(t), {
    menu: () => estado !== 'jugando' || configurando, inicio: '#jugar', zonas: [{ sel: '#teclasTxt' }]
  }));
  pintaTeclas(); ponMando();
  $('teclas').addEventListener('click', () => {
    if (estado === 'jugando' || estado === 'cuenta') pausa();
    configurando = true; mando.suelta();
    TM.panelTeclas(document, t => { mando.recarga(t); pintaTeclas(); ponMando(t); }, () => { configurando = false; });
  });
  $('acomoda').addEventListener('click', () => mesa.edita());
  document.addEventListener('keydown', e => {
    if (configurando) return;
    if (estado === 'cuenta') {
      if (mando.accionDe(e.code) === 'pausa' || e.code === 'Escape') { e.preventDefault(); pausa(); }
      else if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      return;
    }
    if (estado !== 'jugando' && estado !== 'pausa' && (e.code === 'Space' || e.code === 'Enter')) {
      if (e.target.closest?.('button') && e.code === 'Enter') return;
      e.preventDefault(); return estado === 'pausa' ? pausa() : empieza();
    }
    if (estado === 'pausa' && e.code !== 'KeyP' && e.code !== 'Escape') return;
    const a = mando.accionDe(e.code);
    if (estado === 'jugando' && a && a !== 'pausa' && !e.repeat) pulsos.baja(e.code, e.timeStamp, origen(e));
    mando.baja(e);
  });
  document.addEventListener('keyup', e => { if (pulsos) pulsos.sube(e.code, e.timeStamp); mando.sube(e); });
  window.addEventListener('blur', () => { mando.suelta(); if (estado === 'jugando' || estado === 'cuenta') pausa(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && (estado === 'jugando' || estado === 'cuenta')) pausa(); });

  $('jugar').addEventListener('click', () => estado === 'pausa' ? pausa() : empieza());
  $('hudPausa').addEventListener('click', () => pausa());
  $('sonido').addEventListener('click', () => {
    sonido = !sonido; guarda(); $('sonido').textContent = sonido ? '🔊' : '🔈';
    if (sonido) iniciaAudio(); else if (audio) { audio.rep.detener(); sonando = false; }
  });
  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => {
    if (estado === 'jugando' || estado === 'pausa' || estado === 'cuenta') return;
    modo = b.dataset.modo; guarda(); ponModo();
  }));
  const LEMA = {
    sprint: 'Cuarenta líneas, lo más rápido que puedas.', ultra: 'Dos minutos: todos los puntos que quepan.',
    maraton: 'Completa filas. Que no llegue arriba.',
    elo: 'Tú contra tres bots de tu nivel, todos contra todos. Lo que limpias le cae a tu objetivo; desde el minuto, la basura pega cada vez más fuerte.'
  };
  function ponModo() {
    document.querySelectorAll('[data-modo]').forEach(x => x.classList.toggle('activo', x.dataset.modo === modo));
    const vs = esElo();
    $('rivales').hidden = !vs; $('tt').classList.toggle('vs', vs); $('tt').dataset.modo = modo;
    toque.objetivo(vs, 'Objetivo', '');
    $('batalla').hidden = true; pozo.parentElement.dataset.apuntan = 0;
    window.Club?.category(cat());
    s = null; g = null; estado = 'menu'; ponEstado(); inmersivo(false); rivalesFirma = ''; batallaFirma = ''; feed = [];
    $('capaElo').hidden = true; $('jugar').disabled = false;
    capa(nombreModo(), LEMA[modo], vs ? 'Batallar' : 'Jugar');
    eloFirma = ''; ponElo();
    pintaDatos(); pinta(); pintaRivales();
    mesa.ajusta();
  }

  /* ---------- dibujo ---------- */
  const avisa = (t, k) => { const a = $('aviso'); a.textContent = t; a.dataset.k = k || ''; a.classList.remove('ve'); void a.offsetWidth; a.classList.add('ve'); };
  const FURIA_MS = 60000, relojCorto = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  let datosFirma = '';
  function pintaDatos() {
    const t = !s ? 0 : modo === 'ultra' ? ULTRA_MS - s.tiempo : s.tiempo;
    const bots = esElo();
    const enPie = bots ? (g?.m ? TV.RIVALES - TV.derrotados(g.m) : TV.RIVALES) : 0;
    const fu = bots && g?.m ? g.m.furia() : 100;
    const f = [tabla(), s?.puntos, enPie, s?.lineas, s?.nivel, reloj(t), mejor(records[tabla()]), fu].join('|');
    if (f === datosFirma) return; datosFirma = f;
    $('etqA').textContent = bots ? 'Bots en pie' : 'Puntos';
    document.querySelector('.tt-rec small').textContent = bots ? 'Tu ELO' : 'Récord';
    /* En el celular, antes de la furia va lo que falta para que empiece. */
    $('hudFuria').textContent = fu > 100 || !s ? '×' + (fu / 100).toLocaleString('es', { maximumFractionDigits: 1 }) : 'en ' + relojCorto(FURIA_MS - s.tiempo);
    $('hudFuria').parentElement.classList.toggle('arde', fu > 100);
    $('datoA').textContent = bots ? enPie : s ? s.puntos : 0;
    $('datoL').textContent = s ? (modo === 'sprint' ? `${s.lineas}/${SPRINT}` : s.lineas) : 0;
    $('datoN').textContent = s ? s.nivel : 1;
    $('etqT').textContent = modo === 'ultra' ? 'Queda' : 'Tiempo';
    $('datoT').textContent = reloj(s ? t : modo === 'ultra' ? ULTRA_MS : 0);
    $('record').textContent = mejor(records[tabla()]);
    $('hudEtqA').textContent = bots ? 'Bots' : 'Puntos'; $('hudEtqT').textContent = $('etqT').textContent;
    $('hudA').textContent = bots ? enPie : (s ? s.puntos : 0).toLocaleString('es');
    $('hudL').textContent = $('datoL').textContent;
    $('hudT').textContent = $('datoT').textContent;
  }
  function pinta() {
    const v = s || (acomodando() ? deMuestra() : null);
    if (v) fx.pinta(cx, v, s && esElo() ? { pendiente: s.fin ? 0 : TM.pendiente(s) } : undefined);
    else { cx.fillStyle = '#0b0f1a'; cx.fillRect(0, 0, PW, PH); }
    fx.sacude(pozo);
    if (movil) { pintaCajas(v); return; }
    cxG.clearRect(0, 0, 100, 70);
    if (v?.guardada) FX.pintaPieza(cxG, TM, v.guardada, 50, 35, 18, v.puedeGuardar ? 1 : .35, nitC);
    cxC.clearRect(0, 0, ...medCola());
    if (v) v.cola.slice(0, cola.n).forEach((t, i) => cola.acostada
      ? FX.pintaPieza(cxC, TM, t, 38 + i * 72, 31, i ? 15 : 18, 1, nitC)
      : FX.pintaPieza(cxC, TM, t, 50, 34 + i * 62, i ? 15 : 18, 1, nitC));
  }
  /* En el celular las dos cajas se dibujan a su medida exacta, no achicando
     las de PC (las piezas quedaban de 7 px por cuadro). La primera de las
     siguientes va más grande: es la que se mira. */
  function pintaCajas(v) {
    const { g: cg, c: cc } = movil.cajas;
    cxG.clearRect(0, 0, cg.w, cg.h);
    if (v?.guardada) FX.pintaPieza(cxG, TM, v.guardada, cg.w / 2, cg.h / 2, cg.celda, v.puedeGuardar ? 1 : .35, movil.nit);
    cxC.clearRect(0, 0, cc.w, cc.h);
    if (v) cc.sitios.forEach((q, i) => FX.pintaPieza(cxC, TM, v.cola[i], q.x, q.y, q.celda, 1, movil.nit));
  }
  /* Los sitios de `n` siguientes en una caja: a lo largo del lado más largo. */
  function sitiosCola(w, h, n, tope) {
    const pie = h >= w * .8, largo = pie ? h : w, u = largo / (n + .4), r = [];
    let p = 0;
    for (let i = 0; i < n; i++) {
      const t = i ? u : u * 1.4;
      const celda = Math.floor(Math.min((pie ? w : t) * .92 / 4, (pie ? t : h) * .84 / 2, tope || (i ? 17 : 21)));
      r.push(pie ? { x: w / 2, y: p + t / 2, celda } : { x: p + t / 2, y: h / 2, celda });
      p += t;
    }
    return r;
  }
  /* El modo celular a la medida de esta pantalla: TT.reparte decide y aquí se
     pone (style.css, `html.club-inm[data-forma]`). Se rehace al entrar, al
     girar, al cambiar los controles y cuando el navegador muestra u oculta
     sus barras. */
  function ajustaMovil() {
    const doc = document.documentElement;
    if (!enCelular()) {
      if (!movil) return;
      movil = null; delete doc.dataset.forma; acomodo.quita();
      for (const id of ['pozo', 'guarda', 'cola']) $(id).style.width = $(id).style.height = '';
      nit = nitC = 0; mesa.rehace(); pinta();
      return;
    }
    const cs = getComputedStyle(document.querySelector('.shell')), px = k => parseFloat(cs[k]) || 0;
    const W = innerWidth - px('paddingLeft') - px('paddingRight'), H = innerHeight - px('paddingTop') - px('paddingBottom');
    if (W < 200 || H < 200) return;
    const vs = esElo(), r = TT.reparte(W, H, { elo: vs, botones: toque.conBotones() });
    const d = Math.min(3, window.devicePixelRatio || 1), alto = r.ph + 8, tira = r.tipo === 'tira';
    const wg = tira ? (vs ? 56 : 66) : r.lado, wc = tira ? (vs ? 92 : 176) : r.lado;
    const cg = { w: wg - 8, h: tira ? r.tira - 26 : Math.round(acotaN(r.lado * .62, 34, 50)) };
    cg.celda = Math.floor(Math.min(cg.w * .94 / 4, cg.h * .86 / 2, 19));
    /* Cuántas caben: cinco de pie, tres en la tira. */
    let n = tira ? 3 : r.tipo === 'apaisado' && vs ? 4 : 5;
    const cc = { w: wc - 8, h: tira ? r.tira - 26 : Math.round(Math.min(alto - (vs ? 130 : 34), n * acotaN(wc * .68, 38, 58))) };
    cc.sitios = sitiosCola(cc.w, cc.h, n);
    /* Los pozos rivales: lo que deja la columna bajo la guardada, o la tira. */
    let mini = tira ? Math.floor((r.tira - 32) / 2) : Math.floor(Math.min(r.lado - 8, ((alto - cg.h - 26 - 3 * 6) / 3 - 34) / 2));
    /* Si la persona acomodó la pantalla, mandan sus rectángulos y lo de dentro
       se ajusta a ellos: cuántas siguientes caben, el tamaño de las piezas. */
    const p = acomodo.pon(W, H);
    let df = 0;
    if (p) {
      r.tipo = 'suelto'; r.pw = p.pozo.w - 8; r.ph = r.pw * 2;
      cg.w = Math.max(20, p.guarda.w - 8); cg.h = Math.max(16, p.guarda.h - 26); cg.celda = Math.floor(Math.min(cg.w * .94 / 4, cg.h * .86 / 2, 44));
      cc.w = Math.max(20, p.cola.w - 8); cc.h = Math.max(16, p.cola.h - 26);
      const pie = cc.h >= cc.w * .8;
      n = 5; while (n > 1 && (pie ? cc.h : cc.w) / (n + .4) * (pie ? .42 : .23) < 10) n--;
      cc.sitios = sitiosCola(cc.w, cc.h, n, 40);
      const d = p.datos, dir = BLOQUES.datos.el().dataset.dir;
      df = acotaN(dir === 'fila' ? Math.min(d.h - 28, d.w * .085) : dir === 'col' ? Math.min((d.h - 16) / 3 - 16, d.w * .24) : Math.min((d.h - 10) / 3 * .75, d.w * .13), 11, 34);
      if (p.rivales) {
        const v = p.rivales, enFila = BLOQUES.rivales.el().dataset.dir === 'fila';
        r.lado = enFila ? (v.w - 10) / 3 : v.w;
        mini = Math.max(12, Math.floor(enFila ? Math.min(r.lado - 8, (v.h - 34) / 2) : Math.min(v.w - 8, ((v.h - 10) / 3 - 34) / 2)));
      }
    }
    movil = Object.assign(r, { cajas: { g: cg, c: cc }, nit: d });
    doc.dataset.forma = r.tipo;
    for (const [k, v] of Object.entries({ pw: r.pw, ph: r.ph, lado: r.lado, franja: r.franja, barra: r.barra, tira: r.tira, feed: r.feed, mini, wg, wc, df })) doc.style.setProperty('--' + k, v + 'px');
    doc.classList.toggle('tt-sin-botones', !toque.conBotones());
    nit = Math.min(2.5, Math.max(1, Math.ceil(r.pw * d / PW * 2) / 2)); lienzo(pozo, PW, PH, nit); fx.nitidez(nit);
    for (const [id, c] of [['guarda', cg], ['cola', cc]]) { const cv = $(id); lienzo(cv, c.w, c.h, d); cv.style.width = c.w + 'px'; cv.style.height = c.h + 'px'; }
    pinta();
  }
  const acotaN = (v, a, b) => Math.max(a, Math.min(b, v));
  /* Girar el teléfono a media partida pausa: los controles cambian de sitio. */
  let dePie = !deLado();
  addEventListener('resize', () => {
    const p = !deLado(), giro = p !== dePie; dePie = p;
    if (giro && enCelular() && (estado === 'jugando' || estado === 'cuenta')) pausa();
    ajustaMovil();
  });
  /* `data-estado` en #tt: en el teléfono el menú no muestra un pozo vacío. */
  function ponEstado() { const t = $('tt'); if (t.dataset.estado !== estado) t.dataset.estado = estado; }

  function eventos() {
    let seco = false;
    for (const ev of s.eventos.splice(0)) {
      fx.evento(ev);
      if (ev.e === 'gira') efecto('gira', s.p?.t, s.p?.x);
      else if (ev.e === 'guarda') efecto('guarda');
      else if (ev.e === 'seco') { seco = true; efecto('seco', ev.a - ev.de, ev.celdas[0][0]); }
      else if (ev.e === 'nivel') { efecto('nivel'); avisa(`Nivel ${ev.n}`, 'nivel'); }
      else if (ev.e === 'basura') { efecto('impacto', ev.n); TT.vibra('golpe'); }
      else if (ev.e === 'fija') {
        toque.corta();
        if (ev.n || ev.ts) TT.vibra(ev.n === 4 || ev.ts || ev.pc ? 'tetris' : 'linea');
        if (ev.n || ev.ts) efecto('linea', ev.n, ev.combo, ev.ts, ev.pc, ev.b2b);
        else if (!seco) efecto('fija', Math.min(1, altura() / 20), ev.bloq?.[0]?.[0]);
        const txt = [ev.pc ? '¡Pozo limpio!' : '', ev.ts ? `T-spin${ev.n ? ' ' + ['', 'simple', 'doble', 'triple'][ev.n] : ''}` : '',
          ev.n === 4 ? '¡TETRIS!' : '', ev.b2b && (ev.n === 4 || ev.ts) ? 'B2B' : '', ev.combo > 0 ? `Combo ×${ev.combo}` : ''].filter(Boolean).join(' · ');
        if (txt) avisa(txt, ev.pc ? 'pc' : ev.n === 4 ? 'tetris' : ev.ts ? 'ts' : 'combo');
      }
    }
    s.salida = 0;
  }

  /* ---------- VS Bots: los rivales, a quién apunta cada uno y lo que se mandan ---------- */
  /* Nada de esto decide nada: el mundo (vs.js) ya repartió la basura, sabe
     a quién apunta cada pozo y anotó quién cayó; aquí solo se ve y se oye.
     Lo único que sale de aquí es tu cambio de objetivo, que va como una
     acción más (`g.pide('apunta2')`, `'objetivo'`) y queda en la prueba. */
  let rivalesFirma = '', alertaT = 0, batallaFirma = '', feed = [];
  /* Los nombres, roles y ELO de los rivales salen del emparejamiento (en el
     menú, el de la próxima batalla; jugando, el del mundo). */
  const empVista = () => g?.m?.emp || (esElo() ? TV.emparejamiento(CUENTA, elo.j, elo.elo) : null);
  const nombreBot = i => { const e = empVista(); return e ? e.bots[i - 1].nombre : TV.NOMBRES[i - 1]; };
  /* Cada bot es alguien (vs.js, PERSONAS): su rol, el porqué de su
     objetivo y su ánimo, que es lo que hace que no se sienta un «si pasa
     esto, haz aquello». Solo se lee: nada de aquí decide nada. */
  const rolBot = i => { const e = empVista(); return e ? `${e.bots[i - 1].rol} · ${e.bots[i - 1].elo}` : TV.PERSONAS[i].rol; };
  const PORQUE = { debil: 'huele sangre', amenaza: 'frena al peligroso', lider: 'va por el líder', rencor: 'venganza',
    devuelve: 'devuelve el golpe', monton: 'se suma al ataque', corazonada: 'corazonada' };
  /* La cara del ánimo: lo que más pesa de estrés, enojo y confianza. */
  function cara(a) {
    if (!a) return ['🙂', 'tranquilo'];
    if (a.enojo >= 600) return ['😡', 'furioso'];
    if (a.estres >= 600) return ['😰', 'apurado'];
    if (a.enojo >= 300) return ['😠', 'molesto'];
    if (a.confianza >= 750) return ['😎', 'confiado'];
    if (a.estres >= 300) return ['😬', 'tenso'];
    return ['🙂', 'tranquilo'];
  }
  const nombreDe = i => i === 0 ? 'Tú' : nombreBot(i);
  const colorDe = i => i === 0 ? COLOR_TU : COLOR_BOT[i - 1];
  const chip = i => `<b class="tt-chip" style="--c:${colorDe(i)}">${nombreDe(i)}</b>`;
  const teclaObjetivo = () => (TM.leeTeclas().objetivo || []).map(TM.nombreTecla).join(' / ') || '—';
  function pintaRivales() {
    const cont = $('rivales');
    if (!esElo()) return;
    const m = g?.m;
    const firma = [elo.j, elo.elo, !!m, m ? m.fuera.map(k => k < 0 ? 1 : 0).join('') : '---'].join('|');
    if (firma !== rivalesFirma) {
      rivalesFirma = firma;
      cont.innerHTML = [1, 2, 3].map(i => `<div class="tt-rival${m && m.fuera[i] >= 0 ? ' fuera' : ''}" data-i="${i}" style="--c:${COLOR_BOT[i - 1]}" title="Atacar a ${nombreBot(i)}">` +
        `<em class="tt-sello">🎯 Objetivo</em><span class="tt-lienzo"><span class="tt-diana" aria-hidden="true"><i></i><i></i><i></i><i></i></span>` +
        `<canvas width="180" height="360" aria-label="Pozo de ${nombreBot(i)}"></canvas></span><span class="nom"><i class="cara" aria-hidden="true">🙂</i>${nombreBot(i)}<b class="kos"></b></span>` +
        `<small class="rol">${rolBot(i)}</small><small class="apunta"></small><small class="porque"></small><small class="dat"></small></div>`).join('');
    }
    for (let i = 1; i <= TV.RIVALES; i++) {
      const el = cont.querySelector(`[data-i="${i}"]`);
      if (!el) continue;
      const p = m?.pozos[i], vivo = !!(m && m.fuera[i] < 0);
      TM.pintaResumen(el.querySelector('canvas').getContext('2d'), p ? TM.resumen(p) : acomodando() ? TM.resumen(deMuestra()) : '', { celda: 18, muerto: !!(m && m.fuera[i] >= 0) });
      const txt = p ? `${p.lineas} lín · ${m.enviadas[i]} env` : '';
      const d = el.querySelector('.dat');
      if (d.textContent !== txt) d.textContent = txt;
      const jugando = estado === 'jugando' || estado === 'pausa';
      el.classList.toggle('objetivo', !!(m && jugando && vivo && m.objetivo[0] === i));
      const o = m && vivo ? m.objetivo[i] : -1;
      el.classList.toggle('teapunta', jugando && o === 0);
      const ap = el.querySelector('.apunta'), apTxt = o < 0 || !jugando ? '' : o === 0 ? '→ TÚ' : '→ ' + nombreBot(o);
      if (ap.textContent !== apTxt) { ap.textContent = apTxt; ap.style.setProperty('--c', o > 0 ? COLOR_BOT[o - 1] : '#ff4a5e'); }
      const porque = o >= 0 && jugando ? PORQUE[m.motivo[i]] || '' : '';
      if (ap.title !== porque) ap.title = porque;
      const [emo, animo] = vivo && jugando ? cara(m.animo(i)) : ['🙂', ''];
      const ce = el.querySelector('.cara');
      if (ce.textContent !== emo) { ce.textContent = emo; ce.title = animo; }
      const pq = el.querySelector('.porque');
      if (pq.textContent !== porque) pq.textContent = porque;
      const k = el.querySelector('.kos'), kTxt = m && m.ko[i] ? ` 💀${m.ko[i]}` : '';
      if (k.textContent !== kTxt) k.textContent = kTxt;
    }
    pintaBatalla();
  }
  /* La barra de batalla, encima del pozo: a quién atacas, quién te tiene
     en la mira y lo último que pasó. En el celular no cabe: ahí lo dicen
     el HUD (🎯), las tarjetas de los rivales y el borde rojo del pozo. */
  function pintaBatalla() {
    const m = g?.m, jugando = !!m && (estado === 'jugando' || estado === 'pausa' || estado === 'fin');
    const obj = m && m.fuera[0] < 0 ? m.objetivo[0] : -1;
    const ap = m ? [1, 2, 3].filter(i => m.fuera[i] < 0 && m.objetivo[i] === 0) : [];
    $('pozo').parentElement.dataset.apuntan = jugando && estado !== 'fin' ? ap.length : 0;
    const vivos = m ? m.vivos().length : 0, fu = m ? m.furia() : 100;
    const ver = jugando || !!m && estado === 'cuenta' || acomodando();
    const f = [ver, obj, ap.join(''), feed.map(x => x.id).join(','), m ? m.ko[0] : 0, vivos, fu].join('|');
    if (f === batallaFirma) return; batallaFirma = f;
    if ($('batalla').hidden === ver) { $('batalla').hidden = !ver; mesa.ajusta(); }
    $('batVivos').innerHTML = `<b>${vivos}</b> en pie`;
    $('batFuria').innerHTML = fu > 100 ? `🔥 Furia <b>×${(fu / 100).toLocaleString('es', { maximumFractionDigits: 1 })}</b>` : '<span class="tt-calma">🔥 Furia en 1:00</span>';
    $('batFuria').classList.toggle('arde', fu > 100);
    $('tt').dataset.furia = fu >= 200 ? 3 : fu >= 150 ? 2 : fu > 100 ? 1 : 0;
    toque.objetivo(true, obj > 0 ? nombreBot(obj) : 'Objetivo', obj > 0 ? COLOR_BOT[obj - 1] : '');
    $('hudMira').textContent = ap.length; $('hudMira').parentElement.classList.toggle('peligro', ap.length > 0);
    $('batObj').innerHTML = obj > 0 ? `🎯 Atacas a ${chip(obj)} <small>cambia con ${teclaObjetivo()} o tocando un rival</small>` : '🎯 Sin objetivo';
    $('batAp').innerHTML = ap.length ? `👁 Te apunta${ap.length > 1 ? 'n' : ''} ${ap.map(chip).join(' ')}` : '<span class="tt-calma">👁 Nadie te apunta</span>';
    $('batAp').classList.toggle('peligro', ap.length > 0);
    $('feed').innerHTML = feed.map(x => `<p>${x.html}</p>`).join('');
  }
  let feedN = 0;
  function anotaFeed(html) {
    feed.unshift({ id: ++feedN, html });
    if (feed.length > 3) feed.length = 3;
  }
  /* Ancho: los rivales son una cuarta columna junto al pozo. Angosto: una
     fila debajo (dentro de la fila del pozo empujaban «Siguientes» fuera de
     la pantalla). En el modo celular vuelven a ser una columna fina. */
  const angosto = matchMedia('(max-width:760px)');
  function ubicaRivales() {
    const r = $('rivales'), main = document.querySelector('.tt-juego');
    const dentro = !angosto.matches || document.documentElement.classList.contains('club-inm');
    if (dentro && r.parentNode !== main) main.appendChild(r);
    else if (!dentro && r.parentNode === main) main.after(r);
  }
  angosto.addEventListener?.('change', ubicaRivales);
  new MutationObserver(() => { ubicaRivales(); if (enCelular() === !movil) ajustaMovil(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  ubicaRivales();
  /* Tocar un rival lo vuelve tu objetivo. Es una pulsación más para la
     capa anti-bot (origen «T»: puntero, no teclado). */
  $('rivales').addEventListener('pointerdown', e => {
    const el = e.target.closest('.tt-rival');
    if (!el || estado !== 'jugando' || !g?.m) return;
    e.preventDefault();
    const i = +el.dataset.i;
    if (g.m.fuera[i] >= 0 || g.m.objetivo[0] === i) return;
    pulsos.baja('rival-' + i, e.timeStamp, origen(e, true));
    acciones('apunta' + i);
  });
  $('rivales').addEventListener('pointerup', e => {
    const el = e.target.closest('.tt-rival');
    if (el && pulsos) pulsos.sube('rival-' + el.dataset.i, e.timeStamp);
  });
  const elDe = i => i === 0 ? pozo : $('rivales').querySelector(`[data-i="${i}"] canvas`);
  function golpe(i) {
    const el = $('rivales').querySelector(`[data-i="${i}"]`);
    if (!el) return;
    el.classList.remove('golpe'); void el.offsetWidth; el.classList.add('golpe');
  }
  function alerta(html, c, ms) {
    const el = $('alerta');
    el.innerHTML = `<span style="--c:${c}">${html}</span>`;
    el.classList.remove('ve'); void el.offsetWidth; el.classList.add('ve');
    clearTimeout(alertaT); alertaT = setTimeout(() => el.classList.remove('ve'), ms || 1700);
  }
  let alertaHasta = 0, furiaVista = 100, selloT = 0;
  /* El sello grande en medio del pozo: K.O., la furia, el puesto final. */
  function sello(txt, c, sub) {
    const el = $('sello');
    el.innerHTML = `<b style="--c:${c}">${txt}</b>${sub ? `<small>${sub}</small>` : ''}`;
    el.className = 'tt-sello-grande'; void el.offsetWidth; el.className = 'tt-sello-grande ve';
    clearTimeout(selloT); selloT = setTimeout(() => { el.className = 'tt-sello-grande'; }, 1500);
  }
  function vsEventos() {
    const m = g.m;
    for (const c of m.cambios.splice(0)) {
      if (c.de === 0) { efecto('fijado'); continue; }
      /* Un bot te pone en la mira: aviso suave (si no hay uno de ataque en pantalla). */
      const porque = PORQUE[c.motivo] ? ` <small>(${PORQUE[c.motivo]})</small>` : '';
      if (c.a === 0) {
        efecto('teApuntan');
        anotaFeed(`${chip(c.de)} te apunta 👁${porque}`);
        if (performance.now() > alertaHasta) alerta(`👁 ${nombreBot(c.de)} te apunta${PORQUE[c.motivo] ? ': ' + PORQUE[c.motivo] : ''}`, COLOR_BOT[c.de - 1], 1500);
      } else anotaFeed(`${chip(c.de)} apunta a ${chip(c.a)}${porque}`);
    }
    for (const a of m.ataques.splice(0)) {
      anotaFeed(`${chip(a.de)} ➜ ${chip(a.a)} <b class="tt-n">${a.n}</b>`);
      const llega = () => {
        if (a.a === 0) { fx.amenaza(a.n); efecto('alarma', a.n); }
        else golpe(a.a);
      };
      if (a.a === 0) { alertaHasta = performance.now() + 1700; alerta(`⚠ ${nombreBot(a.de)} te manda ${a.n}`, COLOR_BOT[a.de - 1]); }
      if (a.de === 0) efecto('envia', a.n);
      FX.misil(elDe(a.de), elDe(a.a), { color: colorDe(a.de), n: a.n, clase: 'tt-misil', dura: 480, alLlegar: llega });
    }
    const kos = m.kos.splice(0), conKo = new Set(kos.map(k => k.a));
    for (const k of kos) {
      anotaFeed(`💀 ${chip(k.de)} deja fuera a ${chip(k.a)}`);
      if (k.de === 0) { sello('K.O.', COLOR_TU, `a ${nombreBot(k.a)}`); efecto('ko', true); TT.vibra('ko'); }
      else if (k.a !== 0) { avisa(`¡${nombreBot(k.a)} fuera! KO de ${nombreBot(k.de)}`, 'ko'); efecto('ko', false); }
    }
    for (const i of m.caidas.splice(0)) if (i > 0 && !conKo.has(i)) { anotaFeed(`💀 ${chip(i)} se ahogó solo`); avisa(`¡${nombreBot(i)} fuera!`, 'ko'); efecto('ko', false); }
    /* La furia sube: cartel, sirena y la escena se calienta. */
    const fu = m.furia();
    if (fu > furiaVista) { furiaVista = fu; sello(`FURIA ×${(fu / 100).toLocaleString('es', { maximumFractionDigits: 1 })}`, '#ff7a3d', fu === 120 ? 'la basura pega más fuerte' : ''); efecto('furia'); }
  }

  function bucle(t) {
    requestAnimationFrame(bucle);
    const dt = ultimo ? Math.min(100, t - ultimo) : 0; ultimo = t;
    if (estado === 'cuenta') cuentaPaso(t);
    ponEstado(); toque.paso(t);
    if (estado === 'fin') autoPaso(t);
    if (estado === 'jugando') {
      const ahora = Date.now();
      if (paredAntes) pared += Math.min(1000, Math.max(0, ahora - paredAntes));
      paredAntes = ahora;
      /* Pasos fijos de TM.PASO ms, los que quepan en este cuadro: lo que
         rehace el verificador es exactamente esta sucesión. */
      resto += dt;
      while (resto >= TM.PASO && estado === 'jugando') {
        resto -= TM.PASO;
        mando.paso(TM.PASO);
        const fin = g.paso(mando.blando); pend = 0;
        eventos();
        if (g.m) vsEventos();
        if (fin) { if (modo === 'ultra' && fin.gano) s.tiempo = ULTRA_MS; termina(fin.gano); }
      }
    }
    if (estado !== 'pausa') fx.paso(dt);
    latido(dt);
    musica();
    pinta(); pintaDatos();
    if (esElo() && estado !== 'menu') pintaRivales();
    peligro();
  }

  /* El borde del pozo late en rojo con la pila cerca del techo (y más con
     basura en camino): `data-peligro` 0–3. */
  function peligro() {
    const a = estado === 'jugando' && s ? altura() : 0, pend = s && esElo() ? TM.pendiente(s) : 0;
    const n = a >= 17 ? 3 : a >= 14 || a >= 11 && pend >= 4 ? 2 : a >= 11 ? 1 : 0;
    const caja = pozo.parentElement;
    if (caja.dataset.peligro !== String(n)) caja.dataset.peligro = n;
  }

  /* ---------- pantalla completa ----------
     ⛶ (en el pie y en la barra del pozo) o la tecla F: pide pantalla
     completa para el documento, que dentro de Juegos es el iframe (se crea
     con `allow="fullscreen"`). Mientras dura, `html.tt-pleno` deja solo el
     juego, a toda la altura. Donde el navegador no la tiene (iPhone) el
     botón no aparece: ahí está el modo celular. Esc la cierra el navegador
     sin pasarnos la tecla, así que salir de ella jugando pone la pausa. */
  const docPc = document.documentElement;
  const hayPc = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(docPc.requestFullscreen || docPc.webkitRequestFullscreen);
  const enPc = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function alternaPc() {
    try {
      const f = enPc() ? (document.exitFullscreen || document.webkitExitFullscreen) : (docPc.requestFullscreen || docPc.webkitRequestFullscreen);
      const r = f && f.call(enPc() ? document : docPc, { navigationUI: 'hide' });
      if (r && r.catch) r.catch(() => {});
    } catch (_) { /* el navegador no dejó: se sigue en ventana */ }
  }
  function pintaPc() {
    const si = enPc();
    docPc.classList.toggle('tt-pleno', si); mesa.ajusta();
    for (const b of document.querySelectorAll('.tt-pleno-btn')) {
      b.hidden = !hayPc;
      b.setAttribute('aria-pressed', String(si));
      b.title = (si ? 'Salir de pantalla completa' : 'Pantalla completa') + ' (F)';
      b.textContent = si ? '🗗 Salir de pantalla completa' : '⛶ Pantalla completa';
    }
  }
  for (const b of document.querySelectorAll('.tt-pleno-btn')) b.addEventListener('click', () => { b.blur(); alternaPc(); pozo.focus(); });
  const alCambiarPc = () => { const antes = docPc.classList.contains('tt-pleno'); pintaPc(); if (antes && !enPc() && estado === 'jugando') pausa(); };
  document.addEventListener('fullscreenchange', alCambiarPc);
  document.addEventListener('webkitfullscreenchange', alCambiarPc);
  document.addEventListener('keydown', e => {
    if (e.code !== 'KeyF' || e.repeat || configurando || e.ctrlKey || e.metaKey || e.altKey || !hayPc) return;
    if (e.target.closest?.('input,textarea,select')) return;
    if (mando.accionDe('KeyF')) return;   // si alguien puso F en una acción, manda la acción
    alternaPc();
  });
  pintaPc();

  $('sonido').textContent = sonido ? '🔊' : '🔈';
  ponModo();
  /* Una batalla que quedó a medias se cobra al saber el ELO de la nube; para
     eso el juego abre en la Batalla ELO. */
  if (elo.enCurso && !esElo()) { modo = 'elo'; guarda(); ponModo(); }
  revisaAbandono(); ponElo();
  requestAnimationFrame(bucle);
})();
