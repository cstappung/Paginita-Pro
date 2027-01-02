/* La pantalla de PRO TAMAGO GAME: el bucle del juego, el dibujo de cada
   cuadro, los controles (dedo, ratón, teclado y mando), los carteles y lo
   que se guarda y se manda a la clasificación.

   Qué hace, en corto: junta el tiempo real que va pasando y avanza el motor
   en pasos exactos de 1/60 s; después dibuja el estado en el lienzo. Cada
   huevo soltado queda anotado con su paso y su x: esa lista es la «prueba»
   de la partida, y también sirve para retomarla más tarde (se rehace).
   Por qué así: el motor no sabe nada de la pantalla, así que la partida es
   la misma en un teléfono lento y en un PC rápido. */
(() => {
  'use strict';
  const M = window.TamagoMotor, A = window.TamagoArte, Club = window.Club;
  const $ = id => document.getElementById(id);
  const CAT = 'club-tamago-puntos';
  const CUENTA = new URLSearchParams(location.search).get('cuenta') || 'local';
  const PASO_MS = 1000 / M.HZ;                       // cuánto dura un paso del motor
  const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* sin sitio */ } };
  const clave = Club ? Club.storageKey('tamago') : 'tamago';
  const tactil = matchMedia('(pointer:coarse)').matches;  // ¿se juega con el dedo?
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches; // sin temblores si el sistema lo pide

  const local = leer(clave) || {};
  let prog = Object.assign({ mejor: 0, mayor: 0, partidas: 0, tutorial: false }, local.prog);

  /* ---------- Estado de la pantalla ---------- */
  let E = null, jugadas = [], pausado = false, terminada = false, tocado = false, fiable = true;
  let accA = 0, accW = 0, ultA = 0, ultW = 0;        // tiempo jugado en los dos relojes
  let resto = 0, antes = 0;                          // tiempo real que falta convertir en pasos
  let apunta = M.ANCHO / 2, teclas = 0, apretando = null, quiereSoltar = 0;
  const fx = [], textos = [];                        // trocitos de cáscara, anillos y números que flotan
  let mayorPartida = 0;                             // el huevo mayor ya celebrado en esta partida
  let finListo = 0, apretadoY = 0;                  // desde cuándo vale «otra partida» · dónde se apoyó el dedo
  let cargando = false, movidas = false, cancelando = false, confirmaHasta = 0;  // retomando / ya jugó aquí / dedo en «cancelar» / reinicio por confirmar
  let nubeLista = !(Club && Club.pedirPartida);      // hasta saber qué hay en la cuenta, no se sube nada encima
  let temblor = 0, destello = 0, puntosVistos = 0, fantasmas = [], aplasta = new Map(), felices = new Map(), ultimoBip = 0, huboApuro = false, bordeTocado = false;

  /* ---------- Sonido ---------- */
  let audio = null;
  const pref = leer('tamago.audio') || { fx: true, musica: true };
  function despierta() {                              // el navegador solo deja sonar después de un toque
    if (!audio) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      audio = window.TamagoSonido.crea(new C());
    }
    if (audio.ctx.state !== 'running') audio.ctx.resume();      // también «interrupted» (una llamada en iPhone)
    musicaSegun();
  }
  const capaSegun = () => { if (audio && E) audio.musica.capa(E.max >= 8 ? 2 : E.max >= 6 ? 1 : 0); };
  function musicaSegun() {
    if (!audio) return;
    capaSegun();
    if (pref.musica && !pausado && !terminada && !document.hidden) audio.musica.empieza(); else audio.musica.para();
  }
  const suena = (nombre, ...a) => { if (audio && pref.fx) audio.efectos[nombre](...a); };
  const vibra = ms => { if (navigator.vibrate && !reducido && pref.fx) navigator.vibrate(ms); };
  function pintaBotonesSonido() {
    $('sound-button').setAttribute('aria-pressed', String(pref.fx));
    $('btnMusica').setAttribute('aria-pressed', String(pref.musica));
  }

  /* ---------- El lienzo y su escala ---------- */
  const lienzo = $('lienzo'), g = lienzo.getContext('2d'), escenario = $('escenario');
  const V = { x: -14, y: 0, w: M.ANCHO + 28, h: M.ALTO + 20 };  // el trozo del mundo que se ve
  let px = 1, fondoC = null, nitidez = 2, lentos = 0, base = 0.034;   // píxeles por punto como mucho, y cuadros lentos seguidos
  const noche = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };
  function mide() {
    const caja = escenario.getBoundingClientRect();
    if (!caja.width) return;
    const dpr = Math.min(nitidez, window.devicePixelRatio || 1);   // más de 2 no se nota y cuesta el doble
    const W = M.ANCHO + 28, H = M.ALTO + 20;
    const k = Math.min(caja.width / W, (caja.height || 1e9) / H);
    // Si sobra alto, se ve más cielo (70 %) y más tierra (30 %) en vez de dejar huecos.
    const extra = Math.max(0, Math.min(170, (caja.height || 0) / k - H));
    V.h = H + extra; V.y = -extra * 0.7;
    lienzo.style.width = V.w * k + 'px'; lienzo.style.height = V.h * k + 'px';
    lienzo.width = Math.round(V.w * k * dpr); lienzo.height = Math.round(V.h * k * dpr);
    px = lienzo.width / V.w;                                    // píxeles de verdad por unidad del juego
    // Pausa y final cubren exactamente el nido, sin franjas a los lados.
    const anchoCapa = Math.max(lienzo.offsetWidth, Math.min(escenario.clientWidth, 340));   // nunca más angosta que su tarjeta
    for (const capa of [$('pausa'), $('fin')]) {
      // En el teléfono la capa es fija (cubre toda la pantalla): ahí no se le toca la posición.
      const fija = getComputedStyle(capa).position === 'fixed';
      Object.assign(capa.style, fija ? { left: '', right: '', width: '' } : { left: (escenario.clientWidth - anchoCapa) / 2 + 'px', right: 'auto', width: anchoCapa + 'px' });
    }
    A.olvida();
    fondoC = document.createElement('canvas');
    fondoC.width = lienzo.width; fondoC.height = lienzo.height;
    const f = fondoC.getContext('2d');
    f.scale(px, px); f.translate(-V.x, -V.y);
    A.fondo(f, V, noche());
    pintaCadena();
    pintaSiguiente();
  }

  /* La tira de abajo: la cadena completa. Los que aún no logras son una silueta con «?». */
  function pintaCadena() {
    const c = $('cadena'), caja = c.parentElement, dpr = Math.min(2, devicePixelRatio || 1);
    const est = getComputedStyle(caja), w = caja.clientWidth - parseFloat(est.paddingLeft) - parseFloat(est.paddingRight) - 4, h = caja.clientHeight;
    if (w < 20 || h < 10) return;
    c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
    const q = c.getContext('2d'); q.scale(dpr, dpr);
    const n = M.TIERS.length, mayor = Math.max(prog.mayor, E ? E.max : 0), visto = Math.max(mayor, 4);
    // Cada huevo ocupa un ancho según su tamaño, y el último cabe entero.
    const pesos = M.TIERS.map((_, t) => 0.55 + 0.45 * t / (n - 1)), total = pesos.reduce((a, b) => a + b, 0);
    const filas = h > 70 ? 2 : 1, corte = filas === 2 ? 6 : n;       // dos filas: 6 arriba y 5 abajo
    let x = 0;
    for (let t = 0; t < n; t++) {
      if (t === corte) x = 0;
      const ancho = filas === 2 ? w / 6 : w * pesos[t] / total, r = Math.min(h / filas * 0.43, ancho * 0.56);
      q.save(); q.translate(x + ancho / 2 + (t >= corte ? w / 12 : 0), h / filas * (t >= corte ? 1.5 : 0.5));
      if (t === E?.max && t > 3) { q.fillStyle = 'rgba(255,190,40,.55)'; q.beginPath(); q.arc(0, 0, r * 1.15, 0, 7); q.fill(); } // tu récord de esta partida
      q.scale(r / M.TIERS[t].r, r / M.TIERS[t].r);
      if (t <= visto) { A.cuerpo(q, t, M.TIERS[t].r); A.cara(q, t, M.TIERS[t].r, 'normal', 0, 0); }
      else {
        const R = M.TIERS[t].r;
        A.contorno(q, R); q.fillStyle = '#e6d2ad'; q.fill(); q.lineWidth = R * 0.07; q.strokeStyle = '#a5835a'; q.stroke();
        q.fillStyle = '#7b5a36'; q.font = R * 1.1 + 'px "Tamago Pio", system-ui'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('?', 0, R * 0.12);
      }
      q.restore();
      x += ancho;
    }
  }
  function pintaSiguiente() {
    const c = $('siguiente'), q = c.getContext('2d');
    q.clearRect(0, 0, c.width, c.height);
    if (!E) return;
    const t = E.siguiente, r = 22 + t * 4;
    q.save(); q.translate(40, 40); q.scale(r / M.TIERS[t].r, r / M.TIERS[t].r);
    A.cuerpo(q, t, M.TIERS[t].r); A.cara(q, t, M.TIERS[t].r, 'normal', 0, 0);
    q.restore();
  }

  function pintaMarcador() {
    const p = E ? E.puntos : 0;
    $('nPuntos').textContent = p.toLocaleString('es-CL');
    $('nMejor').textContent = Math.max(prog.mejor, p).toLocaleString('es-CL');
    const c = E ? E.cargas : 0;
    $('nCargas').textContent = String(c);
    $('btnSacudir').setAttribute('aria-disabled', String(!c || terminada || pausado));   // se ve apagado, pero aún responde
  }

  /* ---------- Efectos visuales ---------- */
  function estalla(x, y, t, grande) {                          // cáscaras que saltan al fusionarse
    const P = A.PIEL[Math.max(0, t - 1)], r = M.TIERS[Math.min(t, M.TIERS.length - 1)].r;
    const muchas = fx.length > 60;                      // en una cadena larga, menos trozos: se ve el juego
    // Dos medias cáscaras (la del huevo que se rompió) saltan, una a cada lado.
    if (!muchas && (grande || t >= 6)) for (const l of [-1, 1]) fx.push({ tipo: 'media', x: x + l * r * 0.7, y, vx: l * (130 + r), vy: -190, a: l * 0.5, va: l * 7, r: r * 0.33, l, color: P.c[1], claro: P.c[0], borde: P.c[2], vida: 0.38 });
    for (let i = 0; i < (muchas ? 2 : 3 + t / 3); i++) {
      const a = Math.random() * 6.283, v = 70 + Math.random() * 170;
      fx.push({ tipo: 'cascara', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, a, va: (Math.random() - 0.5) * 12, r: 3 + Math.random() * (2 + t * 0.4), color: P.c[i % 2], borde: P.c[2], vida: 0.45 });
    }
    if (!muchas) for (let i = 0; i < 2 + t / 4; i++) {  // plumitas, que nacen en el borde para no tapar la cara
      const a = Math.random() * 6.283, v = 40 + Math.random() * 90;
      fx.push({ tipo: 'pluma', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, a, va: (Math.random() - 0.5) * 6, r: 4 + Math.random() * 4, vida: 0.8 });
    }
    fx.push({ tipo: 'anillo', x, y, r: r * 0.5, vr: r * 3.5, vida: 0.22 });
    // Un fogonazo redondo del color del huevo que nace: la recompensa se ve de reojo.
    const nace = A.PIEL[Math.min(t, M.TIERS.length - 1)];
    fx.push({ tipo: 'fogonazo', x, y, r: r * 1.15, color: nace.c[1], vida: 0.22 });
    // Chispas que salen disparadas en círculo.
    if (!muchas) for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283 + Math.random() * 0.4, v = 150 + r * 2;
      fx.push({ tipo: 'chispa', x: x + Math.cos(a) * r * 0.7, y: y + Math.sin(a) * r * 0.7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, va: 0, r: 3 + t * 0.35, color: nace.c[0], vida: 0.35 });
    }
    if (fx.length > 140) fx.splice(0, fx.length - 140);          // tope, para teléfonos modestos
  }
  function escribe(x, y, texto, tam, color, clase) {
    // Un cartel de la misma clase reemplaza al anterior; y nunca más de 6 a la vez.
    if (clase) for (let i = textos.length - 1; i >= 0; i--) if (textos[i].clase === clase) textos.splice(i, 1);
    // Los puntos que salen casi en el mismo sitio se suman en un solo número.
    if (!clase) for (const t of textos) if (!t.clase && t.vida > 0.6 && Math.abs(t.x - x) < 55 && Math.abs(t.y - y) < 45) {
      t.texto = '+' + (parseInt(t.texto.slice(1), 10) + parseInt(texto.slice(1), 10)); t.vida = 1; t.tam = Math.max(t.tam, tam); return;
    }
    if (textos.length >= 6) textos.shift();
    textos.push({ x, y, texto, tam, color, clase, vida: 1 });
  }

  // Una explicación corta que sale UNA sola vez en este aparato, justo cuando sirve.
  function pista(id, texto) {
    prog.pistas = prog.pistas || {};
    if (prog.pistas[id] || !E || terminada || textos.some(t => t.lento)) return;
    prog.pistas[id] = 1;
    textos.push({ x: M.ANCHO / 2, y: Math.min(V.y + V.h - 17, M.ALTO + 24), texto, tam: 20, color: '#fff', clase: 'pista', vida: 1, lento: true });   // clase propia: un cartel «¡Nuevo!» no la borra
    guardaPronto();
  }

  /* Lo que el motor cuenta que pasó → sonido, vibración y animación. */
  function ocurrio(ev) {
    for (const e of ev) {
      if (e.tipo === 'golpe') { suena('golpe', e.t, e.fuerza); aplasta.set(e.id, Math.min(0.16, e.fuerza / 4000)); }
      else if (e.tipo === 'junta') {
        const t = Math.min(e.t, M.TIERS.length - 1);
        suena('junta', t, e.combo); vibra(e.t >= 6 ? [18, 30, 30] : 12);
        // Los dos viejos se ven un instante, corriendo a juntarse.
        for (const [x, y, c, s] of e.de) fantasmas.push({ t: e.t - 1, x, y, c, s, ax: e.x, ay: e.y, vida: 1 });
        estalla(e.x, e.y, e.t, e.combo === 1);            // en una cadena, las medias cáscaras solo una vez
        escribe(e.x, e.y - M.TIERS[t].r, '+' + e.puntos, 18 + Math.min(12, e.t * 1.4), '#fff');
        // El combo tiene su sitio fijo, arriba: no tapa los huevos.
        if (e.combo > 1) {
          const urge = E.peligro > 45;                         // arriba está la cuenta regresiva
          escribe(M.ANCHO / 2, M.LINEA + (urge ? 190 : 78), 'COMBO ×' + e.combo, 24 + Math.min(16, e.combo * 3), '#ffe14d', 'combo'); suena('combo', e.combo);
          const grito = e.combo >= 5 ? '¡HUEVÓSTICO!' : e.combo >= 4 ? '¡Increíble!' : e.combo >= 3 ? '¡Genial!' : '';  // premio hablado
          for (let i = textos.length - 1; i >= 0; i--) if (textos[i].clase === 'grito') textos.splice(i, 1);  // fuera el grito de la cadena anterior
          if (grito && !urge) escribe(M.ANCHO / 2, M.LINEA + 112, grito, 22 + e.combo, '#fff', 'grito');
          temblor = Math.max(temblor, Math.min(12, e.combo * 2.2));             // la cadena sacude la pantalla
        }
        if (e.t >= M.TIERS.length) { escribe(M.ANCHO / 2, 250, '¡DOS DE ORO!', 40, '#ffe14d', 'nuevo'); destello = 1; temblor = 22; suena('oro'); }
        else if (e.t > prog.mayor && e.t >= 5) {           // primera vez en la vida que sale este huevo
          prog.mayor = e.t; escribe(M.ANCHO / 2, M.LINEA + 30, '¡Nuevo: ' + M.TIERS[e.t].nombre + '!', 30, '#ffe14d', 'nuevo');
          destello = 0.5; suena('nuevo'); pintaCadena();
        } else if (e.t >= 5 && e.t > mayorPartida) {         // ya lo conocías, pero hoy es la primera vez: también se celebra
          escribe(M.ANCHO / 2, M.LINEA + 30, '¡' + M.TIERS[e.t].nombre + '!', 30, '#ffe14d', 'nuevo'); suena('nuevo'); pintaCadena();
        } else if (e.t >= 4 && e.t === E.max) pintaCadena();
        if (e.t < M.TIERS.length && e.t > mayorPartida) mayorPartida = e.t;
        capaSegun();                                          // la música crece contigo
        temblor = Math.max(temblor, e.t >= 5 ? e.t * 1.4 : 0);
      } else if (e.tipo === 'carga') { suena('carga'); pista('carga', 'Cada huevo grande nuevo da una sacudida'); escribe(M.ANCHO / 2, M.LINEA + 152, '+1 sacudida', 24, '#9dffb0', 'carga'); }
      else if (e.tipo === 'fin') termina();
    }
  }

  /* ---------- El dibujo de cada cuadro ---------- */
  function dibuja(ahora, dt) {
    if (!fondoC) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(fondoC, 0, 0);
    if (!E) {                                                // todavía se está rehaciendo la partida guardada
      g.setTransform(px, 0, 0, px, -V.x * px, -V.y * px);
      g.font = '28px "Tamago Pio", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#4a2410'; g.fillStyle = '#fff';
      const t = 'Recuperando tu nido' + '.'.repeat(1 + Math.floor(ahora / 300) % 3);
      g.strokeText(t, M.ANCHO / 2, M.ALTO / 2); g.fillText(t, M.ANCHO / 2, M.ALTO / 2);
      return;
    }
    let sx = 0, sy = 0;
    if (temblor > 0.2 && !reducido) { sx = (Math.random() - 0.5) * temblor; sy = (Math.random() - 0.5) * temblor; }
    temblor *= Math.pow(0.002, dt);                               // se apaga en un tercio de segundo
    g.setTransform(px, 0, 0, px, (-V.x + sx) * px, (-V.y + sy) * px);

    // La línea de peligro: discreta; roja y latiendo cuando hay apuro.
    const apuro = E.peligro / M.LIMITE;
    g.setLineDash([10, 9]); g.lineWidth = apuro > 0 ? 3.5 : 2;
    g.strokeStyle = apuro > 0 ? 'rgba(255,45,70,' + (0.6 + 0.4 * Math.sin(ahora / 90)) + ')' : 'rgba(150,60,40,.45)';
    g.beginPath(); g.moveTo(0, M.LINEA); g.lineTo(M.ANCHO, M.LINEA); g.stroke(); g.setLineDash([]);
    if (apuro > 0.12) {
      const velo = g.createLinearGradient(0, V.y, 0, M.LINEA + 40);
      velo.addColorStop(0, 'rgba(255,40,70,' + apuro * 0.5 + ')'); velo.addColorStop(1, 'rgba(255,40,70,0)');
      g.fillStyle = velo; g.fillRect(V.x, V.y, V.w, M.LINEA + 40 - V.y);
    }

    // El huevo que está por soltarse, con su guía de puntos.
    const listo = E.paso >= E.listoEn && !terminada;
    if (!terminada) {
      const [a, b] = M.rango(E.actual);
      // La primera vez, el tutorial mueve el huevo solo, siguiendo al dedo dibujado.
      const demo = !E.k && !prog.tutorial && apretando === null;
      const x = Math.max(a, Math.min(b, demo ? M.ANCHO / 2 + Math.sin(ahora / 550) * 110 : apunta)), r = M.TIERS[E.actual].r;
      g.setLineDash([3, 9]); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,' + (apretando !== null ? 0.95 : 0.6) + ')';
      const abajoY = caida(x, E.actual);                     // dónde va a aterrizar, más o menos
      if (E.k) { g.beginPath(); g.moveTo(x, M.SOLTAR_Y + r * (1 - M.BAJA)); g.lineTo(x, abajoY); g.stroke(); }
      g.setLineDash([]);
      // Sombra del huevo en el punto de caída.
      if (!cancelando && E.k) { g.save(); g.translate(x, abajoY - M.BAJA * r); A.contorno(g, r); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.setLineDash([6, 7]); g.lineWidth = 2; g.strokeStyle = 'rgba(90,45,15,.55)'; g.stroke(); g.setLineDash([]); g.restore(); }
      if (cancelando) { g.font = '22px "Tamago Pio", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#4a2410'; g.fillStyle = '#fff'; g.strokeText('Suelta aquí para cancelar', M.ANCHO / 2, M.LINEA + 24); g.fillText('Suelta aquí para cancelar', M.ANCHO / 2, M.LINEA + 24); }
      if (listo && !cancelando) A.huevo(g, E.actual, x, M.SOLTAR_Y + Math.sin(ahora / 260) * 2, 1, 0, 1, px, quiereSoltar > 0 ? 'susto' : 'normal', 0, 0.8);
    }

    // Los dos que se fusionaron, corriendo hacia el centro.
    for (let i = fantasmas.length - 1; i >= 0; i--) {
      const p = fantasmas[i];
      p.vida -= dt * 9;
      if (p.vida <= 0) { fantasmas.splice(i, 1); continue; }
      const k = 1 - p.vida;
      g.globalAlpha = p.vida;
      A.huevo(g, p.t, p.x + (p.ax - p.x) * k, p.y + (p.ay - p.y) * k, p.c, p.s, 1 - k * 0.3, px, 'feliz', 0, 0);
    }
    g.globalAlpha = 1;
    // Solo los dos huevos más altos llevan el aviso ámbar: con todos, nadie mira ninguno.
    const avisan = new Set(E.cuerpos.filter(o => o.edad > 90 && o.y - o.r * (1 + M.BAJA) < M.LINEA + 35)
      .sort((a, b) => (a.y - a.r) - (b.y - b.r)).slice(0, 2).map(o => o.id));
    // Los huevos del nido.
    for (const o of E.cuerpos) {
      const rapido = o.vy > 260 && o.edad < 60;
      // «Cerca»: un huevo asentado a menos de 55 de la línea. Avisa antes de que sea tarde.
      const cerca = !terminada && avisan.has(o.id);
      const humor = terminada ? 'dormido' : o.sobre > 20 || cerca ? 'preocupado' : rapido ? 'susto'
        : (felices.get(o.id) || 0) > ahora ? 'feliz' : (ahora / 1000 + o.id * 1.37) % 4.3 < 0.13 ? 'parpadeo' : 'normal';
      if (o.crece < 10 && !felices.has(o.id)) felices.set(o.id, ahora + 900);   // recién nacido, contento
      // Los ojos miran hacia el huevo que se va a soltar.
      const dx = apunta - o.x, dy = M.SOLTAR_Y - o.y, d = Math.hypot(dx, dy) || 1;
      const mx = (dx * o.c + dy * o.s) / d, my = (-dx * o.s + dy * o.c) / d;    // en los ejes del huevo girado
      // Al nacer rebota como gelatina.
      const k = o.crece < 10 ? M.escala(o) + Math.sin(o.crece / 10 * Math.PI) * 0.22 : 1;
      // El huevo de oro irradia un halo.
      if (o.t === 10) { const [hx, hy] = medio(o), h = g.createRadialGradient(hx, hy, o.r * 0.5, hx, hy, o.r * 1.35); h.addColorStop(0, 'rgba(255,230,120,.75)'); h.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = h; g.beginPath(); g.arc(hx, hy, o.r * 1.35, 0, 7); g.fill(); }
      // Al chocar se aplasta un poco y vuelve (gelatina).
      let ap = aplasta.get(o.id) || 0;
      if (ap) { ap *= Math.pow(0.0004, dt); aplasta.set(o.id, ap < 0.01 ? 0 : ap); }
      g.save();
      if (ap && !reducido) { const pie = o.y + o.r * (1 - M.BAJA); g.translate(o.x, pie); g.scale(1 + ap, 1 - ap); g.translate(-o.x, -pie); }
      A.huevo(g, o.t, o.x, o.y, o.c, o.s, k, px, humor, mx, my);
      g.restore();
      if (cerca && o.sobre <= 20) { g.save(); g.translate(...medio(o)); g.rotate(Math.atan2(o.s, o.c)); g.beginPath(); g.ellipse(0, 0, o.r * 0.86, o.r * 1.06, 0, 0, 7); g.lineWidth = 2.5; g.globalAlpha = 0.55 + 0.35 * Math.sin(ahora / 220); g.strokeStyle = '#ffb21e'; g.stroke(); g.restore(); if (E.peligro <= 45) pista('sacudir', tactil ? 'Botón Sacudir: mueve el nido' : 'Tecla S: sacude el nido'); }
      // El huevo que está sobre la línea (o el que te hizo perder) lleva un aro rojo que late.
      if (o.sobre > (terminada ? M.LIMITE - 20 : 20)) { g.save(); g.translate(...medio(o)); g.rotate(Math.atan2(o.s, o.c)); g.beginPath(); g.ellipse(0, 0, o.r * 0.86, o.r * 1.06, 0, 0, 7); g.lineWidth = 4 + 2 * Math.sin(ahora / 100); g.strokeStyle = '#ff2d46'; g.stroke(); g.restore(); }
      if (o.t === 10) for (let i = 0; i < 3; i++) {             // destellos que giran
        const a = ahora / 700 + i * 2.1, [hx, hy] = medio(o), x = hx + Math.cos(a) * o.r * 0.9, y = hy + Math.sin(a) * o.r * 0.9, l = 5 + 4 * Math.sin(ahora / 150 + i);
        g.fillStyle = '#fffbe0'; g.beginPath(); g.moveTo(x, y - l * 1.6); g.quadraticCurveTo(x, y, x + l, y); g.quadraticCurveTo(x, y, x, y + l * 1.6); g.quadraticCurveTo(x, y, x - l, y); g.quadraticCurveTo(x, y, x, y - l * 1.6); g.fill();
      }
    }

    // Cáscaras, plumas y anillos.
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.vida -= dt;
      if (p.vida <= 0) { fx.splice(i, 1); continue; }
      const solida = p.tipo === 'media' || p.tipo === 'cascara';   // las cáscaras no se transparentan: se achican
      g.globalAlpha = solida ? 1 : Math.min(1, p.vida * 2.5);
      if (p.tipo === 'anillo') {
        p.r += p.vr * dt; g.strokeStyle = '#fff'; g.lineWidth = p.vida * 10;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.stroke();
        continue;
      }
      if (p.tipo === 'fogonazo') {                           // crece y se apaga
        const a = p.vida / 0.22, R = p.r * (1.4 - a * 0.5);   // de 1 (recién nacido) a 0 (apagado)
        const luz = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
        luz.addColorStop(0, '#fff'); luz.addColorStop(0.45, p.color); luz.addColorStop(1, 'rgba(0,0,0,0)');
        g.save(); g.globalCompositeOperation = 'lighter';         // suma luz: brilla en vez de tapar
        g.globalAlpha = a * 0.6; g.fillStyle = luz; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.fill(); g.restore();
        continue;
      }
      if (p.tipo === 'chispa') {                             // una rayita que frena rápido
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9;
        g.strokeStyle = '#fff'; g.lineWidth = p.r; g.lineCap = 'round';
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); g.stroke();
        g.strokeStyle = p.color; g.lineWidth = p.r * 0.5; g.stroke();
        continue;
      }
      p.vy += (p.tipo === 'pluma' ? 160 : 620) * dt;
      if (p.tipo === 'pluma') { p.vx *= 0.97; p.vy *= 0.97; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a);
      if (solida) { const k = Math.min(1, p.vida / 0.22); g.scale(k, k); }   // los últimos 0,22 s encoge hasta desaparecer
      if (p.tipo === 'pluma') { g.fillStyle = '#fffdf4'; g.beginPath(); g.moveTo(-p.r * 1.6, 0); g.quadraticCurveTo(0, -p.r * 0.9, p.r * 1.6, 0); g.quadraticCurveTo(0, p.r * 0.45, -p.r * 1.6, 0); g.fill(); g.strokeStyle = '#c9b78f'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-p.r * 2, 0); g.lineTo(p.r * 1.4, -p.r * 0.12); g.stroke(); }
      else if (p.tipo === 'media') {                            // media cáscara: un cuenco con el borde en zigzag
        const vol = g.createLinearGradient(0, -p.r * 0.3, 0, p.r);
        vol.addColorStop(0, '#fff4da'); vol.addColorStop(0.3, p.claro); vol.addColorStop(1, p.color);   // crema por dentro, sombra abajo
        g.fillStyle = vol; g.strokeStyle = p.borde; g.lineWidth = 1.6; g.lineJoin = 'round';
        g.beginPath(); g.arc(0, 0, p.r, 0, Math.PI);
        for (let i = 1; i <= 6; i++) g.lineTo(-p.r + i * p.r / 3, i % 2 ? -p.r * 0.28 : 0);
        g.closePath(); g.fill(); g.stroke();
      } else {                                                  // un trocito curvo de cáscara
        g.fillStyle = p.color; g.strokeStyle = p.borde; g.lineWidth = 1;
        g.beginPath(); g.moveTo(-p.r, 0); g.quadraticCurveTo(0, -p.r * 1.3, p.r, 0); g.lineTo(p.r * 0.35, -p.r * 0.1); g.lineTo(0, -p.r * 0.45); g.lineTo(-p.r * 0.4, -p.r * 0.05); g.closePath(); g.fill(); g.stroke();
      }
      g.restore();
    }
    g.globalAlpha = 1;

    // Números y avisos que suben.
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    textos.sort((a, b) => (a.clase ? 0 : 1) - (b.clase ? 0 : 1));   // los carteles se pintan al final: ningún «+puntos» los tapa
    for (let i = textos.length - 1; i >= 0; i--) {
      const t = textos[i];
      t.vida -= dt * (t.lento ? 0.3 : 0.85); t.y -= (t.lento ? 0 : 34) * dt;    // las pistas duran más y no se mueven (bajo el suelo del nido)
      if (t.vida <= 0) { textos.splice(i, 1); continue; }
      // Con la cuenta regresiva en pantalla, no se escribe nada encima de ella.
      if (E.peligro > 45 && !terminada && t.y < M.LINEA + 115) continue;
      const salto = t.vida > 0.85 ? 1 + (t.vida - 0.85) * 2.5 : 1;  // aparece grande y se asienta
      g.globalAlpha = Math.min(1, t.vida * 2.2);
      g.font = (t.tam * salto) + 'px "Tamago Pio", system-ui, sans-serif';
      const medio = g.measureText(t.texto).width / 2 + 6;
      const tx = Math.max(medio, Math.min(M.ANCHO - medio, t.x));
      if (!t.clase && textos.some(o => o.clase === 'combo') && t.y > M.LINEA + 45 && t.y < M.LINEA + 140) t.y = M.LINEA + 140;   // no cruzar el cartel del combo
      if (t.clase === 'nuevo' || t.clase === 'pista') { g.fillStyle = 'rgba(74,36,16,.88)'; g.beginPath(); g.roundRect(tx - medio - 6, t.y - t.tam * 0.75, medio * 2 + 12, t.tam * 1.5, t.tam * 0.75); g.fill(); }   // cinta oscura
      g.lineWidth = 5; g.strokeStyle = '#4a2410'; g.strokeText(t.texto, tx, t.y);
      g.fillStyle = t.color; g.fillText(t.texto, tx, t.y);
    }
    g.globalAlpha = 1;

    // La cuenta regresiva cuando el nido se rebalsa.
    const apurado = E.peligro > 45 && !terminada && !pausado;
    if (apurado) for (let i = textos.length - 1; i >= 0; i--) if (textos[i].lento) textos.splice(i, 1);   // ya hay cuenta regresiva: la pista sobra
    if (audio) audio.musica.apura(apurado);
    if (huboApuro && E.peligro === 0 && !terminada) suena('salvado');
    huboApuro = !terminada && (apurado || (huboApuro && E.peligro > 0));
    if (apurado) {
      const s = Math.ceil((M.LIMITE - E.peligro) / M.HZ);
      g.font = '54px "Tamago Pio", system-ui'; g.lineWidth = 8; g.strokeStyle = '#5b0714'; g.fillStyle = '#fff';
      g.strokeText(String(s), M.ANCHO / 2, M.LINEA + 44); g.fillText(String(s), M.ANCHO / 2, M.LINEA + 44);
      if (ahora - ultimoBip > (s <= 1 ? 300 : 520)) { ultimoBip = ahora; suena('peligro', s <= 1); vibra(25); }   // en el último segundo, más seguido
      // Justo cuando sirve, se recuerda que existe la sacudida.
      if (E.cargas > 0) { const aviso = tactil ? '¡Prueba a Sacudir!' : '¡Sacude con la S!'; g.font = '22px "Tamago Pio", system-ui'; g.lineWidth = 5; g.strokeText(aviso, M.ANCHO / 2, M.LINEA + 84); g.fillText(aviso, M.ANCHO / 2, M.LINEA + 84); }
    }

    // Antes del primer huevo: el nombre, la regla en dibujo y, la primera vez, el gesto.
    if (!E.k && !terminada && !pausado) {
      const cx = M.ANCHO / 2, ciclo = (ahora % 2400) / 2400;
      const letrero = (txt, y, tam, color) => { g.font = tam + 'px "Tamago Pio", system-ui'; g.lineWidth = tam / 5; g.strokeStyle = '#4a2410'; g.strokeText(txt, cx, y); g.fillStyle = color; g.fillText(txt, cx, y); };
      letrero('PRO TAMAGO', 190, 52, '#fff');
      letrero('GAME', 240, 52, '#ffc928');
      if (ciclo < 0.55) {                                       // dos huevos iguales se acercan…
        const d = 70 * (1 - Math.min(1, ciclo / 0.5)) + 16;
        A.huevo(g, 2, cx - d, 330, 1, 0, 1, px, 'normal', 1, 0);
        A.huevo(g, 2, cx + d, 330, 1, 0, 1, px, 'normal', -1, 0);
      } else A.huevo(g, 3, cx, 332, 1, 0, Math.min(1.18, 1 + Math.max(0, 0.72 - ciclo)), px, 'feliz', 0, 0);  // …y nace el siguiente
      letrero('Dos iguales se juntan', 378, 24, '#fff');
      if (!prog.tutorial) {
        const x = cx + Math.sin(ahora / 550) * 110;
        const y = 540, dir = Math.cos(ahora / 550);                 // hacia dónde se está deslizando
        for (let i = 3; i > 0; i--) { g.globalAlpha = 0.18 * (4 - i); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(x - dir * i * 17, y, 12 - i * 2, 0, 7); g.fill(); }  // estela
        g.globalAlpha = 1; g.strokeStyle = '#4a2410'; g.fillStyle = '#fff'; g.lineWidth = 3;
        g.beginPath(); g.roundRect(x - 14, y + 8, 34, 28, 11); g.fill(); g.stroke();         // la palma
        g.beginPath(); g.ellipse(x - 17, y + 19, 7, 11, -0.6, 0, 7); g.fill(); g.stroke();   // el pulgar
        g.beginPath(); g.roundRect(x - 9, y - 18, 16, 38, 8); g.fill(); g.stroke();          // el índice, estirado
        g.beginPath(); g.ellipse(x - 1, y - 11, 4, 5, 0, 0, 7); g.stroke();                  // la uña
        for (const dx of [12]) { g.beginPath(); g.moveTo(x + dx, y + 9); g.lineTo(x + dx, y + 19); g.stroke(); }  // los otros dedos, recogidos
        letrero(tactil ? 'Desliza para apuntar' : 'Mueve el ratón', 456, 23, '#ffe14d');
        letrero(tactil ? 'y suelta el huevo' : 'y haz clic para soltar', 486, 23, '#ffe14d');
      }
    }
    if (destello > 0) { g.globalAlpha = destello * 0.6; g.fillStyle = '#fff6c9'; g.fillRect(V.x, V.y, V.w, V.h); g.globalAlpha = 1; destello -= dt * 2; }
  }

  // Dónde quedaría el huevo si cae derecho en x (para la sombra): se compara cada uno
  // de sus tres círculos con el suelo y con los círculos de los huevos del nido.
  function caida(x, t) {
    const r = M.TIERS[t].r;
    let y = M.ALTO;
    for (const [alto, ancho] of M.FORMA) {
      const dy = alto * r, cr = ancho * r;                   // este círculo, respecto al centro de peso
      y = Math.min(y, M.ALTO - cr - dy);                     // hasta tocar el suelo
      for (const o of E.cuerpos) for (const [cx, cy, or] of M.circulos(o)) {
        const dx = cx - x, suma = cr + or;
        if (Math.abs(dx) < suma) y = Math.min(y, cy - Math.sqrt(suma * suma - dx * dx) - dy);   // hasta tocar ese círculo
      }
    }
    return Math.max(M.SOLTAR_Y, y);
  }
  // La mitad del dibujo de un huevo (queda un poco sobre su centro de peso, girada con él).
  const medio = o => [o.x + o.s * M.BAJA * o.r, o.y - o.c * M.BAJA * o.r];

  /* ---------- El bucle ---------- */
  function cuadro(ahora) {
    const dt = Math.min(0.1, (ahora - antes) / 1000 || 0);    // si la pestaña se durmió, no «se pone al día»
    antes = ahora;
    // `base` es lo que tarda el cuadro más rápido de este equipo (16 ms a 60 Hz; 33 ms si el teléfono ahorra batería).
    // Si muchos cuadros tardan bastante más que eso, se dibuja con menos píxeles (se ve casi igual y va fluido).
    if (dt > 0.006) base = Math.min(base, dt);
    if (dt > Math.max(0.028, base * 1.6) && dt < 0.1 && !document.hidden) lentos++; else if (lentos > 0) lentos--;
    if (lentos > 90 && nitidez > 1) { nitidez = Math.max(1, Math.min(nitidez, window.devicePixelRatio || 1) - 0.5); lentos = 0; mide(); }
    if (E && !terminada && !pausado && !document.hidden) {
      if (teclas) apunta = Math.max(0, Math.min(M.ANCHO, apunta + teclas * 300 * dt));
      resto += dt * 1000;
      while (resto >= PASO_MS && !terminada) {
        resto -= PASO_MS;
        if (quiereSoltar > 0) { quiereSoltar--; if (intentaSoltar()) quiereSoltar = 0; }
        ocurrio(M.paso(E));
      }
      // El tiempo jugado, en dos relojes distintos (si alguien trucó uno, no cuadran).
      const a = performance.now(), w = Date.now();
      accA += Math.min(250, a - ultA); accW += Math.min(250, w - ultW); ultA = a; ultW = w;
    }
    if (E && E.puntos !== puntosVistos) {
      puntosVistos = E.puntos; pintaMarcador();
      const n = $('nPuntos'); n.classList.remove('salta'); void n.offsetWidth; n.classList.add('salta');
    }
    dibuja(ahora, pausado ? 0 : dt);
    requestAnimationFrame(cuadro);
  }

  /* ---------- Jugadas ---------- */
  function intentaSoltar() {
    const [a, b] = M.rango(E.actual);
    const x = Math.round(Math.max(a, Math.min(b, apunta))), p = E.paso, t = E.actual;
    if (!M.suelta(E, x)) return false;
    jugadas.push([p, x]); movidas = true;
    suena('soltar', t);
    if (!prog.tutorial) { prog.tutorial = true; }
    pintaSiguiente(); pintaMarcador(); guardaPronto();
    if (E.k === 7) pista('cancelar', tactil ? 'Sube el dedo fuera: cancela el tiro' : 'Arrastra hacia arriba: cancela el tiro');
    else if (E.k === 16) pista('combo', 'Fusiones que provocan otras = COMBO');
    return true;
  }
  function suelta() {                                   // si todavía está en espera, se recuerda un instante
    if (!E || terminada || pausado) return;
    quiereSoltar = M.ESPERA;
  }
  function sacudir() {
    if (!E || terminada || pausado) return;
    const p = E.paso;
    if (!M.sacude(E)) { suena('vacio'); const b = $('btnSacudir'); b.classList.remove('niega'); void b.offsetWidth; b.classList.add('niega'); return; }
    jugadas.push([p, -1]); movidas = true;
    suena('sacudir'); vibra([40, 40, 60]); temblor = 26;
    pintaMarcador(); guardaPronto();
  }

  /* ---------- Partidas ---------- */
  function arrancaRelojes() { ultA = performance.now(); ultW = Date.now(); resto = 0; }
  function limpia() {
    escenario.style.touchAction = ''; $('fin').classList.remove('compacta');
    huboApuro = false; mayorPartida = E ? E.max : 0;    // que no suene «salvado» al empezar, ni se repita la fanfarria
    capaSegun();
    fx.length = textos.length = fantasmas.length = 0; aplasta = new Map(); felices = new Map(); temblor = destello = 0; quiereSoltar = 0; puntosVistos = -1;
    pausado = terminada = false; $('fin').hidden = $('pausa').hidden = true;
    arrancaRelojes();
  }
  function nuevaPartida() {
    const s = new Uint32Array(1); crypto.getRandomValues(s);
    E = M.nueva(s[0], CUENTA);
    jugadas = []; accA = accW = 0; tocado = false; fiable = true; cargando = false;
    limpia(); apunta = M.ANCHO / 2;
    pintaSiguiente(); pintaMarcador(); pintaCadena(); guarda();
    inmersivo(true); musicaSegun();
  }
  function retoma(j) {
    if (!j || j.u !== CUENTA) return false;
    const lista = M.decodifica(j.j);
    if (!lista || !Number.isSafeInteger(j.n) || j.n < 0 || j.n > 5e6) return false;
    // La partida se reconstruye jugándola de nuevo, de a ratitos para no congelar la pantalla.
    const g2 = M.rehacer(j.s, j.u, lista, j.n, 60);    // hace una pausa cada 60 pasos (1 s de juego)
    cargando = true; E = null; jugadas = [];
    const avanza = () => {
      if (!cargando) return;                           // mientras tanto empezó otra partida
      const t0 = performance.now();
      let r = g2.next();
      while (!r.done && performance.now() - t0 < 12) r = g2.next();   // 12 ms de trabajo y se deja dibujar
      if (!r.done) { setTimeout(avanza, 0); return; }
      cargando = false;
      if (r.value.error || r.value.E.fin) { nuevaPartida(); return; }   // guardado dañado: nido limpio
      E = r.value.E; jugadas = lista; accA = +j.a || 0; accW = +j.w || 0; tocado = !!j.t;
      limpia(); pintaSiguiente(); pintaMarcador(); pintaCadena();
      if (jugadas.length) pausa();                     // se vuelve en pausa, para no perder de golpe
    };
    avanza();
    return true;
  }

  const prueba = fin => ({ v: 1, s: E.semilla, u: E.u, j: M.codifica(jugadas), n: E.paso, a: Math.round(accA), w: Math.round(accW), fin: !!fin });
  const juegoGuardable = () => E && !terminada && jugadas.length ? Object.assign(prueba(false), { t: tocado, at: Date.now() }) : null;

  let espera = 0, ultimaNube = 0;
  function guarda(nube) {
    if (cargando) return;                              // a medio recuperar no hay nada que guardar
    const blob = { v: 1, at: Date.now(), prog, juego: juegoGuardable() };
    guardar(clave, blob);
    if (nubeLista && Club && Club.guardarPartida && (nube || Date.now() - ultimaNube > 30000)) { ultimaNube = Date.now(); Club.guardarPartida(JSON.stringify(blob)); }
  }
  function guardaPronto() { clearTimeout(espera); espera = setTimeout(() => guarda(), 600); }

  // Manda el resultado a la clasificación (la página lo comprueba antes).
  function reporta(fin) {
    if (!Club || tocado || !fiable || E.puntos < 1 || !jugadas.length) return;
    Club.result({ categoria: CAT, puntos: E.puntos, tiempo: Math.max(1, Math.round(E.paso * PASO_MS)) }, prueba(fin));
  }

  const reloj = ms => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  function termina() {
    terminada = true;
    const record = E.puntos > prog.mejor && E.puntos > 0;
    reporta(true);
    prog.mejor = Math.max(prog.mejor, E.puntos); prog.mayor = Math.max(prog.mayor, E.max); prog.partidas++;
    suena(record ? 'record' : 'fin'); suena('cierre'); vibra([60, 60, 120]); musicaSegun();
    $('finNuevo').hidden = !record;
    const total = E.puntos, desde = performance.now() + 900;
    $('finPuntos').textContent = '0';
    let ultimoTic = 0, llego = false;
    (function cuenta(t) {                                      // el puntaje sube contando
      const k = Math.max(0, Math.min(1, (t - desde) / 900));
      if (k > 0 && k < 1 && t - ultimoTic > 70) { ultimoTic = t; suena('cuenta', k); }   // tic, tic, tic…
      if (k === 1 && !llego && terminada) { llego = true; suena('tin'); if (record) suena('confeti'); }
      $('finPuntos').textContent = Math.round(total * (1 - (1 - k) * (1 - k))).toLocaleString('es-CL');
      if (k < 1 && terminada) requestAnimationFrame(cuenta);
    })(performance.now());
    $('confeti').innerHTML = record && !reducido ? Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${(Math.random() * 1.2).toFixed(2)}s;--c:${['#ff4d6d', '#ffc928', '#4dd0ff', '#7dff9b', '#c77dff'][i % 5]}"></i>`).join('') : '';
    $('finFus').textContent = String(E.fusiones);
    $('finCombo').textContent = '×' + E.comboMax;
    $('finTiempo').textContent = reloj(E.paso * PASO_MS);
    $('finMayor').textContent = 'Tu huevo más grande: ' + M.TIERS[E.max].nombre;
    const falta = M.TIERS[E.max + 1];
    $('finFrase').textContent = !fiable || tocado ? 'Esta partida no entra en la clasificación.'
      : falta ? 'El siguiente era: ' + falta.nombre + '.' + (casi() ? ' ¡Casi!' : '') : '¡Llegaste al huevo de oro!';
    const c = $('finHuevo'), q = c.getContext('2d'), r = 76;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 200, 200);
    q.translate(100, 112); q.scale(r / M.TIERS[E.max].r, r / M.TIERS[E.max].r);
    A.cuerpo(q, E.max, M.TIERS[E.max].r); A.cara(q, E.max, M.TIERS[E.max].r, 'feliz', 0, 0);
    finListo = performance.now() + 1400;                      // antes de esto, «otra partida» no responde
    $('btnOtra').classList.add('espera'); setTimeout(() => $('btnOtra').classList.remove('espera'), 1400);
    // 2. en computador el botón dice también la tecla
    $('btnOtra').textContent = tactil ? '↻ Otra partida' : '↻ Otra partida (Enter)';
    escenario.style.touchAction = 'pan-y';                    // terminada la partida, el dedo vuelve a mover la página
    // Ningún botón queda enfocado: así el Espacio que venías apretando no reinicia solo (Enter sí empieza otra).
    setTimeout(() => { if (terminada) { $('fin').hidden = false; escenario.focus({ preventScroll: true }); } }, 900);
    // En el teléfono la clasificación está escondida mientras se juega: este botón la muestra.
    $('btnTabla').hidden = !document.documentElement.classList.contains('club-inm');
    pintaMarcador(); guarda(true);
  }
  // «Casi» de verdad: quedaban en el nido tu huevo mayor y el de justo antes.
  const casi = () => E.max > 0 && E.cuerpos.some(o => o.t === E.max) && E.cuerpos.some(o => o.t === E.max - 1);
  // Empezar de nuevo borra la partida, así que con puntos pide un segundo toque.
  function pideReinicio() {
    const b = $('btnReinicia');
    if (E && E.puntos > 0 && performance.now() > confirmaHasta) {
      confirmaHasta = performance.now() + 3000; b.textContent = '¿Seguro? Toca otra vez';
      setTimeout(() => { if (performance.now() >= confirmaHasta) b.textContent = '↻ Empezar de nuevo'; }, 3100);
      return;
    }
    confirmaHasta = 0; b.textContent = '↻ Empezar de nuevo'; otraPartida();
  }
  function otraPartida() {
    // Reiniciar a mitad cuenta como partida si ya valía algo.
    if (E && !terminada && E.puntos >= 100) { reporta(false); prog.mejor = Math.max(prog.mejor, E.puntos); prog.partidas++; }
    nuevaPartida();
    escenario.focus({ preventScroll: true });
  }

  function pausa(callada) {
    if (!E || terminada || pausado) return;
    pausado = true; apretando = null; cancelando = false; confirmaHasta = 0; $('btnReinicia').textContent = '↻ Empezar de nuevo'; quiereSoltar = 0; if (!callada) suena('boton');
    $('pausaInfo').textContent = E.puntos.toLocaleString('es-CL') + ' puntos · mayor: ' + M.TIERS[E.max].nombre;
    $('pausa').hidden = false; $('btnSeguir').focus();
    musicaSegun(); pintaMarcador(); guarda(true);
  }
  function sigue() {
    if (!pausado) return;
    pausado = false; $('pausa').hidden = true; arrancaRelojes(); suena('boton');
    inmersivo(true); musicaSegun(); pintaMarcador(); escenario.focus({ preventScroll: true });
  }
  // En el teléfono el juego ocupa toda la pantalla mientras se juega.
  function inmersivo(on) { if (Club) Club.inmersivo(on, { apaisado: true }); setTimeout(ajusta, 60); }

  /* ---------- Controles ---------- */
  const hayMando = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].some(p => p && p.connected); } catch (_) { return false; } };
  const deVerdad = e => e.isTrusted || (!!e.__mando && hayMando());   // un evento inventado por consola no cuenta
  const aMundo = e => { const r = lienzo.getBoundingClientRect(); return V.x + (e.clientX - r.left) / r.width * V.w; };

  // ¿El dedo subió (al menos 60 px) hasta quedar sobre el nido? Si el nido toca el borde de la
  // pantalla (teléfono tumbado) no hay «fuera», así que vale la franja de arriba del propio nido.
  function arrepentido(e) {
    const arriba = lienzo.getBoundingClientRect().top;
    return apretadoY - e.clientY > 60 && e.clientY < (arriba < 40 ? arriba + 36 : arriba - 24);
  }
  escenario.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('button, .capa')) return;
    e.preventDefault(); despierta();
    if (pausado || terminada) return;
    apretando = e.pointerId; apunta = aMundo(e); apretadoY = e.clientY;
    try { escenario.setPointerCapture(e.pointerId); } catch (_) { /* nada */ }
    if (!deVerdad(e)) fiable = false;
  });
  escenario.addEventListener('pointermove', e => {
    if (pausado || terminada) return;
    if (apretando === e.pointerId || (apretando === null && e.pointerType === 'mouse')) {
      apunta = aMundo(e);
      cancelando = apretando !== null && arrepentido(e);     // el dedo subió hasta salir del nido
      if (!E) return;
      const [a, b] = M.rango(E.actual), fuera = apunta < a || apunta > b;
      if (fuera && !bordeTocado) suena('tic');
      bordeTocado = fuera;
    }
  });
  escenario.addEventListener('pointerup', e => {
    despierta();
    if (apretando !== e.pointerId) return;
    apretando = null; apunta = aMundo(e);
    if (!deVerdad(e)) fiable = false;
    // Arrastrar por encima del lienzo cancela el tiro (para arrepentirse).
    cancelando = false;
    if (arrepentido(e)) { suena('cancela'); return; }
    suelta();
  });
  escenario.addEventListener('pointercancel', () => { apretando = null; cancelando = false; });
  escenario.addEventListener('touchstart', e => { if (!e.target.closest('button, .capa')) e.preventDefault(); }, { passive: false });
  for (const t of ['selectstart', 'contextmenu', 'dragstart']) escenario.addEventListener(t, e => e.preventDefault());

  const izq = new Set(['ArrowLeft', 'KeyA']), der = new Set(['ArrowRight', 'KeyD']), abajo = new Set();
  addEventListener('keydown', e => {
    const k = e.code;
    if (k === 'KeyP' || k === 'Escape') { if (E && !terminada) { e.preventDefault(); despierta(); pausado ? sigue() : pausa(); } return; }
    if (e.target && e.target.tagName === 'BUTTON' && (k === 'Space' || k === 'Enter')) return;  // el botón se queda con sus teclas
    if (terminada && k === 'Enter') { e.preventDefault(); if (!e.repeat && performance.now() > finListo) otraPartida(); return; }
    if (izq.has(k) || der.has(k)) { e.preventDefault(); despierta(); abajo.add(k); }
    else if (k === 'Space' || k === 'ArrowDown' || k === 'Enter') { e.preventDefault(); despierta(); if (!e.repeat) { if (!deVerdad(e)) fiable = false; suelta(); } }
    else if (k === 'KeyS' || k === 'ArrowUp') { e.preventDefault(); if (!e.repeat) sacudir(); }
    teclas = ([...abajo].some(c => der.has(c)) ? 1 : 0) - ([...abajo].some(c => izq.has(c)) ? 1 : 0);
  });
  addEventListener('keyup', e => {
    abajo.delete(e.code);
    teclas = ([...abajo].some(c => der.has(c)) ? 1 : 0) - ([...abajo].some(c => izq.has(c)) ? 1 : 0);
  });

  const suelto = b => { b.addEventListener('mousedown', e => e.preventDefault()); };  // que no roben el foco
  for (const id of ['btnPausa', 'btnMusica', 'sound-button', 'btnSacudir']) suelto($(id));
  // El control de volumen corta sus propios eventos, así que hay que oírlos «de bajada» (el `true`).
  const vol = document.querySelector('.volumen');
  vol.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); }, true);
  vol.addEventListener('click', e => { if (e.detail && e.target.closest('button')) setTimeout(() => escenario.focus({ preventScroll: true }), 0); }, true);   // clic de ratón (no de teclado): el foco vuelve al nido
  $('btnSacudir').addEventListener('click', () => { despierta(); sacudir(); });
  $('btnPausa').addEventListener('click', () => { despierta(); pausado ? sigue() : pausa(); });
  $('btnTabla').addEventListener('click', () => { $('fin').classList.add('compacta'); inmersivo(false); $('btnTabla').hidden = true; setTimeout(() => { const t = document.querySelector('.club-ranking'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 200); });
  $('btnSeguir').addEventListener('click', () => { despierta(); sigue(); });
  $('btnReinicia').addEventListener('click', () => { despierta(); pideReinicio(); });
  $('btnOtra').addEventListener('click', () => { if (performance.now() < finListo) return; despierta(); suena('boton'); otraPartida(); });
  $('btnMusica').addEventListener('click', () => { pref.musica = !pref.musica; guardar('tamago.audio', pref); pintaBotonesSonido(); despierta(); });
  $('sound-button').addEventListener('click', () => { pref.fx = !pref.fx; guardar('tamago.audio', pref); pintaBotonesSonido(); despierta(); suena('soltar', 0); });

  document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(true); guarda(true); musicaSegun(); if (audio) audio.ctx.suspend(); } });
  addEventListener('blur', () => { abajo.clear(); teclas = 0; });
  addEventListener('pagehide', () => { if (audio) audio.musica.para(); guarda(true); });

  if (window.Mando) window.Mando.configura({
    botones: { a: 'Space', x: 'KeyS', start: 'KeyP', izq: { tecla: 'ArrowLeft' }, der: { tecla: 'ArrowRight' }, abajo: 'Space' },
    objetivo: () => escenario,
    menu: () => terminada || pausado,
    inicio: () => pausado ? $('btnSeguir') : $('btnOtra'),
    pistas: [['izq der', 'apuntar'], ['a', 'soltar'], ['x', 'sacudir'], ['start', 'pausa']],
    zonas: [{ sel: '#nota' }]
  });

  /* ---------- Copia de la cuenta ---------- */
  if (Club && Club.pedirPartida) Club.pedirPartida((dato, error) => {
    nubeLista = !error;                               // si no se pudo leer, no se escribe encima
    let nube = null;
    try { nube = dato && typeof dato.d === 'string' ? JSON.parse(dato.d) : null; } catch (_) { nube = null; }
    if (!nube) return;
    const p = nube.prog || {};
    prog.mejor = Math.max(prog.mejor, +p.mejor || 0); prog.mayor = Math.max(prog.mayor, Math.min(10, +p.mayor || 0));
    prog.partidas = Math.max(prog.partidas, +p.partidas || 0); prog.tutorial = prog.tutorial || !!p.tutorial;
    // Gana la partida más nueva: la de la cuenta entra si aquí no se ha jugado desde que se abrió
    // y además es posterior a lo último que guardó este aparato.
    if (nube.juego && !movidas && (!local.juego || (nube.juego.at || 0) > (local.at || local.juego.at || 0))) retoma(nube.juego);
    pintaMarcador(); pintaCadena(); guarda();
  });
  addEventListener('club-record', e => { if (e.detail.categoria === CAT) { prog.mejor = Math.max(prog.mejor, e.detail.puntos || 0); pintaMarcador(); } });
  addEventListener('club-rechazo', e => { if (e.detail && e.detail.categoria === CAT) $('finFrase').textContent = 'Esta partida no se guardó: ' + (e.detail.motivo || ''); });

  /* ---------- Tamaño de pantalla ---------- */
  function ajusta() {
    let w = innerWidth, h = innerHeight;
    try { w = window.top.innerWidth; h = window.top.innerHeight; } catch (_) { /* otra página */ }
    const raiz = document.documentElement;
    raiz.style.setProperty('--alto-pantalla', h + 'px');
    raiz.classList.toggle('apaisado', w > h && h < 560);
    raiz.classList.toggle('bajo', h >= 560 && h < 850 && !matchMedia('(pointer:coarse)').matches);  // portátil: cada píxel de alto cuenta
    const arriba = escenario.getBoundingClientRect().top + scrollY, pie = document.querySelector('.pie').offsetHeight;
    let marco = 0;                                       // cuánto sitio ocupa la cabecera del sitio sobre el marco
    try { if (window.frameElement) marco = window.frameElement.getBoundingClientRect().top + window.top.scrollY; } catch (_) { /* otra página */ }
    raiz.style.setProperty('--nido-max', Math.max(340, Math.min(h - marco, 900) - arriba - pie - 20) + 'px');
    requestAnimationFrame(() => { mide(); pintaCadena(); });
  }
  addEventListener('resize', ajusta);
  addEventListener('orientationchange', ajusta);
  try { if (window.top !== window) window.top.addEventListener('resize', ajusta); } catch (_) { /* nada */ }
  if (window.ResizeObserver) new ResizeObserver(() => mide()).observe(escenario);
  if (document.fonts) document.fonts.load('20px "Tamago Pio"').then(() => { pintaCadena(); }).catch(() => {});

  /* ---------- Ganchos para probar desde la consola ----------
     Cualquiera que cambie la partida la marca: se juega, pero no se manda. */
  window.__tamago = {
    estado: () => E && ({ pausado, terminada, puntos: E.puntos, max: E.max, paso: E.paso, peligro: E.peligro, n: E.cuerpos.length, cargas: E.cargas, x: apunta }),
    juega(x) { tocado = true; apunta = x; suelta(); },
    avanza(n) { tocado = true; for (let i = 0; i < n && !terminada; i++) { if (quiereSoltar > 0) { quiereSoltar--; if (intentaSoltar()) quiereSoltar = 0; } ocurrio(M.paso(E)); } pintaMarcador(); },
    motor: () => { tocado = true; return E; },
    sacude() { tocado = true; sacudir(); }
  };

  /* ---------- Arranque ---------- */
  $('nota').innerHTML = tactil
    ? 'Desliza el dedo para apuntar y suelta para dejar caer el huevo (súbelo fuera del nido para cancelar). Dos iguales que se tocan se juntan. Si el nido pasa la línea por 3 segundos, se acabó.'
    : 'Mueve el ratón y haz clic (o <kbd>←</kbd> <kbd>→</kbd> y <kbd>Espacio</kbd>). <kbd>S</kbd> sacude el nido, <kbd>P</kbd> pausa. Dos iguales que se tocan se juntan; si el nido pasa la línea por 3 segundos, se acabó.';
  pintaBotonesSonido();
  if (Club) Club.category(CAT);
  ajusta();
  if (!retoma(local.juego)) nuevaPartida();
  pintaMarcador();
  mide();
  requestAnimationFrame(cuadro);
  escenario.focus({ preventScroll: true });
})();
