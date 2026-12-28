// =====================================================================
//  PRO DEFENDER — Interfaz, pantallas, guardado y bucle principal
// =====================================================================
(function () {
  const PD = globalThis.PD;
  const W = PD.W, H = PD.H, STEP = 1 / 60;
  const $ = s => document.querySelector(s);
  const fmt = n => Math.floor(n).toLocaleString('es-ES');
  // Tres cifras significativas (desde 100, el entero: no se borran cifras de un daño de 1234),
  // con coma como los miles de fmt. Sin esto se veían «29.1» junto a «106.891» y recargas como
  // «19.599999999999998 s», que además ensanchaban el panel de la torre.
  const n1 = v => Math.abs(v) >= 100 ? Math.round(v).toLocaleString('es-ES') : v.toLocaleString('es-ES', { maximumSignificantDigits: 3 });
  // Dentro de Juegos el guardado es de cada cuenta (conexion.js: Club.storageKey).
  const CLUB = window.Club || null;
  const SAVE_KEY = CLUB ? CLUB.storageKey('prodefender.save.v1') : 'prodefender.save.v1';
  const PARAMS = new URLSearchParams(location.search);
  const CUENTA = PARAMS.get('cuenta') || 'local';
  const EMBEBIDO = window.parent !== window, INVITADO = PARAMS.get('invitado') === '1';
  const EN_LA_NUBE = !!CLUB && EMBEBIDO && !INVITADO;
  const PR = PD.Prueba;
  // Los reinos de la segunda era (levels.js: `abre`) se abren a todos uno por día. Hasta
  // su día están en pruebas: solo los juega quien es administrador de Juegos
  // (conexion.js: Club.esAdmin, que manda la página) o quien abre el juego suelto en su
  // propio equipo (localhost); el resto los ve como «Próximamente». En pruebas no guardan
  // récords ni monedas: nada de ellos va a la nube. Ya abiertos no piden la ronda 50 del
  // anterior: se juegan desde el primer día, con su tabla y sus monedas.
  const PUB = PD.PUBLIC_LEVELS;
  const LOCAL = !EMBEBIDO && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let admin = LOCAL || !!(CLUB && CLUB.esAdmin && CLUB.esAdmin());
  const segunda = li => !!PD.LEVELS[li].abre;
  const enPrueba = li => !PD.abierto(li);
  const puedeJugar = li => !enPrueba(li) || admin;
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  // «mañana», «el 25 de octubre»: cuándo se abre un reino en pruebas.
  const cuandoAbre = li => {
    const f = PD.LEVELS[li].abre, m = new Date(PD.diaChile() + 'T12:00:00Z');
    m.setUTCDate(m.getUTCDate() + 1);
    return f === m.toISOString().slice(0, 10) ? 'mañana' : 'el ' + (+f.slice(8)) + ' de ' + MESES[+f.slice(5, 7) - 1];
  };
  window.addEventListener('club-admin', e => { admin = LOCAL || !!(e.detail && e.detail.admin); if (screen === 'levels') buildLevels(); if (screen === 'almanac') buildAlmanac(almTab); });
  // Monedas de Juegos: cada ronda nueva de tu récord en un reino paga 20 × el número del
  // reino, y los de la segunda era, 100 como el Vacío (monedas.js: monedasProdefender).
  const monedasRonda = li => 20 * Math.min(li + 1, PUB);
  const HOTKEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'g'];
  const MODES = [['first', 'Primero'], ['last', 'Último'], ['strong', 'Fuerte'], ['close', 'Cerca']];
  const ABIL_ICON = { absolute: '❄', judgement: '⚡', meteors: '☄', supernova: '✹', blackhole: '◉', treasure: '◆', wardrum: '♫', inferno: '♨',
    selva: '❦', tormenta: '≋', invierno: '❅', erupcion: '▲', grieta: '⧗', cienaga: '☘', tempestad: 'ϟ', maremoto: '≈', sobrecarga: '⚙', amanecer: '☀',
    dragonJade: '🐉', granEscape: '🎩', escrito: '📖', orbital: '🛰', detener: '⏳' };
  const DTYPE = { phys: 'Físico', explosive: 'Explosivo', ice: 'Hielo', elec: 'Eléctrico', fire: 'Fuego', arcane: 'Arcano', poison: 'Ácido', steam: 'Vapor' };
  // las propias del reino, más las tres de la versión 7 donde se venden (`nueva7`)
  // y, desde la versión 8, las de la cuarta era (reinos 16–20) que vende un reino que no es el suyo (Tiempo)
  const realmTowers = li => PD.LEVELS[li].era === 5 ? PD.towersFor(li).filter(id => PD.TOWERS[id].realm === li) : PD.towersFor(li).filter(id => (PD.TOWERS[id].realm === li || PD.TOWERS[id].nueva7 || (PD.LEVELS[li].era === 4 && PD.TOWERS[id].realm >= 15)) && !PD.TOWERS[id].hero);
  // La tienda: las torres (con las teclas de HOTKEYS) y, aparte, el héroe del reino (tecla H).
  const PINCHOS = '@pinchos';   // en ui.placing: tirar pinchos en vez de colocar una torre
  const PODER = '@poder';       // en ui.placing: apuntar el Poder del Reino (tercera era)
  const HEROE = '@heroe';       // en la tienda: elegir héroe (los diez de la tercera era, los cinco de la cuarta)
  // cuántos héroes se eligen en un reino, en palabras («diez», «cinco»)
  const cuantosHeroes = li => { const n = PD.heroesOf(li).length; return n === 15 ? 'quince' : n === 10 ? 'diez' : n === 5 ? 'cinco' : String(n); };
  // Los mundos de la quinta era (`pide`) no siguen la fila: piden solo la ronda 50 de un reino
  // (el Prado) y ninguno abre al siguiente. FILA: cuántos reinos hay en la fila.
  const FILA = PD.LEVELS.filter(L => L.pide === undefined).length;
  const bloqueado = li => PD.LEVELS[li].pide !== undefined ? (save.best[PD.LEVELS[li].pide] || 0) < PD.UNLOCK_ROUND : li > save.unlocked;
  // en partida, las de la versión con que se juega (una partida de la 5 guarda sus torres)
  const shopTowers = (li, ve) => PD.towersFor(li, ve).filter(id => !PD.TOWERS[id].hero);
  const abCd = t => t.s.abCd || PD.ABILITIES[t.s.ability].cd;

  // ------------------------------ Guardado -------------------------------
  // `pend`: por reino, el récord que todavía no confirma la tabla de Juegos ({r, t, p}: ronda,
  // tiempo y su prueba). Si la pestaña se cierra antes, se manda al volver (ver «Clasificación y monedas»).
  function defaultSave() { return { v: 1, unlocked: 0, best: PD.LEVELS.map(() => 0), won: PD.LEVELS.map(() => false), runs: {}, pend: {}, settings: { auto: false, muted: false, sfx: 0.8, music: 0.45, cursor: 'grande' } }; }
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.v === 1) {
        const d = defaultSave(); const o = Object.assign(d, s); o.settings = Object.assign(defaultSave().settings, s.settings || {});
        // Una partida guardada sin su prueba (o con la de otro motor) no se puede verificar: se descarta.
        for (const k of Object.keys(o.runs || {})) { const r = o.runs[k]; if (!r || !r.snap || !r.pr || !PR.VERSIONES.includes(r.pr.ve)) delete o.runs[k]; }
        o.pend = o.pend && typeof o.pend === 'object' ? o.pend : {};
        for (const k of Object.keys(o.pend)) { const r = o.pend[k]; if (!r || !r.p || !PR.VERSIONES.includes(r.p.ve) || !(r.r > 0)) delete o.pend[k]; }
        return o;
      }
    } catch (e) { /* sin almacenamiento disponible */ }
    return defaultSave();
  }
  let save = loadSave();
  function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignorar */ } }

  // -------------------------------- Sonido --------------------------------
  const AU = PD.Audio;
  AU.setVolumes(save.settings.sfx, save.settings.music);
  AU.setMuted(!!save.settings.muted);
  const sfx = (n, x) => AU.play(n, x);
  function unlockAudio() { AU.init(); }
  window.addEventListener('pointerdown', unlockAudio, true);
  window.addEventListener('keydown', unlockAudio, true);
  function setMuted(m) {
    save.settings.muted = m; writeSave(); AU.setMuted(m);
    document.querySelectorAll('.mute').forEach(b => { b.classList.toggle('off', m); b.textContent = (m ? '🔇' : '🔊') + (b.id === 'btn-mute-menu' ? (m ? ' Sin sonido' : ' Sonido') : ''); });
  }
  document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b && !b.classList.contains('mute')) sfx('click'); }, true);

  // ------------------------------- Estado --------------------------------
  let game = null, rec = null;   // rec: la Grabadora (prueba.js); game === rec.game
  // tactil: el último toque fue con el dedo; fantasma: la torre elegida espera en el mapa a que se
  // confirme (ver «Celular»); lw: unidades del mapa por píxel de pantalla (render.js engrosa la mira).
  const ui = { vt: 0, placing: null, selected: null, mouse: null, speed: 1, paused: false, auto: !!save.settings.auto, autoT: -1, modal: false,
    tactil: false, fantasma: false, ultimo: null, lw: 1 };
  let screen = 'menu';
  const movil = { on: false, vert: false };   // modo celular (ver «Celular», más abajo)
  let avisoGiro = false;

  // ------------------------------ Utilidades -----------------------------
  function towerIcon(canvas, type, tiers) {
    const c = canvas.getContext('2d'), s = canvas.width, def = PD.TOWERS[type];
    c.clearRect(0, 0, s, s);
    const box = def.size * 2 + 18 + PD.towerRank(tiers || [0, 0]) * 7;
    c.save(); c.scale(s / box, s / box);
    PD.drawTower(c, type, box / 2, box / 2, -Math.PI / 4, tiers || [0, 0], { icon: true, noPips: true, time: 0 });
    c.restore();
  }
  function enemyIcon(canvas, type) {
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    PD.drawEnemyIcon(c, type, canvas.width, 0.3);
  }
  /* La moneda dibujada de Juegos (monedas-vista.js, `MONEDA`), copiada: el
     emoji salía como un cuadrito en algunos equipos. */
  const MONEDA = '<svg viewBox="0 0 20 20" width="1em" height="1em" style="vertical-align:-.15em" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f5b819" stroke="#9a6a08" stroke-width="1.6"/><circle cx="10" cy="10" r="5.6" fill="#ffd54a" stroke="#c98d10" stroke-width="1.2"/><path d="M8.6 7.2v5.6M11.4 7.2v5.6" stroke="#9a6a08" stroke-width="1.4" stroke-linecap="round"/><path d="M5.2 6.4a6.2 6.2 0 0 1 3.6-2.5" stroke="#fff7d6" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'scr-' + id));
    screen = id;
    hideTip();
    AU.playMusic(id === 'game' && game ? (game.L.musica !== undefined ? game.L.musica : game.li) : 'menu');
    if (id !== 'game') AU.setIntensity(0);
    if (id === 'levels') buildLevels();
    if (id === 'almanac') buildAlmanac(almTab);
    if (id === 'game') requestAnimationFrame(resize);
  }
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => show(b.dataset.go)));

  // ------------------------------- Toasts --------------------------------
  // En el celular caben dos avisos a la vez (tapaban el mapa y la tienda): los demás esperan en
  // `colaToast` (los más viejos se descartan), duran menos y se cierran con un toque.
  let colaToast = [];
  function toast(html, cls, icon, dur) {
    const box = $('#toasts');
    if (movil.on) {
      if (box.querySelectorAll('.toast:not(.out)').length >= (movil.vert ? 1 : 2)) { colaToast.push([html, cls, icon, dur]); if (colaToast.length > 4) colaToast.shift(); return; }
      dur = Math.min(dur || 4200, 4500);
    }
    while (box.children.length >= 4) box.firstChild.remove();
    const t = el(`<div class="toast ${cls || ''}">${icon ? '<canvas width="84" height="84"></canvas>' : ''}<div>${html}</div></div>`);
    if (icon) { const c = t.querySelector('canvas'); if (icon.enemy) enemyIcon(c, icon.enemy); else towerIcon(c, icon.tower); }
    box.appendChild(t);
    let fuera = false;
    const quita = () => {
      if (fuera) return; fuera = true;
      t.classList.add('out');
      setTimeout(() => { t.remove(); if (colaToast.length && movil.on) toast(...colaToast.shift()); }, 450);
    };
    t.addEventListener('click', quita);
    setTimeout(quita, dur || 4200);
  }

  // -------------------------------- Modal --------------------------------
  function modal(html, buttons) {
    const box = $('#modal-box');
    box.className = 'modal-box';   // sin las clases de un modal anterior (pactos, héroes)
    box.innerHTML = html + '<div class="acts"></div>';
    const acts = box.querySelector('.acts');
    for (const b of buttons) {
      const btn = el(`<button class="btn ${b.cls || ''}">${b.label}</button>`);
      btn.addEventListener('click', () => { closeModal(); b.fn && b.fn(); });
      acts.appendChild(btn);
    }
    $('#modal').classList.remove('hidden');
    ui.modal = true;
  }
  function closeModal() { $('#modal').classList.add('hidden'); ui.modal = false; }

  // ------------------------------- Tooltip -------------------------------
  const tip = $('#tooltip');
  function showTip(html, x, y) {
    if (ui.tactil) return;   // un toque también manda mousemove, y el globo quedaba pegado tapando el mapa
    tip.innerHTML = html; tip.classList.remove('hidden');
    const r = tip.getBoundingClientRect();
    let tx = x - r.width - 14, ty = y - 10;
    if (tx < 8) tx = x + 16;
    if (ty + r.height > innerHeight - 8) ty = innerHeight - r.height - 8;
    tip.style.left = tx + 'px'; tip.style.top = Math.max(8, ty) + 'px';
  }
  function hideTip() { tip.classList.add('hidden'); }

  // ============================== MENÚ ===================================
  let demo = null, demoT = 0;
  const MR = Object.create(PD.Render); MR.bg = null; MR.bgKey = ''; MR.gates = null; MR.lastT = 0;
  const menuCv = $('#menu-bg'), menuCtx = menuCv.getContext('2d');
  menuCv.width = 1000; menuCv.height = 640;
  menuCv.style.objectFit = 'cover';
  function initDemo() {
    demo = new PD.Game(0);
    demo.lives = 1e12; demo.money = 1e12;
    const plan = [['espinas', [2, 0]], ['escarcha', [0, 2]], ['voltaico', [3, 0]], ['dragon', [2, 1]], ['prisma', [0, 2]], ['vigia', [2, 2]], ['colmena', [3, 0]], ['mortero', [0, 3]], ['espinas', [0, 3]], ['sembrador', [2, 0]]];
    const cands = [];
    for (let x = 40; x < 980; x += 30) for (let y = 40; y < 620; y += 30) cands.push([x, y]);
    for (let i = cands.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cands[i], cands[j]] = [cands[j], cands[i]]; }
    let ci = 0;
    for (const [type, tiers] of plan) {
      while (ci < cands.length) {
        const [x, y] = cands[ci++];
        let near = false;
        for (const s of demo.paths[0].segs) if (PD.distSeg(x, y, s.ax, s.ay, s.bx, s.by) < 70) near = true;
        if (near && demo.canPlace(type, x, y)) {
          const t = demo.place(type, x, y);
          for (let p = 0; p < 2; p++) for (let k = 0; k < tiers[p]; k++) demo.upgrade(t, p);
          break;
        }
      }
    }
  }
  const DEMO_TYPES = ['brote', 'veloz', 'robusto', 'alado', 'escudero', 'musgo', 'chaman', 'enjambre', 'blindado', 'divisor', 'sombra'];
  function demoFrame(dt) {
    if (!demo) initDemo();
    demoT -= dt;
    if (demoT <= 0) { demoT = 0.45; demo.spawn(DEMO_TYPES[Math.floor(Math.random() * DEMO_TYPES.length)], 0, 0, 7); }
    demo.update(dt);
    demo.events.length = 0;
    MR.frame(menuCtx, demo, {});
  }
  $('#btn-play').addEventListener('click', () => show('levels'));
  // «← Juegos»: el enlace que pone conexion.js (queda tapado por el juego, así que se pulsa por código).
  document.querySelectorAll('.pd-volver').forEach(b => {
    if (!EMBEBIDO) { b.hidden = true; return; }
    b.addEventListener('click', () => { const a = document.querySelector('.club-volver'); if (a) a.click(); });
  });
  $('#btn-almanac').addEventListener('click', () => show('almanac'));
  $('#btn-help').addEventListener('click', () => show('help'));

  // ============================== NIVELES ================================
  function buildLevels() {
    const grid = $('#level-grid');
    grid.innerHTML = '';
    // los mundos vivos van primero para quien ya puede jugarlos; al final, para quien empieza
    const orden = PD.LEVELS.map((L, li) => li), cinco = orden.slice(FILA);
    if (cinco.length && !bloqueado(cinco[0])) orden.unshift(...orden.splice(FILA));
    orden.forEach(li => {
      const L = PD.nivel(li, PD.MOTOR_VE), prueba = enPrueba(li);   // los números de hoy (vidas, flotas…), no los del estreno
      if (li === FILA) {
        const quedan = cinco.filter(enPrueba).length;
        grid.appendChild(el(`<div class="lvl-sep era3 era5"><b>Quinta Era · Los Mundos Vivos</b> · mapas que se mueven y que <b>tocas mientras juegas</b>: un tren, calles que cambian, carruseles, estaciones y bloques sorpresa. ${quedan ? '<b>Un mundo nuevo cada semana</b>' + (admin ? ' · los que aún no abren, solo para administradores' : '') : 'Cinco mundos con jefe, defensa y atacantes propios'} · basta la ronda ${PD.UNLOCK_ROUND} de ${PD.LEVELS[L.pide].name} · ${MONEDA} 100 por ronda</div>`));
      }
      if (li === 0 && orden[0] !== 0) grid.appendChild(el('<div class="lvl-sep"><b>Primera Era</b> · los cinco reinos del comienzo</div>'));
      if (li === PUB) {
        const quedan = PD.LEVELS.filter((L, i) => enPrueba(i) && !L.era).length;
        grid.appendChild(el(`<div class="lvl-sep"><b>Segunda Era</b> · ${quedan ? 'un reino nuevo cada día; cada uno se desbloquea llegando a la ronda ' + PD.UNLOCK_ROUND + ' del anterior: ' + MONEDA + ' 100 por ronda en cada uno' + (admin ? ' · los que aún no abren, solo para administradores y sin récords' : '') : 'cinco reinos más, con jefes, defensas y héroes nuevos: ' + MONEDA + ' 100 por ronda en cada uno'}</div>`));
      }
      if (L.era === 4 && PD.LEVELS[li - 1].era !== 4) {
        const quedan = PD.LEVELS.filter((L, i) => enPrueba(i) && L.era === 4).length;
        grid.appendChild(el(`<div class="lvl-sep era3 era4"><b>Cuarta Era · La Era de los Titanes</b> · <b>cinco héroes nuevos</b> para elegir, una <b>defensa nueva</b> por reino, <b>jefes</b> nunca vistos y, desde la ronda 60, <b>eventos de titanes</b> más seguidos y con más enemigos grandes. ${quedan ? 'Un reino nuevo cada día desde el 1 de noviembre' + (admin ? ' · los que aún no abren, solo para administradores' : '') : 'La prueba final'} · ${MONEDA} 100 por ronda</div>`));
      }
      if (L.era === 3 && PD.LEVELS[li - 1].era !== 3) {
        const quedan = PD.LEVELS.filter((L, i) => enPrueba(i) && L.era === 3).length;
        grid.appendChild(el(`<div class="lvl-sep era3"><b>Tercera Era · La Era del Caos</b> · más difícil: <b>pactos</b> cada diez rondas, <b>eventos</b> que cambian la ronda, el <b>Poder del Reino</b> y el <b>héroe que elijas</b>. ${quedan ? 'Un reino nuevo cada día desde el 27 de octubre' + (admin ? ' · los que aún no abren, solo para administradores' : '') : 'Cinco reinos de pesadilla'} · ${MONEDA} 100 por ronda</div>`));
      }
      // todos los reinos piden la ronda 50 del anterior (los de la segunda y la tercera era
      // también: antes bastaba con que llegara su día)
      const locked = prueba ? !admin : bloqueado(li);
      const best = prueba ? 0 : save.best[li] || 0;
      const run = save.runs[li];
      const clasicas = PD.towersFor(li).filter(id => !PD.TOWERS[id].hero && PD.TOWERS[id].realm === undefined).length;
      const card = el(`<div class="lvl-card ${locked ? 'locked' : ''} ${prueba ? 'pronto' : ''}">
        <canvas width="500" height="320"></canvas>
        ${prueba && locked ? `<div class="lock"><div class="padlock">⏳</div>PRÓXIMAMENTE<br><small>Se abre ${cuandoAbre(li)}</small></div>`
          : locked ? `<div class="lock"><div class="padlock">🔒</div>Completa la ronda ${PD.UNLOCK_ROUND} de<br>${PD.LEVELS[L.pide !== undefined ? L.pide : li - 1].name}</div>` : ''}
        ${prueba && !locked ? `<div class="lc-prueba">EN PRUEBAS · solo admins · se abre ${cuandoAbre(li)}</div>` : segunda(li) && L.abre === PD.diaChile() ? '<div class="lc-prueba">¡NUEVO HOY!</div>' : L.era === 5 && (Date.parse(PD.diaChile()) - Date.parse(L.abre)) / 864e5 < 7 ? '<div class="lc-prueba">¡NUEVO ESTA SEMANA!</div>' : ''}
        <div class="lc-body">
          <h3><span class="num">${li + 1}</span>${L.name}</h3>
          <p>${L.subtitle}</p>
          ${L.era >= 3 ? `<div class="lc-new">${L.mundo ? `<span class="ley" title="${PD.MUNDOS[L.mundo].desc}">${PD.MUNDOS[L.mundo].icon} ${PD.MUNDOS[L.mundo].name} · 👆 ${PD.MUNDOS[L.mundo].toque}</span>` : ''}${L.era >= 4 ? realmTowers(li).map(id => `<span title="${PD.TOWERS[id].desc}"><canvas width="44" height="44" data-t="${id}"></canvas>${PD.TOWERS[id].name}</span>`).join('') : ''}${L.ley ? `<span class="ley" title="${PD.LEYES[L.ley].desc}">${PD.LEYES[L.ley].icon} ${PD.LEYES[L.ley].name} · ${PD.LEYES[L.ley].meta}</span>` : ''}${L.poder ? `<span class="poder" title="${PD.PODERES[L.poder].desc}">${PD.PODERES[L.poder].icon} ${PD.PODERES[L.poder].name}</span>` : ''}<span class="hero" title="Elige uno de los ${cuantosHeroes(li)} héroes (uno por partida).">♛ Héroe a elección${L.era === 4 ? ' (5 nuevos)' : ''}</span>${(N => `${N.pactoPrecio ? `<span title="Cada pacto aceptado da +${Math.round(N.pactoPrecio * 100)}% de vida a los enemigos, y se suma.">⚖ Pactos con precio</span>` : ''}${N.vidaTarde ? `<span title="Desde la ronda ${N.vidaTarde.desde} los enemigos se endurecen hasta tener x${N.vidaTarde.x} de vida en la ${N.vidaTarde.hasta}. Guardar oro no basta: hay que construir para el final.">💀 x${String(N.vidaTarde.x).replace('.', ',')} de vida al final</span>` : ''}`)(PD.nivel(li, PD.MOTOR_VE))}<span title="${L.eventos.map(id => PD.EVENTOS[id].name).join(' · ')}">${L.eventos.map(id => PD.EVENTOS[id].icon).join(' ')} Eventos</span>${L.eventosTarde ? `<span class="ley" title="Desde la ronda 60: ${L.eventosTarde.map(id => PD.EVENTOS[id].name).join(' · ')}">${L.eventosTarde.map(id => PD.EVENTOS[id].icon).join(' ')} Eventos de titanes (R60+)</span>` : ''}${L.flota ? `<span class="ley" title="Desde la ronda ${L.flota.desde}, cada ronda que no es de jefe trae una FLOTA de los grandes más altos de la escalera, cada vez más grande (hasta ${L.flota.max}). Pagan un cuarto del oro.">🛸 Flotas de grandes (R${L.flota.desde}+)</span>` : ''}</div>`
            : `<div class="lc-new">${realmTowers(li).concat(PD.heroOf(li) ? [PD.heroOf(li)] : []).map(id => `<span class="${PD.TOWERS[id].hero ? 'hero' : ''}" title="${PD.TOWERS[id].desc}"><canvas width="44" height="44" data-t="${id}"></canvas>${PD.TOWERS[id].hero ? '♛ ' : ''}${PD.TOWERS[id].name}</span>`).join('')}</div>`}
          ${(T => T ? `<div class="lc-menos" title="${PD.TOWER_ORDER.filter(id => !PD.TOWERS[id].hero && PD.TOWERS[id].realm === undefined && T.indexOf(id) < 0).map(id => PD.TOWERS[id].name).join(', ')}">Solo ${clasicas} de las 12 defensas clásicas y ${T.filter(id => PD.TOWERS[id].realm !== undefined && (L.era >= 3 || PD.TOWERS[id].realm < PUB)).length} de las ${PD.TOWER_ORDER.filter(id => !PD.TOWERS[id].hero && PD.TOWERS[id].realm !== undefined && PD.TOWERS[id].realm <= (L.era >= 3 ? li : PUB - 1)).length} de reino</div>` : '')(PD.nivel(li, PD.MOTOR_VE).torres)}
          <div class="meta">
            <span class="stars">${'★'.repeat(L.stars)}${'☆'.repeat(5 - L.stars)}</span>
            <span>❤ ${L.lives}</span><span>${MONEDA} ${L.cash}</span>
            ${prueba ? '<span>Jefe: <b>' + PD.ENEMIES[L.boss].name + '</b></span>' : `<span>Récord: <b>${best}</b>/100</span>
            <span class="medals"><span class="medal m50 ${best >= 50 ? 'got' : ''}">R50</span><span class="medal m100 ${best >= 100 ? 'got' : ''}">🏆 R100</span></span>`}
          </div>
          ${EN_LA_NUBE && !prueba ? `<div class="lc-coins" title="Cada ronda nueva de tu récord paga ${monedasRonda(li)} monedas de Juegos, una sola vez.">${MONEDA} ${monedasRonda(li)} por ronda · ${nube[li] === null ? '…' : fmt(Math.min(100, nube[li]) * monedasRonda(li))} de ${fmt(100 * monedasRonda(li))} ganadas</div>` : ''}
          <div class="lc-actions"></div>
        </div></div>`);
      card.querySelector('canvas').getContext('2d').drawImage(PD.levelThumb(li, 500, 320), 0, 0);
      card.querySelectorAll('canvas[data-t]').forEach(c => towerIcon(c, c.dataset.t, [0, 0]));
      const acts = card.querySelector('.lc-actions');
      if (EN_LA_NUBE && !prueba) {
        const rb = el(`<button class="btn small ghost pd-rank ${verTabla === li ? 'on' : ''}" title="Ver la clasificación de este reino">🏆 Clasificación</button>`);
        rb.addEventListener('click', () => { escuchaTabla(li); buildLevels(); });
        acts.appendChild(rb);
      }
      if (!locked) {
        if (run) {
          const b = el(`<button class="btn go">Continuar · Ronda ${Math.min(100, run.snap.round + 1)}</button>`);
          b.addEventListener('click', () => startGame(li, run));
          acts.appendChild(b);
        }
        const nb = el(`<button class="btn ${run ? '' : 'gold'}">Nueva partida</button>`);
        nb.addEventListener('click', () => {
          if (run) modal('<h2>¿Nueva partida?</h2><p>Se perderá la partida guardada de este reino.</p>', [
            { label: 'Empezar de nuevo', cls: 'gold', fn: () => { delete save.runs[li]; writeSave(); startGame(li, null); } }, { label: 'Cancelar' }]);
          else startGame(li, null);
        });
        acts.appendChild(nb);
      }
      grid.appendChild(card);
    });
  }

  // ============================= ALMANAQUE ===============================
  let almTab = 'towers';
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
    almTab = t.dataset.tab; buildAlmanac(almTab);
  }));
  function enemyBadges(d) {
    const b = [];
    if (d.boss) b.push(['JEFE', 'b-boss']);
    if (d.camo) b.push(['Camuflado', 'b-camo']);
    if (d.flying) b.push(['Volador', 'b-fly']);
    if (d.armor) b.push(['Blindaje ' + d.armor, 'b-armor']);
    if (d.shield) b.push(['Escudo', 'b-shield']);
    if (d.regen) b.push(['Regenera', 'b-special']);
    if (d.heal) b.push(['Cura', 'b-special']);
    if (d.haste) b.push(['Acelera', 'b-special']);
    if (d.sabotage) b.push(['Sabotea', 'b-special']);
    if (d.burrow) b.push(['Se entierra', 'b-special']);
    if (d.phase) b.push(['Fase', 'b-special']);
    if (d.teleport || d.blink) b.push(['Teletransporte', 'b-special']);
    if (d.enrage) b.push(['Furia', 'b-special']);
    if (d.revive) b.push(['Renace', 'b-special']);
    if (d.deathFreeze) b.push(['Congela torres', 'b-special']);
    if (d.spawn) b.push(['Invoca', 'b-special']);
    if (d.children) b.push(['Se divide', 'b-special']);
    if (d.slowImmune) b.push(['Inmune a ralentizar', 'b-res']);
    if (d.hop) b.push(['Salta', 'b-special']);
    if (d.steal) b.push(['Roba oro', 'b-special']);
    if (d.fogAura) b.push(['Niebla', 'b-special']);
    if (d.heads || d.twins) b.push(['Se multiplica', 'b-special']);
    if (d.regenFuego) b.push(['Regenera sin fuego', 'b-special']);
    if (d.stone) b.push(['Se petrifica', 'b-special']);
    if (d.absorb) b.push(['Absorbe ' + (DTYPE[d.absorb] || d.absorb).toLowerCase(), 'b-res']);
    if (d.thunder) b.push(['Fulmina torres', 'b-special']);
    if (d.shellHits) b.push(['Caparazón', 'b-armor']);
    if (d.ink) b.push(['Ciega torres', 'b-special']);
    if (d.grab) b.push(['Atrapa torres', 'b-special']);
    if (d.adapt) b.push(['Se adapta', 'b-special']);
    if (d.shieldAura) b.push(['Da escudos', 'b-special']);
    if (d.cycle) b.push(['Inmunidad cambiante', 'b-res']);
    if (d.field) b.push(['Campo de fuerza', 'b-special']);
    if (d.cleanse) b.push(['Purifica', 'b-special']);
    if (d.ward) b.push(['Protege al morir', 'b-special']);
    if (d.silence) b.push(['Silencia habilidades', 'b-special']);
    if (d.rise) b.push(['Se levanta', 'b-special']);
    if (d.raise) b.push(['Levanta zombis', 'b-special']);
    if (d.intangible) b.push(['Intangible', 'b-res']);
    if (d.phylactery) b.push(['Filacterias', 'b-special']);
    if (d.deathSpores) b.push(['Esporas al morir', 'b-special']);
    if (d.root) b.push(['Echa raíces', 'b-special']);
    if (d.pollen) b.push(['Polen que cura', 'b-special']);
    if (d.infect) b.push(['Infecta torres', 'b-special']);
    if (d.mirror) b.push(['Se desdobla', 'b-special']);
    if (d.maxHit) b.push(['Coraza de cristal', 'b-res']);
    if (d.swap || d.ilusion) b.push(['Ilusiones', 'b-special']);
    if (d.frontShield) b.push(['Escudo frontal', 'b-armor']);
    if (d.gust) b.push(['Vendaval', 'b-special']);
    if (d.drain) b.push(['Chupa oro', 'b-special']);
    if (d.taunt) b.push(['Provoca', 'b-special']);
    if (d.pumpkins) b.push(['Apaga torres', 'b-special']);
    if (d.charge) b.push(['Embiste', 'b-special']);
    if (d.esquiva || d.formas) b.push(['Esquiva', 'b-res']);
    if (d.falange) b.push(['Falange', 'b-armor']);
    if (d.formas) b.push(['Cambia de forma', 'b-special']);
    if (d.perla || d.rebobina) b.push(['Se cura', 'b-special']);
    if (d.sorpresa) b.push(['Caja sorpresa', 'b-special']);
    if (d.malabares) b.push(['Malabares', 'b-res']);
    if (d.barajar) b.push(['Baraja torres', 'b-special']);
    if (d.gran) b.push(['Gran Función', 'b-special']);
    if (d.contra) b.push(['Contrahechizo', 'b-special']);
    if (d.roba) b.push(['Roba el saber', 'b-special']);
    if (d.capitulos) b.push(['Da escudos', 'b-special']);
    if (d.clona) b.push(['Se clona', 'b-special']);
    if (d.abduce) b.push(['Abduce', 'b-special']);
    if (d.fragmenta) b.push(['Se parte', 'b-special']);
    if (d.pozo) b.push(['Pozos gravitatorios', 'b-special']);
    if (d.desvia) b.push(['Desvía proyectiles', 'b-res']);
    if (d.cuerda) b.push(['Acelera solo', 'b-special']);
    if (d.pesado) b.push(['Retrasa torres', 'b-special']);
    if (d.sinTiempo) b.push(['Fuera del tiempo', 'b-res']);
    if (d.rebobina) b.push(['Rebobina', 'b-special']);
    if (d.paradoja) b.push(['Paradoja', 'b-special']);
    // los de la quinta era
    for (const [k, txt, cls] of [['mordidas', 'Corre al morderlo'], ['regalo', 'Suelta regalos'], ['guardia', 'En guardia', 'b-armor'], ['carbon', 'Tira carbón'], ['racha', 'Toma vuelo'], ['pinta', 'Pinta torres'],
      ['sonido', 'Borra proyectiles', 'b-res'], ['cuenta', 'Cuenta atrás'], ['funde', 'Se pega con otros'], ['giro', 'Escudo giratorio', 'b-armor'], ['charco', 'Charco que cura'], ['pisos', 'Tres pisos', 'b-res'], ['muda', 'Se transforma'],
      ['bola', 'Se hace bola', 'b-armor'], ['crece', 'Crece'], ['ciclo4', 'Cuatro estaciones'], ['pocos', 'Acelera si quedan pocos'], ['glitch', 'Da saltos'], ['come', 'Come y crece'], ['fases', 'Tres fases']]) if (d[k]) b.push([txt, cls || 'b-special']);
    if (d.resist) for (const k in d.resist) {
      const v = d.resist[k];
      b.push([(v === 0 ? 'Inmune ' : v < 1 ? 'Resiste ' : 'Débil ') + (DTYPE[k] || k).toLowerCase(), v > 1 ? 'b-special' : 'b-res']);
    }
    return b.map(x => `<span class="badge ${x[1]}">${x[0]}</span>`).join('');
  }
  function buildAlmanac(tab) {
    const box = $('#alm-content');
    box.innerHTML = '';
    if (tab === 'caos') {
      // de la tercera era en adelante: pactos, eventos y poderes de cada reino
      const era3 = PD.LEVELS.map((L, li) => [L, li]).filter(([L]) => L.era >= 3);
      box.appendChild(el('<div class="alm-sec">👆 Los Mundos Vivos</div>'));
      box.appendChild(el('<p class="alm-nota">En la Quinta Era el mapa se mueve y se TOCA: en cada mundo hay algo que puedes usar con un clic (o con el dedo) mientras dura la ronda.</p>'));
      for (const [L] of era3) { const U = PD.MUNDOS[L.mundo]; if (U) box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${U.icon}</span><div><h4>${U.name}</h4><div class="sub">${L.name} · ${U.toque}</div></div></div><p>${U.desc}</p></div>`)); }
      for (const E of PD.ESTACIONES) box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${E.icon}</span><div><h4>${E.name}</h4><div class="sub">Valle de las Cuatro Estaciones</div></div></div><p>${E.desc}</p></div>`));
      box.appendChild(el('<div class="alm-sec">⚖ Leyes de los reinos</div>'));
      box.appendChild(el('<p class="alm-nota">Cada reino de la Tercera Era tiene su propia ley, que dura toda la partida y decide la forma de ganarlo: lo que funciona en uno no sirve en otro.</p>'));
      for (const [L] of era3) { const Y = PD.LEYES[L.ley]; if (Y) box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${Y.icon}</span><div><h4>${Y.name}</h4><div class="sub">${L.name} · ${Y.meta}</div></div></div><p>${Y.desc}</p></div>`)); }
      box.appendChild(el('<div class="alm-sec">📜 Pactos</div>'));
      box.appendChild(el('<p class="alm-nota">En la Tercera Era, antes de la primera ronda y cada diez rondas se ofrecen tres de estos pactos: tomas uno (o ninguno) y su ventaja y su carga duran toda la partida. No se repiten. Desde el Jardín de Esporas, además, cada pacto aceptado da +12% de vida a los enemigos (en los Mundos Vivos, entre +6% y +8%), y se suma: elige pocos y bien.</p>'));
      for (const P of PD.PACTOS) box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${P.icon}</span><div><h4>${P.name}</h4><div class="sub" style="color:#7affb0">✔ ${P.bueno}</div><div class="sub" style="color:#ff8a8a">✘ ${P.malo}</div></div></div></div>`));
      box.appendChild(el('<div class="alm-sec">⚡ Eventos</div>'));
      box.appendChild(el('<p class="alm-nota">Una ronda de cada cinco (la 8, la 13, … la 98) trae un evento. En la Cuarta Era, desde la ronda 60 llegan los <b>eventos de titanes</b> (los marcados con ★), en las rondas que acaban en 2, 5 y 8. La vista previa lo anuncia antes, para que prepares la defensa.</p>'));
      for (const id in PD.EVENTOS) {
        const E = PD.EVENTOS[id], donde = era3.filter(([L]) => L.eventos.includes(id) || (L.eventosTarde || []).includes(id)).map(([L]) => L.short).join(' · ');
        if (E.tarde) { box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${E.icon}</span><div><h4>★ ${E.name}</h4><div class="sub">Desde la ronda 60 · ${donde}</div></div></div><p>${E.desc}</p></div>`)); continue; }
        box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${E.icon}</span><div><h4>${E.name}</h4><div class="sub">${donde}</div></div></div><p>${E.desc}</p></div>`));
      }
      box.appendChild(el('<div class="alm-sec">✨ Poderes del Reino</div>'));
      box.appendChild(el(`<p class="alm-nota">Se cargan eliminando enemigos (${PD.ENERGIA_MAX} de energía; los grandes y los jefes dan más) y se lanzan durante una ronda donde quieras, con el botón de abajo a la izquierda o la tecla V. Su daño crece con la ronda.</p>`));
      for (const [L] of era3) { const P = PD.PODERES[L.poder]; box.appendChild(el(`<div class="alm-card"><div class="alm-head"><span class="alm-ico">${P.icon}</span><div><h4>${P.name}</h4><div class="sub">${L.name}</div></div></div><p>${P.desc}</p></div>`)); }
      return;
    }
    if (tab === 'towers') {
      for (const id of PD.TOWER_ORDER) {
        const d = PD.TOWERS[id], b = d.base;
        const stats = [];
        if (b.dmg !== undefined) stats.push('Daño ' + b.dmg);
        if (b.dps) stats.push(b.dps + ' daño/s');
        if (b.droneDmg) stats.push(b.drones + ' drones · ' + b.droneDmg + ' daño');
        if (b.mineDmg) stats.push('Minas de ' + b.mineDmg);
        if (b.range) stats.push(b.range > 5000 ? 'Alcance global' : 'Alcance ' + b.range);
        if (b.dtype) stats.push(DTYPE[b.dtype]);
        if (b.income) stats.push('+' + b.income + ' oro/ronda');
        if (b.golems) stats.push(b.golems + ' gólems');
        if (b.maxWalls) stats.push(b.maxWalls + ' murallas');
        if (b.blades) stats.push(b.blades + ' guadañas');
        if (d.kind === 'beacon') stats.push('Revela camuflados');
        if (b.ability && d.hero) stats.push('Habilidad: ' + PD.ABILITIES[b.ability].name);
        if (b.pct) stats.push(Math.round(b.pct * 1000) / 10 + '% de la vida/s');
        const pronto = d.realm !== undefined && enPrueba(d.realm) ? ' <span class="badge b-camo">Próximamente</span>' : '';
        const where = (d.hero ? `<span class="badge b-boss">♛ ${d.era4 ? 'Héroe de la Cuarta Era (a elección en los reinos 16–20)' : 'Héroe de ' + PD.LEVELS[d.realm].name} · uno por partida</span>`
          : d.realm === undefined ? '' : `<span class="badge b-special">Nueva en ${PD.LEVELS[d.realm].name}</span>`) + pronto;
        const card = el(`<div class="alm-card">
          <div class="alm-head"><canvas width="128" height="128"></canvas><div><h4>${d.name}</h4><div class="sub"><span style="color:var(--gold);font-weight:800">${fmt(d.cost)} oro</span> · ${stats.join(' · ')}</div>${where}</div></div>
          <p>${d.desc}</p>
          <div class="up-table">${d.paths.map((P, pi) => `<div class="up-col p${pi + 1}"><h5>${P.name}</h5>${P.ups.map((u, i) => `<div class="up-row"><b>${i + 1}. ${u.name} · ${fmt(u.cost)}</b><span>${u.desc}</span></div>`).join('')}</div>`).join('')}</div>
        </div>`);
        towerIcon(card.querySelector('canvas'), id, [0, 0]);
        box.appendChild(card);
      }
      return;
    }
    // atacantes agrupados por reino
    const where = {};
    PD.LEVELS.forEach((L, li) => {
      for (const [id, intro] of L.pool) (where[id] = where[id] || []).push(L.short + ' (R' + intro + ')');
      (where[L.boss] = where[L.boss] || []).push(L.short + ' (R25, 50, 75, 100)');
    });
    const parentOf = {};
    for (const id in PD.ENEMIES) { const d = PD.ENEMIES[id]; if (d.children) for (const [c] of d.children) parentOf[c] = d.name; }
    const sections = [
      ['Atacantes comunes', ['brote', 'veloz', 'robusto', 'alado', 'escudero', 'sombra', 'blindado', 'divisor', 'gelatinita', 'portador', 'titan']],
      ['Los grandes · rondas altas', ['fortaleza', 'ciudadela', 'leviatan', 'zepelin', 'dirigible', 'celeste', 'arca']],
      ['Reino 1 · Prado Esmeralda', ['musgo', 'chaman', 'enjambre']],
      ['Reino 2 · Dunas de Ámbar', ['excavador', 'escorpion', 'espejismo']],
      ['Reino 3 · Glaciar Cristal', ['golem', 'cristal', 'yeti']],
      ['Reino 4 · Caldera Volcánica', ['salamandra', 'magma', 'brasa', 'heraldo', 'ave']],
      ['Reino 5 · Nexo del Vacío', ['espectro', 'saboteador', 'magnetita', 'fractal', 'fractal2', 'fractal3', 'colosoVacio']],
      ['Jefes', ['reyEscarabajo', 'gusano', 'coloso', 'fenix', 'devorador']],
      ['Reino 6 · Pantano Sombrío', ['sapo', 'duende', 'bruma', 'cabezaHidra'], 5],
      ['Reino 7 · Cumbres Tormentosas', ['gargola', 'tormentoso'], 6],
      ['Reino 8 · Fosa Abisal', ['cangrejo', 'pulpo'], 7],
      ['Reino 9 · Ciudadela de Engranajes', ['automata', 'reparador'], 8],
      ['Reino 10 · Trono del Eclipse', ['purificador', 'martir', 'solGemelo', 'lunaGemela'], 9],
      ['Jefes de la Segunda Era', ['hidra', 'reyTrueno', 'kraken', 'mecatitan', 'eclipse'], 9],
      ['Reino 11 · Necrópolis Olvidada', ['esqueleto', 'nigromante', 'alma', 'filacteria'], 10],
      ['Reino 12 · Jardín de Esporas', ['seta', 'enredadera', 'polinizador'], 11],
      ['Reino 13 · Laberinto de Espejos', ['reflejo', 'prismaVivo', 'ilusion'], 12],
      ['Reino 14 · Archipiélago Celeste', ['templario', 'jinete', 'pirata', 'galeon'], 13],
      ['Reino 15 · La Noche Eterna', ['calabaza', 'semilla', 'murcielago', 'espantapajaros'], 14],
      ['Jefes de la Tercera Era', ['liche', 'reinaMicelio', 'reinaEspejos', 'tifon', 'jineteSinCabeza'], 14],
      ['Los más grandes · Cuarta Era (R90+)', ['colosoTitan', 'nodriza'], 15],
      ['Reino 16 · Templo de Jade', ['monje', 'terracota', 'cometa'], 15],
      ['Reino 17 · Circo de las Sombras', ['payaso', 'acrobata', 'malabarista'], 16],
      ['Reino 18 · Biblioteca Infinita', ['libro', 'pagina', 'origami', 'erudito'], 17],
      ['Reino 19 · Cinturón Estelar', ['marciano', 'ovni', 'meteorito'], 18],
      ['Reino 20 · El Corazón del Tiempo', ['cuerda', 'ecoTiempo', 'guardianReloj'], 19],
      ['Jefes de la Cuarta Era', ['emperadorDragon', 'reyCirco', 'codice', 'vortex', 'aion'], 19],
      ['Mundo 21 · Expreso de Navidad', ['galleta', 'duendeRegalo', 'cascanueces', 'krampus'], 20],
      ['Mundo 22 · Ciudad Neón', ['patineta', 'grafitero', 'altavoz', 'djMedianoche'], 21],
      ['Mundo 23 · Reino de Caramelo', ['gomita', 'piruleta', 'chocolatin', 'majestadPastel'], 22],
      ['Mundo 24 · Valle de las Cuatro Estaciones', ['oruga', 'mariposa', 'erizo', 'munecoNieve', 'ciervoEterno'], 23],
      ['Mundo 25 · El Cartucho Perdido', ['invasor', 'fantasmin', 'serpiente', 'jefeFinal'], 24]
    ];
    for (const [title, ids, li] of sections) {
      box.appendChild(el(`<div class="alm-sec">${title}${li !== undefined && enPrueba(li) ? ' · próximamente' : ''}</div>`));
      for (const id of ids) {
        const d = PD.ENEMIES[id];
        const appear = where[id] ? 'Aparece en: ' + where[id].join(' · ') : (parentOf[id] ? 'Surge de: ' + parentOf[id] : '');
        const card = el(`<div class="alm-card">
          <div class="alm-head"><canvas width="128" height="128"></canvas><div><h4>${d.name}</h4><div class="sub">${d.boss ? 'Vida base' : 'Vida'} ${fmt(d.hp)}${d.shield ? ' + escudo ' + d.shield : ''} · Velocidad ${d.speed} · Fuga ${d.boss ? 'enorme' : '−' + d._leak + ' ❤'}</div></div></div>
          <div class="badges">${enemyBadges(d)}</div>
          <p>${d.desc}</p>
          <div class="sub" style="font-size:12px;color:var(--muted)">${appear}</div>
        </div>`);
        enemyIcon(card.querySelector('canvas'), id);
        box.appendChild(card);
      }
    }
  }

  // =============================== JUEGO =================================
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const ponCursor = () => cv.classList.toggle('cur-grande', save.settings.cursor !== 'clasico');
  ponCursor();
  function resize() {
    if (screen !== 'game') return;
    acomodaMovil();
    const st = $('#stage').getBoundingClientRect();
    const pad = movil.on ? 1 : 10;
    const sc = Math.max(0.1, Math.min((st.width - pad * 2) / W, (st.height - pad * 2) / H));
    const cw = Math.floor(W * sc), ch = Math.floor(H * sc);
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    ui.lw = W / Math.max(1, cw);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(cw * dpr)); cv.height = Math.max(1, Math.round(ch * dpr));
  }
  window.addEventListener('resize', resize);

  function startGame(li, run) {
    if (!puedeJugar(li)) { show('levels'); return; }
    closeModal();
    if (run && !(run.snap && run.pr)) run = null;
    rec = new PR.Grabadora(li, CUENTA, run ? JSON.parse(JSON.stringify(run)) : null);
    game = rec.game;
    game.sounds = [];
    PD.Render.lastT = 0; ui.vt = 0;
    escuchaTabla(li);
    ui.selected = null; ui.placing = null; ui.fantasma = false; ui.paused = false; ui.autoT = -1;
    PD.Render.bgKey = '';
    $('#h-level').textContent = `${li + 1}. ${game.L.name}`;
    $('#toasts').innerHTML = ''; colaToast = [];
    show('game');
    if (movil.vert && !avisoGiro) { avisoGiro = true; toast('<b>↻ Gira el teléfono</b>En horizontal el mapa se ve mucho más grande.', 'good', null, 4000); }
    buildShop(); renderInfo(); renderColoca(); buildPreview(); updateHud(true);
    if (enPrueba(li)) toast(`<b>Reino en pruebas</b>Se abre a todos ${cuandoAbre(li)}. Hasta entonces, solo para administradores: esta partida no guarda récords ni paga monedas.`, 'boss', null, 6500);
    if (!run) {
      toast(`<b>${game.L.name}</b>${game.L.subtitle}<br>${ui.tactil || movil.on ? 'Toca un defensor de la tienda, arrástralo en el mapa, confírmalo con ✔ y pulsa ▶.' : 'Elige un defensor a la derecha, colócalo junto al camino y pulsa ▶.'}`, 'good', null, 6500);
      for (const id of realmTowers(li)) { const d = PD.TOWERS[id]; toast(`<b>Nueva defensa: ${d.name}</b>${d.desc}`, 'special', { tower: id }, 8000); }
      const hid = PD.heroOf(li);
      if (hid) toast(`<b>♛ Héroe del reino: ${PD.TOWERS[hid].name}</b>Uno por partida y muy caro, pero único. Está arriba en la tienda (tecla H).`, 'special', { tower: hid }, 8000);
      if (game.era5) { const U = PD.MUNDOS[game.L.mundo]; toast(`<b>${U.icon} ${U.name}</b>${movil.on ? U.toque + ' mientras juegas. El detalle está en el Almanaque.' : U.desc}`, 'boss', null, movil.on ? 7000 : 12000); }
      if (game.era3) {
        const Y = PD.LEYES[game.L.ley];
        if (Y) toast(`<b>${Y.icon} ${Y.name}</b>${Y.desc}`, 'boss', null, 11000);
        toast(`<b>♛ Héroe a elección</b>En este reino puedes llamar a cualquiera de los ${cuantosHeroes(li)} héroes${game.L.era === 4 ? ' de la Cuarta Era' : ''} (uno por partida). Arriba en la tienda o con la tecla H.`, 'special', null, 8000);
        if (game.L.eventosTarde) toast(`<b>🗿 Eventos de titanes</b>Desde la ronda 60 los eventos son más duros y más seguidos: ${game.L.eventosTarde.map(id => PD.EVENTOS[id].icon + ' ' + PD.EVENTOS[id].name).join(', ')}.`, 'boss', null, 9000);
        const P = PD.PODERES[game.L.poder];
        if (P) toast(`<b>${P.icon} Poder del Reino: ${P.name}</b>${P.desc} Se carga eliminando enemigos; lánzalo con el botón de abajo a la izquierda o la tecla V.`, 'special', null, 9000);
      }
    }
    else toast(`<b>Partida reanudada</b>Ronda ${game.round + 1} de 100.`, 'good');
    construyePactos();
    if (game.pactoPendiente()) setTimeout(abrePacto, run ? 300 : 900);
  }

  // ---------------------- Tercera era: pactos y poder ----------------------
  // El pacto: tres cartas (ventaja y carga) o rechazarlas. Se elige antes de la ronda.
  function abrePacto() {
    if (!game || !game.pactoPendiente() || ui.modal) return;
    ui.autoT = -1;
    const ofs = game.ofertasPacto(), r = game.round;
    const carta = (P, i) => ({ label: `<span class="pc-ico">${P.icon}</span><span class="pc-txt"><b>${P.name}</b><span class="pc-b">✔ ${P.bueno}${P.oro ? ' (+' + fmt(P.oro(r)) + ' oro)' : ''}</span><span class="pc-m">✘ ${P.malo}</span></span>`, cls: 'pacto', fn: () => elige(i) });
    const elige = i => {
      if (!rec.pacto(i)) { sfx('error'); return; }
      guardaQuieto(); construyePactos(); updateHud(true); updateShop(); refreshInfo();
      sfx('upgradeMax');
    };
    modal(`<div class="big-ico">📜</div><h2>${r === 0 ? 'Un pacto para empezar' : 'Hora de un pacto'}</h2><p>${r === 0 ? 'Antes de la primera ronda' : 'Has resistido ' + r + ' rondas'}. Elige un pacto: cada uno trae una <b style="color:#7affb0">ventaja</b> y una <b style="color:#ff8a8a">carga</b> que duran toda la partida. También puedes rechazarlos.</p>${game.L.pactoPrecio ? `<p style="color:#ffb08a">⚖ En este reino cada pacto tiene un precio: los enemigos tienen <b>+${Math.round(game.L.pactoPrecio * 100)}% de vida por cada pacto</b> que hayas aceptado (llevas ${game.pactos.filter(p => p.id).length}).</p>` : ''}`,
      ofs.map(carta).concat([{ label: 'Rechazar los pactos', cls: 'ghost', fn: () => elige(3) }]));
    $('#modal-box').classList.add('pactos');
  }
  // los pactos tomados, arriba a la izquierda del mapa (con su explicación al pasar el ratón)
  function construyePactos() {
    const box = $('#pactos');
    box.innerHTML = '';
    if (!game || !game.era3) { box.hidden = true; return; }
    box.hidden = false;
    for (const p of game.pactos) {
      const P = p.id && PD.PACTOS.find(q => q.id === p.id);
      if (!P) continue;
      const b = el(`<span class="pt">${P.icon}</span>`);
      b.addEventListener('mousemove', ev => showTip(`<b>${P.name}</b><span style="color:#7affb0">✔ ${P.bueno}</span><br><span style="color:#ff8a8a">✘ ${P.malo}</span><br><span class="tc">Desde la ronda ${p.r + 1}</span>`, ev.clientX, ev.clientY));
      b.addEventListener('mouseleave', hideTip);
      box.appendChild(b);
    }
  }
  // el botón del Poder del Reino (se carga matando; luego se apunta en el mapa)
  let poderKey = '';
  function updatePoder() {
    const b = $('#poder');
    if (!game || !game.era3 || !game.L.poder) { b.hidden = true; poderKey = ''; return; }
    const P = PD.PODERES[game.L.poder];
    if (poderKey !== game.L.poder) {
      poderKey = game.L.poder;
      b.hidden = false;
      b.style.setProperty('--pc', P.color);
      b.innerHTML = `<div class="pw-fill"></div><span class="pw-ico">${P.icon}</span><span class="pw-k">V</span>`;
    }
    const f = Math.min(1, game.energia / PD.ENERGIA_MAX), listo = game.poderListo();
    b.querySelector('.pw-fill').style.height = (f * 100) + '%';
    b.classList.toggle('ready', listo);
    b.classList.toggle('sel', ui.placing === PODER);
  }
  function apuntaPoder() {
    if (!game || !game.era3) return;
    if (ui.placing === PODER) { setPlacing(null); return; }
    if (!game.poderListo()) { sfx('error'); toast(game.active ? `<b>${PD.PODERES[game.L.poder].name}</b>Aún se está cargando: elimina más enemigos (${Math.floor(game.energia)} / ${PD.ENERGIA_MAX}).` : `<b>${PD.PODERES[game.L.poder].name}</b>Se lanza durante una ronda.`, '', null, 2200); return; }
    setPlacing(PODER);
  }
  $('#poder').addEventListener('click', apuntaPoder);
  $('#poder').addEventListener('mousemove', ev => { if (!game || !game.L.poder) return; const P = PD.PODERES[game.L.poder]; showTip(`<b>${P.icon} ${P.name}</b>${P.desc}<br><span class="tc">Energía ${Math.floor(game.energia)} / ${PD.ENERGIA_MAX} · se carga eliminando enemigos · tecla V</span>`, ev.clientX, ev.clientY); });
  $('#poder').addEventListener('mouseleave', hideTip);
  // elegir héroe entre los diez (tercera era) o los cinco (cuarta)
  function eligeHeroe() {
    if (!game || game.hasHero() || ui.modal) return;
    const ids = PD.heroesOf(game.li, game.ve);
    if (ids.length === 1) { setPlacing(ui.placing === ids[0] ? null : ids[0]); return; }
    ui.paused = true;
    modal(`<h2>♛ Elige tu héroe</h2><p>Uno por partida. Cada uno trae su aura y su habilidad automática.</p><div class="heroes-pick"></div>`, [{ label: 'Cancelar', fn: () => { ui.paused = false; } }]);
    const box = $('#modal-box .heroes-pick');
    for (const id of ids) {
      const d = PD.TOWERS[id], c = game.towerCost(id);
      const it = el(`<button class="hp-it ${game.money < c ? 'poor' : ''}"><canvas width="88" height="88"></canvas><b>${d.name.split(',')[0]}</b><small>${PD.ABILITIES[d.base.ability].name} · ${fmt(c)}</small></button>`);
      towerIcon(it.querySelector('canvas'), id, [0, 0]);
      it.addEventListener('click', () => { closeModal(); ui.paused = false; setPlacing(id); });
      it.addEventListener('mousemove', ev => showTip(`<b>${d.name}</b><span class="tc">${fmt(c)} oro</span><br>${d.desc}`, ev.clientX, ev.clientY));
      it.addEventListener('mouseleave', hideTip);
      box.appendChild(it);
    }
    $('#modal-box').classList.add('heroes');
  }

  // ------------------------------ Tienda ---------------------------------
  function buildShop() {
    const shop = $('#shop');
    shop.innerHTML = '';
    const hid = PD.heroOf(game.li);
    if (!hid && PD.heroesOf(game.li, game.ve).length > 1) {
      const it = el(`<div class="shop-item hero" data-id="${HEROE}"><span class="nw">♛ HÉROE</span><span class="hk">H</span><canvas width="108" height="108"></canvas><div class="nm">A elección</div><div class="ct">Elegir</div></div>`);
      towerIcon(it.querySelector('canvas'), game.towers.find(t => t.def.hero) ? game.towers.find(t => t.def.hero).type : game.L.era === 4 ? 'heroetiempo' : 'heroeeclipse', [0, 0]);
      it.addEventListener('click', eligeHeroe);
      it.addEventListener('mousemove', ev => showTip(`<b>♛ Héroe a elección</b>En este reino puedes llamar a cualquiera de los ${cuantosHeroes(game.li)} héroes${game.L.era === 4 ? ' de la Cuarta Era' : ''}, uno por partida.<br><span class="tc">Tecla H.</span>`, ev.clientX, ev.clientY));
      it.addEventListener('mouseleave', hideTip);
      shop.appendChild(it);
    }
    if (hid) {
      const d = PD.TOWERS[hid];
      const it = el(`<div class="shop-item hero" data-id="${hid}"><span class="nw">♛ HÉROE</span><span class="hk">H</span><canvas width="108" height="108"></canvas><div class="nm">${d.name.split(',')[0]}</div><div class="ct">${fmt(d.cost)}</div></div>`);
      towerIcon(it.querySelector('canvas'), hid, [0, 0]);
      it.addEventListener('click', () => { if (!game.hasHero()) setPlacing(ui.placing === hid ? null : hid); });
      it.addEventListener('mousemove', ev => showTip(`<b>${d.name}</b><span class="tc">${fmt(d.cost)} oro</span> · Héroe (uno por partida)<br>${d.desc}<br><span class="tc">Puede subir sus dos caminos hasta el nivel 4 y uno de ellos al nivel 5.</span>`, ev.clientX, ev.clientY));
      it.addEventListener('mouseleave', hideTip);
      shop.appendChild(it);
    }
    {
      const it = el(`<div class="shop-item pinchos" data-id="${PINCHOS}"><span class="hk">K</span><canvas width="108" height="108"></canvas><div class="nm">Pinchos</div><div class="ct">${fmt(game.spikeCost())}</div></div>`);
      const c = it.querySelector('canvas').getContext('2d');
      c.save(); c.scale(108 / 34, 108 / 34); PD.drawSpikes(c, 17, 18, 1); c.restore();
      it.addEventListener('click', () => setPlacing(ui.placing === PINCHOS ? null : PINCHOS));
      it.addEventListener('mousemove', ev => showTip(`<b>Pinchos</b><span class="tc">${fmt(game.spikeCost())} oro</span> · Trampa<br>Un montón de ${PD.PINCHOS.puas} púas que se tira sobre el camino: cada enemigo de tierra que pasa encima recibe un golpe y gasta una púa (los grandes y los jefes reciben más daño, pero gastan más). Duran hasta gastarse. El daño y el precio suben con la ronda; hasta ${PD.PINCHOS.max} montones a la vez.<br><span class="tc">Tecla K · Mayús para tirar varios.</span>`, ev.clientX, ev.clientY));
      it.addEventListener('mouseleave', hideTip);
      shop.appendChild(it);
    }
    shopTowers(game.li, game.ve).forEach((id, i) => {
      const d = PD.TOWERS[id];
      const fresh = d.realm === game.li ? '<span class="nw">NUEVA</span>' : '';
      const it = el(`<div class="shop-item${fresh ? ' fresh' : ''}" data-id="${id}">${fresh}<span class="hk">${(HOTKEYS[i] || '').toUpperCase()}</span><canvas width="108" height="108"></canvas><div class="nm">${d.name}</div><div class="ct">${fmt(game.towerCost(id))}</div></div>`);
      towerIcon(it.querySelector('canvas'), id, [0, 0]);
      it.addEventListener('click', () => setPlacing(ui.placing === id ? null : id));
      it.addEventListener('mousemove', ev => showTip(`<b>${d.name}</b><span class="tc">${fmt(game.towerCost(id))} oro</span> · ${DTYPE[d.base.dtype] || 'Apoyo'}<br>${d.desc}`, ev.clientX, ev.clientY));
      it.addEventListener('mouseleave', hideTip);
      shop.appendChild(it);
    });
    updateShop();
  }
  function updateShop() {
    if (!game) return;
    document.querySelectorAll('.shop-item').forEach(it => {
      if (it.dataset.id === PINCHOS) {
        const c = game.spikeCost(), lleno = game.spikes.length >= PD.PINCHOS.max;
        it.classList.toggle('poor', game.money < c || lleno);
        it.classList.toggle('sel', ui.placing === PINCHOS);
        it.querySelector('.ct').textContent = lleno ? 'Máximo' : fmt(c);
        return;
      }
      if (it.dataset.id === HEROE) {
        const puesto = game.hasHero();
        it.classList.toggle('used', puesto);
        it.classList.toggle('sel', !!(ui.placing && PD.TOWERS[ui.placing] && PD.TOWERS[ui.placing].hero));
        it.querySelector('.ct').textContent = puesto ? 'En el mapa' : 'Elegir';
        return;
      }
      const d = PD.TOWERS[it.dataset.id], c = game.towerCost(it.dataset.id);
      it.classList.toggle('poor', game.money < c);
      it.classList.toggle('sel', ui.placing === it.dataset.id);
      it.querySelector('.ct').textContent = fmt(c);
      if (d.hero) {
        const puesto = game.hasHero();
        it.classList.toggle('used', puesto);
        it.querySelector('.ct').textContent = puesto ? 'En el mapa' : fmt(c);
      }
    });
  }
  function setPlacing(id) {
    ui.placing = id;
    if (id) { ui.selected = null; renderInfo(); }
    // con el dedo, lo elegido aparece en el mapa como fantasma y espera ✔ (ver «Celular»)
    ui.fantasma = !!(id && ui.tactil && game);
    if (ui.fantasma) ui.mouse = puntoInicial(id);
    else if (!id && ui.tactil) ui.mouse = null;
    renderColoca();
    updateShop();
  }

  // --------------------------- Panel de torre ----------------------------
  function statsRows(t) {
    const s = t.s, k = t.def.kind, rows = [];
    const yn = v => `<b class="${v ? 'yes' : 'no'}">${v ? 'Sí' : 'No'}</b>`;
    if (k === 'farm') {
      rows.push(['Oro / ronda', `<b>${fmt(s.income * (s.incomeMult || 1))}</b>`]);
      rows.push(['Descuento', `<b>${Math.round((s.discount || 0) * 100)}%</b>`]);
      rows.push(['Interés', `<b>${Math.round((s.interest || 0) * 100)}%</b>`]);
      rows.push(['Área', `<b>${Math.round(s.range)}</b>`]);
      return rows;
    }
    if (k === 'support') {
      rows.push(['Velocidad', `<b>+${Math.round(s.buffRate * 100)}%</b>`]);
      rows.push(['Alcance', `<b>+${Math.round((s.buffRange || 0) * 100)}%</b>`]);
      rows.push(['Daño', `<b>${s.buffDmgMult ? 'x' + n1(s.buffDmgMult) : '+' + n1(s.buffDmg || 0)}</b>`]);
      rows.push(['Da camuflaje', yn(s.buffCamo)]);
      rows.push(['Rompe blindaje', `<b>${Math.round((s.buffArmor || 0) * 100)}%</b>`]);
      rows.push(['Área', `<b>${Math.round(s.range)}</b>`]);
      return rows;
    }
    if (k === 'hero') {
      const A = PD.ABILITIES[s.ability];
      rows.push(['Daño', `<b>${n1(s.dmg)}</b>`]);
      if (s.atk === 'slam') rows.push(['Golpes/s', `<b>${n1(1 / s.cd)}</b>`]);
      else rows.push(['Ataques/s', `<b>${n1(1 / s.cd)}${s.count > 1 ? ' ×' + s.count : s.bolts > 1 ? ' ×' + s.bolts : s.shells > 1 ? ' ×' + s.shells : ''}</b>`]);
      rows.push(['Alcance', `<b>${Math.round(s.range)}</b>`]);
      if (s.lifeRegen) rows.push(['Cura / ronda', `<b>+${s.lifeRegen} ❤</b>`]);
      if (s.shredAura) rows.push(['Quita blindaje', `<b>${n1(s.shredAura)}</b>`]);
      if (s.ampAura) rows.push(['Daño recibido', `<b>+${Math.round(s.ampAura * 100)}%</b>`]);
      if (s.slowAura) rows.push(['Aura lenta', `<b>${Math.round(s.slowAura * 100)}%</b>`]);
      if (s.buffDmgMult) rows.push(['Torres cercanas', `<b>x${n1(s.buffDmgMult)}${s.buffRate ? ' · +' + Math.round(s.buffRate * 100) + '% vel.' : ''}</b>`]);
      else if (s.buffRate || s.buffRange) rows.push(['Torres cercanas', `<b>+${Math.round((s.buffRange || 0) * 100)}% alcance · +${Math.round((s.buffRate || 0) * 100)}% vel.</b>`]);
      if (s.goldAura) rows.push(['Oro en su alcance', `<b>+${Math.round((s.goldAura - 1) * 100)}%</b>`]);
      if (s.heroDiscount) rows.push(['Mejoras cercanas', `<b>−${Math.round(s.heroDiscount * 100)}%</b>`]);
      if (s.purgeAura) rows.push(['Su luz', '<b class="yes">Revela y quita invulnerabilidad</b>']);
      rows.push(['Habilidad', `<b>${A.name} · ${n1(abCd(t))} s</b>`]);
      rows.push(['Camuflados', s.atk === 'slam' ? '<b class="yes">Área</b>' : yn(s.camo)]);
      rows.push(['Tipo', `<b>${DTYPE[s.dtype] || '-'}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    // versión 7
    if (k === 'telar') {
      rows.push(['Lentitud', `<b>${Math.round(s.webSlow * 100)}%</b>`]);
      rows.push(['Telarañas', `<b>${s.webs} · radio ${Math.round(s.webR)}</b>`]);
      rows.push(['Teje cada', `<b>${n1(s.cd)} s · duran ${n1(s.webDur)} s</b>`]);
      rows.push(['Voladores', yn(s.webAir)]);
      rows.push(['Veneno', `<b>${s.webDps ? n1(s.webDps) + '/s' : 'No'}</b>`]);
      rows.push(['Daño recibido', `<b>${s.webAmp ? '+' + Math.round(s.webAmp * 100) + '%' : 'No'}</b>`]);
      rows.push(['Enreda', `<b>${s.webHold ? n1(s.webHold) + ' s' : 'No'}</b>`]);
      rows.push(['Alcance', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'yunque') {
      rows.push(['Daño', `<b>${n1(s.dmg)}${s.bigMult > 1 ? ' · x' + n1(s.bigMult) + ' grandes' : ''}</b>`]);
      rows.push(['Por blindaje', `<b>+${n1(s.armorX)} por punto</b>`]);
      rows.push(['Yunques', `<b>${s.anvils} cada ${n1(s.cd)} s</b>`]);
      rows.push(['Onda', `<b>${Math.round(s.splash * 100)}% · radio ${Math.round(s.radius)}</b>`]);
      rows.push(['Aturde', `<b>${s.stun ? n1(s.stun) + ' s' : 'No'}</b>`]);
      rows.push(['Agrieta', `<b>${s.crack ? '−' + s.crack + ' blindaje' : 'No'}</b>`]);
      rows.push(['Alcance', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Camuflados', yn(s.camo)]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'pilon') {
      rows.push(['Valla', `<b>${n1(s.dps)}/s · ancho ${Math.round(s.width)}</b>`]);
      rows.push(['Enlaces', `<b>${(t.enlaces || []).length} de ${s.links} · hasta ${Math.round(s.range)}</b>`]);
      rows.push(['Chispa', `<b>${n1(s.zapDmg)} cada ${n1(s.zapCd)} s</b>`]);
      rows.push(['Frena', `<b>${s.fenceSlow ? Math.round(s.fenceSlow * 100) + '%' : 'No'}</b>`]);
      rows.push(['Quema', `<b>${s.fenceBurn ? n1(s.fenceBurn) + '/s' : 'No'}</b>`]);
      rows.push(['Destello', `<b>${s.flashDmg ? n1(s.flashDmg) + ' / ' + n1(s.flashCd) + ' s' : 'No'}</b>`]);
      rows.push(['Camuflados', '<b class="yes">Sí</b>']);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'beacon') {
      rows.push(['Luz', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Revela camuflados', '<b class="yes">Sí</b>']);
      rows.push(['Lentitud', `<b>${Math.round((s.slowAura || 0) * 100)}%</b>`]);
      rows.push(['Daño recibido', `<b>+${Math.round((s.lightAmp || 0) * 100)}%</b>`]);
      rows.push(['Destello', `<b>${s.flashDmg ? n1(s.flashDmg) + ' / ' + n1(s.flashCd) + ' s' : 'No'}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'barrier') {
      rows.push(['Murallas', `<b>${s.maxWalls}</b>`]);
      rows.push(['Resistencia', `<b>${Math.round(s.wallHp)}</b>`]);
      rows.push(['Brota cada', `<b>${n1(s.cd)} s</b>`]);
      rows.push(['Espinas', `<b>${s.thornDps ? n1(s.thornDps) + '/s' : 'No'}</b>`]);
      rows.push(['Frena jefes', yn(s.bossHold)]);
      rows.push(['Área', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'barracks') {
      rows.push(['Gólems', `<b>${s.golems}</b>`]);
      rows.push(['Daño gólem', `<b>${n1(s.golemDmg)}</b>`]);
      rows.push(['Vida gólem', `<b>${Math.round(s.golemHp)}</b>`]);
      rows.push(['Bloquea', `<b>${s.block} a la vez</b>`]);
      rows.push(['Reforja', `<b>${n1(s.golemCd)} s</b>`]);
      rows.push(['Área', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'hex') {
      rows.push(['Malditos', `<b>${s.targets}</b>`]);
      rows.push(['Daño recibido', `<b>+${Math.round(s.hexAmp * 100)}%</b>`]);
      rows.push(['Ejecuta bajo', `<b>${s.hexExec ? Math.round(s.hexExec * 100) + '%' : 'No'}</b>`]);
      rows.push(['Cada', `<b>${n1(s.cd)} s</b>`]);
      rows.push(['Alcance', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Camuflados', yn(s.camo)]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'rod') {
      rows.push(['Daño', `<b>${n1(s.dmg)} × ${s.strikes || 1}</b>`]);
      rows.push(['Saltos', `<b>${s.jumps}</b>`]);
      rows.push(['Cada', `<b>${n1(s.cd)} s</b>`]);
      rows.push(['Protege', '<b class="yes">Torres en su alcance</b>']);
      if (s.buffRate || s.buffDmgMult) rows.push(['Protegidas', `<b>${s.buffDmgMult ? 'x' + n1(s.buffDmgMult) + ' daño' : ''}${s.buffRate ? ' +' + Math.round(s.buffRate * 100) + '% vel.' : ''}</b>`]);
      rows.push(['Alcance', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Tipo', `<b>${DTYPE[s.dtype] || '-'}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'frog' || k === 'bubble' || k === 'bell' || k === 'disint') {
      if (k === 'disint') { rows.push(['Vida/s', `<b>${n1(s.pct * 100)}% + ${n1(s.dps)}</b>`]); rows.push(['Rayos', `<b>${s.beams}</b>`]); }
      else rows.push(['Daño', `<b>${n1(s.dmg)}</b>`]);
      if (k === 'frog') { rows.push(['Sapo', `<b>${n1(s.frogDur)} s${s.frogBig ? ' (grandes ' + n1(s.frogBig) + ' s)' : ''}</b>`]); rows.push(['Radio', `<b>${Math.round(s.radius)}</b>`]); }
      if (k === 'bubble') { rows.push(['Atrapa', `<b>${n1(s.trapDur)} s${s.trapBig ? ' (grandes ' + n1(s.trapBig) + ' s)' : ''}</b>`]); rows.push(['Burbujas', `<b>${s.count || 1} / ${n1(s.cd)} s</b>`]); }
      if (k === 'bell') { rows.push(['Eco', `<b>${Math.round(s.eco * 100)}% del daño</b>`]); rows.push(['Toca cada', `<b>${n1(s.cd)} s</b>`]); }
      if (k !== 'bubble' && s.cd && k !== 'bell') rows.push(['Ataques/s', `<b>${n1(1 / s.cd)}</b>`]);
      rows.push(['Alcance', `<b>${Math.round(s.range)}</b>`]);
      rows.push(['Camuflados', k === 'bell' ? '<b class="yes">Área</b>' : yn(s.camo)]);
      rows.push(['Tipo', `<b>${DTYPE[s.dtype] || '-'}</b>`]);
      rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
      return rows;
    }
    if (k === 'beam') rows.push(['Daño/s', `<b>${n1(s.dps)} (x${s.rampMax})</b>`]);
    // el Satélite no golpea: su haz quema por segundo; la Cronotorre no hace daño propio
    else if (k === 'orbital') { rows.push(['Daño/s', `<b>${n1(s.dps)}</b>`]); rows.push(['Ancho del haz', `<b>${Math.round(s.radius)}</b>`]); }
    else if (k === 'crono') { rows.push(['Pausa', `<b>${n1(s.stopDur)} s cada ${n1(s.cd)} s</b>`]); rows.push(['Cobra otra vez', `<b>${Math.round(s.stopX * 100)}% del daño</b>`]); }
    else if (k === 'hive') rows.push(['Daño dron', `<b>${n1(s.droneDmg)}</b>`]);
    else if (k === 'mines') rows.push(['Daño mina', `<b>${n1(s.mineDmg)}</b>`]);
    else rows.push(['Daño', `<b>${n1(s.dmg)}</b>`]);
    if (k === 'hive') rows.push(['Drones', `<b>${s.drones}</b>`]);
    else if (k === 'blades') rows.push(['Guadañas', `<b>${s.blades}</b>`]);
    else if (k === 'saw') rows.push(['Sierras', `<b>${s.saws} / ${n1(s.cd)} s</b>`]);
    else if (k === 'boomerang') rows.push(['Bumeranes', `<b>${s.count} / ${n1(s.cd)} s</b>`]);
    else if (k === 'rail') rows.push(['Virotes', `<b>${s.bolts} / ${n1(s.cd)} s</b>`]);
    else if (k === 'beam') rows.push(['Rayos', `<b>${s.beams}</b>`]);
    else if (s.cd && k !== 'crono') rows.push(['Ataques/s', `<b>${n1(1 / s.cd)}</b>`]);
    rows.push(['Alcance', `<b>${s.range > 5000 ? 'Global' : Math.round(s.range)}</b>`]);
    if (k === 'projectile' || k === 'boomerang' || k === 'saw') rows.push(['Perforación', `<b>${s.pierce}</b>`]);
    if (k === 'acid') rows.push(['Corrosión', `<b>${s.corr}/golpe (máx. ${s.corrMax})</b>`]);
    if (k === 'geyser') rows.push(['Géiseres', `<b>${s.erupts}</b>`]);
    if (k === 'chain') rows.push(['Saltos', `<b>${s.jumps}</b>`]);
    if (k === 'mortar') rows.push(['Radio', `<b>${Math.round(s.radius)}</b>`]);
    if (k === 'mines') rows.push(['Máx. minas', `<b>${s.maxMines}</b>`]);
    if (k === 'gravity') rows.push(['Retroceso', `<b>${s.pull}</b>`]);
    if (k === 'nieve') { rows.push(['Bolas', `<b>${s.balls} · crecen x${n1(1 + s.crece)}</b>`]); rows.push(['Frena', `<b>${Math.round(s.slow * 100)}%</b>`]); if (s.fin) rows.push(['Estallido', `<b>${n1(s.fin)}</b>`]); }
    if (k === 'fuegos') { rows.push(['Cohetes', `<b>${s.cohetes || 1} · radio ${Math.round(s.radius)}</b>`]); rows.push(['Chispas', `<b>${s.chispas} × ${n1(s.chispaDmg)}</b>`]); }
    if (k === 'chicle') { rows.push(['Pega a', `<b>${s.enlaza} · ${n1(s.hiloDur)} s</b>`]); rows.push(['Reparte', `<b>${Math.round(s.reparte * 100)}% del daño</b>`]); if (s.pop) rows.push(['Reventón', `<b>${n1(s.pop)}</b>`]); }
    if (k === 'estacion' && game.mu && game.mu.est !== undefined) { const E = PD.ESTACIONES[game.mu.est]; rows.push(['Estación', `<b>${s.todas ? '🌸☀🍂❄ Las cuatro' : E.icon + ' ' + E.name}</b>`]); if (s.count > 1) rows.push(['Disparos', `<b>${s.count}</b>`]); }
    if (k === 'arcade') { rows.push(['Combo', `<b>x${t.combo || 0} (máx. ${s.comboMax})</b>`]); rows.push(['Por acierto', `<b>+${Math.round(s.comboPaso * 100)}% daño</b>`]); }
    if (k === 'pulse' || k === 'gravity' || k === 'blades' || k === 'saw') rows.push(['Camuflados', '<b class="yes">Área</b>']);
    else if (k !== 'mines') rows.push(['Camuflados', yn(s.camo)]);
    rows.push(['Voladores', yn(!s.noFlying)]);
    rows.push(['Tipo', `<b>${DTYPE[s.dtype] || '-'}</b>`]);
    rows.push(['Daño total', `<b class="dealt">${fmt(t.dealt)}</b>`]);
    return rows;
  }
  function pathHtml(t, p) {
    const P = t.def.paths[p], tier = t.tiers[p], next = P.ups[tier];
    const pips = P.ups.map((u, i) => `<span class="pip ${i < tier ? 'f' : ''}${i > 3 ? ' p5' : ''}"></span>`).join('');
    let body;
    if (!next) body = `<div class="up-max">★ Camino al máximo</div>`;
    else if (!game.canUpgrade(t, p)) body = `<div class="up-lock">🔒 Bloqueado: ${t.def.hero ? 'el otro camino ya llegó al nivel 5 (solo uno puede).' : 'el otro camino ya pasó del nivel 2.'}</div>`;
    else body = `<div class="up-next"><div class="un">${next.name}</div><div class="ud">${next.desc}</div>
      <button class="btn up-btn" data-p="${p}"><span>Mejorar <small>(${p ? 'X' : 'Z'})</small></span><span class="cst"></span></button></div>`;
    const owned = P.ups.slice(0, tier).map(u => u.name).join(' · ');
    return `<div class="path p${p + 1}"><div class="ph"><span>${P.name}</span><span class="pips">${pips}</span></div>${body}${owned ? `<div class="owned">${owned}</div>` : ''}</div>`;
  }
  // Una fila cuyo texto no cabe en media columna (la habilidad, «Protege», «Torres cercanas»…)
  // ocupa el ancho entero: en una columna empujaba a la otra fuera del panel.
  const anchaFila = r => (r[0] + r[1].replace(/<[^>]*>/g, '')).length > 22;
  function renderInfo() {
    const box = $('#info');
    const t = ui.selected;
    if (!t || !game || game.towers.indexOf(t) < 0) { box.classList.add('hidden'); ui.selected = null; return; }
    box.classList.remove('hidden');
    const d = t.def;
    const ab = t.s.ability ? PD.ABILITIES[t.s.ability] : null;
    box.innerHTML = `
      <div class="inf-head"><canvas width="116" height="116"></canvas><div><h3>${d.name}</h3><div class="sub">Nivel ${t.tiers[0]}-${t.tiers[1]} · Invertido ${fmt(t.spent)}</div></div><button class="inf-close" title="Cerrar (Esc)">✕</button></div>
      <div class="inf-stats">${statsRows(t).map(r => `<div${anchaFila(r) ? ' class="ancha"' : ''}><span>${r[0]}</span>${r[1]}</div>`).join('')}</div>
      ${d.targeting ? `<div class="targets">${MODES.map(m => `<button data-m="${m[0]}" class="${t.mode === m[0] ? 'on' : ''}">${m[1]}</button>`).join('')}</div>` : ''}
      ${d.hero ? `<div class="sub" style="font-size:12px;color:var(--gold)">♛ Héroe del reino: uno por partida. Puede subir sus <b>dos</b> caminos hasta el nivel 4 y <b>uno</b> de ellos al nivel 5.</div>` : ''}
      ${ab ? `<div class="sub" style="font-size:12px;color:var(--violet)">Habilidad automática: <b>${ab.name}</b> — ${ab.desc} Se lanza sola cuando hay peligro (recarga ${n1(abCd(t))} s).</div>` : ''}
      ${t.buffed ? `<div class="sub" style="font-size:12px;color:#e07bff">♫ Potenciada por un Tótem del Eco</div>` : ''}
      <div class="paths">${pathHtml(t, 0)}${pathHtml(t, 1)}</div>
      <div class="inf-actions"><button class="btn danger" id="i-sell"><span class="sl">Vender</span> · <span class="sv"></span></button></div>`;
    towerIcon(box.querySelector('canvas'), t.type, t.tiers);
    box.querySelector('.inf-close').addEventListener('click', () => { ui.selected = null; renderInfo(); });
    box.querySelectorAll('.targets button').forEach(b => b.addEventListener('click', () => { rec.modo(t, b.dataset.m); guardaQuieto(); renderInfo(); }));
    box.querySelectorAll('.up-btn').forEach(b => b.addEventListener('click', () => doUpgrade(+b.dataset.p)));
    box.querySelector('#i-sell').addEventListener('click', doSell);
    refreshInfo();
  }
  function refreshInfo() {
    const t = ui.selected;
    if (!t || !game) return;
    const box = $('#info');
    box.querySelectorAll('.up-btn').forEach(b => {
      const p = +b.dataset.p;
      const c = game.upgradeCost(t, p);
      const ok = game.money >= c;
      b.classList.toggle('can', ok);
      b.disabled = !ok;
      b.querySelector('.cst').textContent = fmt(c);
    });
    const dl = box.querySelector('.dealt'); if (dl) dl.textContent = fmt(t.dealt);
    const sv = box.querySelector('.sv'); if (sv) sv.textContent = fmt(game.sellValue(t));
  }
  function doUpgrade(p) {
    const t = ui.selected;
    if (t && !rec.mejorar(t, p)) { sfx('error', t.x); return; }
    if (t) {
      guardaQuieto();
      const up = t.def.paths[p].ups[t.tiers[p] - 1];
      const fin = t.tiers[p] === t.def.paths[p].ups.length;
      sfx(t.tiers[p] >= 4 ? 'upgradeMax' : 'upgrade', t.x);
      if (fin || t.tiers[p] === 4) toast(`<b>${up.name}</b>${!fin && game.canUpgrade(t, p) ? '¡Nivel 4! Este camino aún puede llegar al nivel 5 (solo uno de los dos).' : '¡Mejora definitiva desbloqueada!'}`, 'good', { tower: t.type });
      renderInfo();
    }
  }
  // Con el dedo, vender pide un segundo toque (un roce sobre el botón vendía la torre).
  let vendeT = 0;
  function doSell(ev) {
    const t = ui.selected;
    if (!t) return;
    const b = $('#i-sell');
    if (ev && ui.tactil && b && performance.now() - vendeT > 3000) {
      vendeT = performance.now();
      b.classList.add('seguro'); b.querySelector('.sl').textContent = '¿Seguro? Toca otra vez para vender';
      setTimeout(() => { if (b.isConnected) { b.classList.remove('seguro'); b.querySelector('.sl').textContent = 'Vender'; } }, 3000);
      return;
    }
    vendeT = 0;
    sfx('sell', t.x);
    rec.vender(t);
    guardaQuieto();
    ui.selected = null; renderInfo();
  }

  // --------------------------------- HUD ---------------------------------
  const hud = { lives: -1, money: -1, round: -1, active: null };
  function updateHud(force) {
    if (!game) return;
    const lv = Math.ceil(game.lives), mo = Math.floor(game.money);
    if (force || lv !== hud.lives) {
      if (hud.lives > lv && !force) { const s = $('.stat.lives'); s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); }
      $('#h-lives').textContent = fmt(lv); hud.lives = lv;
    }
    if (force || mo !== hud.money) { $('#h-money').textContent = fmt(mo); hud.money = mo; }
    const rd = Math.min(100, game.round + 1);
    if (force || rd !== hud.round || hud.active !== game.active) {
      $('#h-round').textContent = game.won ? 100 : rd; hud.round = rd; hud.active = game.active;
      const b = $('#b-start');
      if (game.won) { b.textContent = '🏆 Completado'; b.disabled = true; }
      else if (game.active) { b.textContent = '⏵ En curso…'; b.classList.add('running'); b.disabled = false; }
      else { b.textContent = `▶ Ronda ${rd}`; b.classList.remove('running'); b.disabled = false; }
    }
  }
  function buildPreview() {
    const box = $('#h-next');
    box.innerHTML = '';
    if (!game || game.round >= 100) return;
    const r = game.round + (game.active ? 2 : 1);
    if (r > 100) { box.innerHTML = '<span class="sp">¡Última ronda!</span>'; return; }
    const pv = game.roundPreview(r);
    box.appendChild(el(`<span>${game.active ? 'Después' : 'Siguiente'}:</span>`));
    if (pv.boss) box.appendChild(el(`<span class="bs">☠ JEFE</span>`));
    if (pv.special) box.appendChild(el(`<span class="sp">★ ${pv.special.name}</span>`));
    if (pv.evento) { const E = PD.EVENTOS[pv.evento]; box.appendChild(el(`<span class="ev" title="${E.desc}">${E.icon} ${E.name}</span>`)); }
    if (pv.flota) box.appendChild(el(`<span class="bs" title="Una flota de ${pv.flota.n} ${PD.ENEMIES[pv.flota.type].name}: pagan un cuarto del oro.">🛸 Flota ×${pv.flota.n}</span>`));
    if (game.L.mundo === 'estaciones') { const E = PD.ESTACIONES[PD.estacionDe(r)]; box.appendChild(el(`<span class="ev" title="${E.name}: ${E.desc}">${E.icon} ${E.name}</span>`)); }
    if (game.pactoPendiente()) box.appendChild(el('<span class="ev">📜 Pacto</span>'));
    for (const [id, n] of pv.list.slice(0, 7)) {
      const chip = el(`<span class="pv" title="${PD.ENEMIES[id].name}"><canvas width="48" height="48"></canvas>×${n}</span>`);
      enemyIcon(chip.querySelector('canvas'), id);
      box.appendChild(chip);
    }
  }

  // ----------------------------- Habilidades -----------------------------
  let abilKey = '';
  function updateAbilities() {
    if (!game) return;
    const groups = {};
    for (const t of game.towers) if (t.s.ability) (groups[t.s.ability] = groups[t.s.ability] || []).push(t);
    const key = Object.keys(groups).map(k => k + groups[k].length).join(',');
    const box = $('#abilities');
    if (key !== abilKey) {
      abilKey = key;
      box.innerHTML = '';
      for (const id in groups) {
        const A = PD.ABILITIES[id];
        const b = el(`<div class="abil" data-id="${id}" style="background:${A.color}">${ABIL_ICON[id]}<div class="cdv"></div><div class="cdt"></div><span class="cnt"></span></div>`);
        b.addEventListener('mousemove', ev => showTip(`<b>${A.name}</b>${A.desc}<br><span class="tc">Automática · recarga ${n1(abCd(groups[id][0]))} s</span>`, ev.clientX, ev.clientY));
        b.addEventListener('mouseleave', hideTip);
        box.appendChild(b);
      }
    }
    box.querySelectorAll('.abil').forEach(b => {
      const list = groups[b.dataset.id] || [];
      let best = Infinity, cd = 1;
      for (const t of list) { const v = Math.max(0, t.abilityCd); if (v < best) { best = v; cd = abCd(t); } }
      const frac = Math.min(1, best / cd);
      b.querySelector('.cdv').style.height = (frac * 100) + '%';
      b.querySelector('.cdt').textContent = best > 0 ? Math.ceil(best) : '';
      b.querySelector('.cnt').textContent = list.length > 1 ? '×' + list.length : '';
      b.classList.toggle('ready', best <= 0);
    });
  }

  // ------------------------------- Rondas --------------------------------
  // Guarda la partida para reanudarla (con su prueba hasta ahora).
  function guardaPartida() { if (!rec || game.won) return; const g = rec.guardado(); if (g) { save.runs[game.li] = g; writeSave(); } }
  function guardaQuieto() { if (game && !game.active && !game.over) guardaPartida(); }
  function startRound() {
    if (!game || game.active || game.over || game.won || ui.modal) return;
    if (game.pactoPendiente()) { abrePacto(); return; }
    if (!rec.ronda()) return;
    guardaPartida();
    sfx('roundStart');
    buildPreview();
  }
  $('#b-start').addEventListener('click', () => {
    if (game && game.active) { cycleSpeed(); return; }
    startRound();
  });
  function cycleSpeed() {
    ui.speed = ui.speed >= 3 ? 1 : ui.speed + 1;
    const b = $('#b-speed'); b.textContent = 'x' + ui.speed; b.classList.toggle('on', ui.speed > 1);
  }
  $('#b-speed').addEventListener('click', cycleSpeed);
  function setAuto(v) { ui.auto = v; save.settings.auto = v; writeSave(); $('#b-auto').classList.toggle('on', v); }
  $('#b-auto').addEventListener('click', () => setAuto(!ui.auto));
  setAuto(ui.auto);
  $('#b-pause').addEventListener('click', openPause);
  $('#b-mute').addEventListener('click', () => setMuted(!save.settings.muted));
  $('#btn-mute-menu').addEventListener('click', () => setMuted(!save.settings.muted));
  setMuted(!!save.settings.muted);
  AU.playMusic('menu');

  function openPause() {
    if (!game || ui.modal) return;
    ui.paused = true;
    modal(`<h2>Pausa</h2><p>${game.L.name} · Ronda ${Math.min(100, game.round + 1)}/100<br>Eliminados: ${fmt(game.stats.kills)} · Fugas: ${fmt(game.stats.leaked)}</p>
      ${game.active ? '<p style="font-size:13px;color:var(--muted)">Si sales ahora, la partida se reanudará al inicio de esta ronda.</p>' : ''}
      <div class="vol"><label>Música <input type="range" id="v-mus" min="0" max="1" step="0.05" value="${save.settings.music}"></label>
      <label>Efectos <input type="range" id="v-sfx" min="0" max="1" step="0.05" value="${save.settings.sfx}"></label>
      <label${ui.tactil ? ' hidden' : ''}>Cursor <select id="v-cur"><option value="grande">Grande (mira amarilla)</option><option value="clasico">Clásico</option></select></label></div>`, [
      { label: 'Reanudar', cls: 'go', fn: () => { ui.paused = false; } },
      { label: 'Reiniciar reino', fn: () => modal('<h2>¿Reiniciar?</h2><p>Perderás el progreso de esta partida.</p>', [
        { label: 'Reiniciar', cls: 'danger', fn: () => { delete save.runs[game.li]; writeSave(); startGame(game.li, null); } },
        { label: 'Cancelar', fn: () => { ui.paused = false; } }]) },
      { label: 'Salir a los reinos', fn: () => { exitGame(); } }
    ]);
    const vm = $('#v-mus'), vs = $('#v-sfx');
    const onVol = () => { save.settings.music = +vm.value; save.settings.sfx = +vs.value; AU.setVolumes(+vs.value, +vm.value); writeSave(); };
    vm.addEventListener('input', onVol); vs.addEventListener('input', onVol);
    vs.addEventListener('change', () => sfx('coin'));
    const vc = $('#v-cur');
    vc.value = save.settings.cursor === 'clasico' ? 'clasico' : 'grande';
    vc.addEventListener('change', () => { save.settings.cursor = vc.value; writeSave(); ponCursor(); });
  }
  function exitGame() {
    if (game && !game.over && !game.won) guardaPartida();
    game = null; rec = null; ui.paused = false; ui.placing = null; ui.fantasma = false;
    show('levels');
  }

  function handleEvents() {
    const evs = game.events;
    if (!evs.length) return;
    game.events = [];
    for (const ev of evs) {
      switch (ev.type) {
        case 'roundStart': {
          const L = game.L;
          for (const [id, intro] of L.pool) if (intro === ev.round && intro > 1) {
            const d = PD.ENEMIES[id];
            toast(`<b>Nuevo atacante: ${d.name}</b>${d.desc}`, 'special', { enemy: id }, 7000);
          }
          if (ev.special) toast(`<b>★ Ronda especial: ${ev.special.name}</b>${ev.special.desc}`, 'special', null, 5000);
          if (ev.evento) { const E = PD.EVENTOS[ev.evento]; toast(`<b>${E.icon} Evento: ${E.name}</b>${E.desc}`, 'boss', null, 6500); sfx('bossSpawn'); }
          break;
        }
        case 'pacto': if (ev.pacto) toast(`<b>${ev.pacto.icon} ${ev.pacto.name}</b><span style="color:#7affb0">✔ ${ev.pacto.bueno}</span><br><span style="color:#ff8a8a">✘ ${ev.pacto.malo}</span>`, 'special', null, 5000); else toast('<b>Sin pacto</b>Esta vez sigues por tu cuenta.', '', null, 2500); break;
        case 'poder': sfx('upgradeMax', ev.x); break;
        case 'filacteria': toast(`<b>¡${ev.enemy.name || ev.enemy.d.name} esconde su alma!</b>Es INVULNERABLE hasta que destruyas sus 3 Filacterias.`, 'boss', { enemy: 'filacteria' }, 5000); break;
        // jefes de la cuarta era
        case 'forma': toast(ev.enemy.forma === 'cielo' ? '<b>¡El Emperador alza el vuelo!</b>Forma del CIELO: va casi el doble de rápido y esquiva proyectiles.' : '<b>¡El Emperador baja a tierra!</b>Forma de TIERRA: blindaje 14, pero va lento. ¡Es el momento de los golpes pesados!', 'boss', { enemy: ev.enemy.type }, 2600); break;
        case 'perla': toast('<b>¡Se traga su perla!</b>El Emperador Dragón se cura un 20%.', 'boss', { enemy: ev.enemy.type }, 3000); break;
        case 'baraja': toast('<b>¡A barajar!</b>Carcajada cambió de sitio dos de tus torres.', 'boss', { enemy: ev.enemy.type }, 2600); break;
        case 'granFuncion': toast('<b>¡La Gran Función!</b>Carcajada es invulnerable unos segundos y saltan payasos a escena.', 'boss', { enemy: ev.enemy.type }, 3500); break;
        case 'capitulo': toast(`<b>Capítulo ${ev.n}</b>El Códice escribe: todos los enemigos ganan un escudo.`, 'boss', { enemy: ev.enemy.type }, 3000); break;
        case 'rebobina': toast('<b>¡Aion rebobina!</b>Vuelve a la vida que tenía hace 6 segundos. Bájale mucho de golpe.', 'boss', { enemy: ev.enemy.type }, 3000); break;
        // los mundos vivos (quinta era)
        case 'estacion': { const E = PD.ESTACIONES[ev.id]; toast(`<b>${E.icon} Llegó ${ev.id === 0 ? 'la primavera' : ev.id === 1 ? 'el verano' : ev.id === 2 ? 'el otoño' : 'el invierno'}</b>${E.desc}`, 'special', null, 5000); break; }
        case 'cuentaVa': toast('<b>¡10, 9, 8…! La cuenta atrás</b>Llena la barra verde (3% de la vida del DJ) antes de que llegue a cero o se curará.', 'boss', { enemy: ev.enemy.type }, 4500); break;
        case 'cuenta': toast(ev.ok ? '<b>¡Le cortaste la música!</b>El DJ queda aturdido: aprovecha.' : '<b>¡Feliz Año Nuevo!</b>El DJ se cura y todos corren más.', ev.ok ? 'good' : 'boss', { enemy: ev.enemy.type }, 3200); break;
        case 'piso': toast(`<b>¡Cae un piso del pastel!</b>El que queda resiste ${['lo físico y lo explosivo', 'el arcano y la electricidad', 'el fuego, el hielo, el ácido y el vapor'][ev.enemy.piso] || 'otra familia de daño'} y va más rápido.`, 'boss', { enemy: ev.enemy.type }, 4000); break;
        case 'forma4': { const E = PD.ESTACIONES[ev.enemy.forma4]; toast(`<b>${E.icon} El Ciervo cambia a ${E.name.toLowerCase()}</b>${['Se cura de a poco: pégale fuerte.', 'Quema una torre y la apaga.', 'Galopa mucho más rápido.', 'Se cubre de hielo: blindaje 9.'][ev.enemy.forma4]}`, 'boss', { enemy: ev.enemy.type }, 3000); break; }
        case 'fase': toast(`<b>JEFE FINAL · FASE ${ev.n}</b>${ev.n === 2 ? 'Dispara píxeles que apagan tus torres.' : 'Ahora además da saltos hacia delante.'}`, 'boss', { enemy: ev.enemy.type }, 3500); break;
        case 'vendaval': toast('<b>¡Vendaval!</b>El alcance de tus torres baja un 35% unos segundos (salvo las que protege un Pararrayos).', 'boss', null, 2600); break;
        case 'ability': {
          const A = PD.ABILITIES[ev.id];
          const b = document.querySelector(`.abil[data-id="${ev.id}"]`);
          if (b) { b.classList.remove('fired'); void b.offsetWidth; b.classList.add('fired'); }
          if (A) toast(`<b>${ABIL_ICON[ev.id] || '★'} ${A.name}</b>${A.desc}`, 'special', null, 1800);
          break;
        }
        case 'boss': sfx('bossSpawn'); toast(`<b>☠ ¡Se acerca un jefe!</b>${ev.enemy.name}`, 'boss', { enemy: ev.enemy.type }, 6000); break;
        case 'bossDown': toast(`<b>¡Jefe derrotado!</b>${ev.enemy.name || ev.enemy.d.name}`, 'good', { enemy: ev.enemy.type }); break;
        case 'revive': toast(`<b>¡${ev.enemy.d.name} renace de sus cenizas!</b>`, 'boss', { enemy: ev.enemy.type }); break;
        case 'heads': if (ev.enemy.d.heads.type === 'cabezaHidra') toast(`<b>¡A la ${ev.enemy.d.name} le crecen cabezas!</b>Hazla arder: el fuego corta su regeneración.`, 'boss', { enemy: 'cabezaHidra' }, 3200);
          else toast(`<b>¡${ev.enemy.name || ev.enemy.d.name} hace brotar ${PD.ENEMIES[ev.enemy.d.heads.type].name}s!</b>`, 'boss', { enemy: ev.enemy.d.heads.type }, 3200); break;
        case 'split': sfx('bossSpawn'); toast(`<b>¡${ev.enemy.d.name} se parte en dos!</b>El Sol resiste lo físico y lo explosivo; la Luna, la magia.`, 'boss', { enemy: ev.enemy.type }, 6000); break;
        case 'robo': toast(`<b>¡Te robaron ${fmt(ev.amount)} de oro!</b>Un Duende Ladrón se escapó con su botín.`, 'boss', { enemy: 'duende' }, 2600); break;
        case 'ciclo': { const nom = { fisico: 'lo físico y lo explosivo', magia: 'el arcano y la electricidad', elemental: 'el fuego, el hielo, el ácido y el vapor' }[ev.enemy.inmune]; toast(`<b>${ev.enemy.name || ev.enemy.d.name}</b>Ahora casi inmune a ${nom}.`, 'boss', null, 2200); break; }
        case 'roundEnd': {
          sfx('roundEnd'); sfx('coin');
          toast(`<b>Ronda ${ev.round} superada</b>+${fmt(ev.bonus)} oro${ev.farm ? ` · cosecha +${fmt(ev.farm)}` : ''}`, 'good', null, 2600);
          const li = game.li, prueba = enPrueba(li);
          if (!prueba) save.best[li] = Math.max(save.best[li] || 0, ev.round);
          if (ev.round >= PD.UNLOCK_ROUND && li < FILA - 1 && !prueba) save.unlocked = Math.max(save.unlocked, li + 1);
          if (!prueba) anota(li, ev.round);   // los reinos en pruebas no guardan récords
          if (game.won) { delete save.runs[li]; if (!prueba) save.won[li] = true; writeSave(); }
          else guardaPartida();
          if (!prueba) manda(li);
          buildPreview();
          if (game.pactoPendiente()) setTimeout(abrePacto, 700);
          else if (ui.auto && !game.won) ui.autoT = 1.2;
          break;
        }
        case 'unlock': {
          const li = game.li;
          ui.autoT = -1;
          sfx('unlock');
          if (li < FILA - 1 && !enPrueba(li)) {
            ui.paused = true;
            const vivos = PD.LEVELS.filter((L, i) => L.pide === li && !enPrueba(i)).map(L => L.name);   // los mundos que abre este reino
            const nt = realmTowers(li + 1).map(id => PD.TOWERS[id].name).join(' y ');
            const sig = PD.LEVELS[li + 1].name;
            modal(`<div class="big-ico">🔓</div><h2>¡Reino desbloqueado!</h2><p>Has resistido ${PD.UNLOCK_ROUND} rondas en <b>${game.L.name}</b>.<br>${enPrueba(li + 1) ? `Podrás jugar <b>${sig}</b> cuando se abra, ${cuandoAbre(li + 1)}` : `Ya puedes jugar <b>${sig}</b>`}${nt ? `, con dos defensas nuevas: <b>${nt}</b>` : ''}.</p>${vivos.length ? `<p>✨ También se ${vivos.length > 1 ? 'abrieron' : 'abrió'} en <b>Los Mundos Vivos</b>: <b>${vivos.join(', ')}</b>.</p>` : ''}<p style="font-size:13px;color:var(--muted)">Sigue hasta la ronda 100 para conseguir el trofeo de este reino.</p>`, [
              { label: 'Seguir hasta la ronda 100', cls: 'go', fn: () => { ui.paused = false; } },
              { label: `Ir a ${PD.LEVELS[li + 1].name}`, cls: 'gold', fn: () => { exitGame(); } }
            ]);
          } else toast(`<b>¡Mitad de ${game.L.short} superada!</b>Solo quedan 50 rondas para la victoria total.`, 'good');
          break;
        }
        case 'victory': {
          ui.paused = true; ui.autoT = -1;
          sfx('victory');
          const li = game.li;
          const hasta = n => PD.LEVELS.slice(0, n).every((L, i) => save.won[i]);
          const vivos = PD.LEVELS.every((L, i) => i < FILA || save.won[i]);
          const all = li >= FILA ? (vivos ? 'cinco Mundos Vivos' : '') : hasta(FILA) ? 'veinte reinos' : li < PUB && hasta(PUB) ? 'cinco reinos' : '';
          modal(`<div class="big-ico">🏆</div><h2>¡Victoria!</h2><p>Has completado las 100 rondas de <b>${game.L.name}</b>.<br>Eliminados: ${fmt(game.stats.kills)} · Vidas restantes: ${fmt(game.lives)}</p>${all ? `<p><b>¡Has conquistado los ${all}! Eres un verdadero PRO DEFENDER.</b></p>` : ''}`, [
            ...(li < PD.LEVELS.length - 1 && li !== FILA - 1 && puedeJugar(li + 1) && !bloqueado(li + 1) ? [{ label: `Jugar ${PD.LEVELS[li + 1].name}`, cls: 'gold', fn: () => { game = null; rec = null; startGame(li + 1, save.runs[li + 1] || null); } }] : []),
            { label: 'Volver a los reinos', fn: () => { game = null; rec = null; ui.paused = false; show('levels'); } }
          ]);
          break;
        }
        case 'gameover': {
          ui.autoT = -1;
          sfx('defeat'); AU.setIntensity(0);
          const li = game.li, cont = game.continues;
          const r = game.round + 1;
          // Reintentar vuelve a la foto del comienzo de la ronda y gasta un reintento (prueba.js: recarga c = 1).
          const g = cont > 0 ? rec.guardado() : null;
          if (g) save.runs[li] = g;
          else delete save.runs[li];
          if (!enPrueba(li)) save.best[li] = Math.max(save.best[li] || 0, game.round);
          writeSave();
          const btns = [];
          if (g) btns.push({ label: `Reintentar ronda ${r} (quedan ${cont})`, cls: 'go', fn: () => startGame(li, save.runs[li]) });
          btns.push({ label: 'Reiniciar reino', cls: 'gold', fn: () => { delete save.runs[li]; writeSave(); startGame(li, null); } });
          btns.push({ label: 'Salir a los reinos', fn: () => { game = null; rec = null; show('levels'); } });
          modal(`<div class="big-ico">💀</div><h2>Derrota</h2><p>Los atacantes han arrasado <b>${game.L.name}</b> en la ronda ${r}.</p><p style="font-size:13px;color:var(--muted)">Consejo: revisa el Almanaque para conocer las debilidades de cada atacante.</p>`, btns);
          break;
        }
      }
    }
  }

  // ------------------------------- Entrada -------------------------------
  function toWorld(ev) {
    const r = cv.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
  }
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  // Con el dedo la torre fantasma no salta bajo el dedo (lo tapaba): se arrastra desde cualquier
  // punto del mapa, y un toque corto la lleva ahí. Al soltar, si quedó donde no se puede, se
  // acomoda al sitio libre más cercano (`acomoda`).
  const arrastre = { id: null, x: 0, y: 0, gx: 0, gy: 0, movio: false };
  window.addEventListener('pointerdown', ev => { ui.tactil = ev.pointerType !== 'mouse'; }, true);
  cv.addEventListener('pointerdown', ev => {
    if (ui.fantasma && ui.placing && ui.mouse) {
      Object.assign(arrastre, { id: ev.pointerId, x: ev.clientX, y: ev.clientY, gx: ui.mouse.x, gy: ui.mouse.y, movio: false });
      try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura: igual sirve */ }
      return;
    }
    ui.mouse = toWorld(ev);
  });
  cv.addEventListener('pointermove', ev => {
    if (ui.fantasma && ui.placing) {
      if (arrastre.id !== ev.pointerId) return;
      const r = cv.getBoundingClientRect(), dx = ev.clientX - arrastre.x, dy = ev.clientY - arrastre.y;
      if (!arrastre.movio && Math.hypot(dx, dy) < 8) return;
      arrastre.movio = true;
      ui.mouse = { x: limita(arrastre.gx + dx / r.width * W, 0, W), y: limita(arrastre.gy + dy / r.height * H, 0, H) };
      return;
    }
    ui.mouse = toWorld(ev);
  });
  cv.addEventListener('pointercancel', () => { arrastre.id = null; });
  cv.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') ui.mouse = null; });
  cv.addEventListener('contextmenu', ev => { ev.preventDefault(); setPlacing(null); ui.selected = null; renderInfo(); });
  cv.addEventListener('pointerup', ev => {
    if (!game || ui.modal || ev.button !== 0) return;
    if (ui.fantasma && ui.placing) {
      if (arrastre.id !== ev.pointerId) return;
      arrastre.id = null;
      if (!arrastre.movio) ui.mouse = toWorld(ev);
      acomoda();
      renderColoca();
      return;
    }
    const p = toWorld(ev);
    ui.mouse = p;
    if (ui.placing === PODER) {
      const ok = rec.poder(p.x, p.y);
      sfx(ok ? 'place' : 'error', p.x);
      if (ok) setPlacing(null);
      if (ev.pointerType !== 'mouse') ui.mouse = null;
      return;
    }
    if (ui.placing === PINCHOS) {
      const sp = rec.pinchos(p.x, p.y);
      sfx(sp ? 'place' : 'error', p.x);
      if (sp) { if (!ev.shiftKey || game.money < game.spikeCost()) setPlacing(null); else updateShop(); guardaQuieto(); }
      if (ev.pointerType !== 'mouse') ui.mouse = null;
      return;
    }
    if (ui.placing) {
      const t = rec.colocar(ui.placing, p.x, p.y);
      if (!t) sfx('error', p.x);
      if (t) {
        sfx('place', p.x);
        if (!ev.shiftKey || game.money < game.towerCost(t.type) || t.def.hero) setPlacing(null);
        guardaQuieto();
        if (!ev.shiftKey) { ui.selected = t; renderInfo(); }
      }
      if (ev.pointerType !== 'mouse') ui.mouse = null;
      return;
    }
    // quinta era: lo chico que pasa (un regalo, un bloque «?») se toca antes que las torres
    const dedo = ev.pointerType !== 'mouse', cosa = queToca(p, dedo);
    if (cosa && cosa.q.listo && (cosa.q.tipo === 'regalo' || cosa.q.tipo === 'bloque')) { toca(cosa); if (dedo) ui.mouse = null; return; }
    // elegir una torre: la más cercana, con más margen para el dedo
    const extra = ev.pointerType === 'mouse' ? 6 : 6 + 14 * ui.lw;
    let hit = null, hd = Infinity;
    for (const t of game.towers) { const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < t.def.size + extra && d < hd) { hit = t; hd = d; } }
    if (ev.pointerType !== 'mouse') ui.mouse = null;
    if (!hit && cosa) { toca(cosa); return; }
    ui.selected = hit; renderInfo();
  });
  // Lo que se puede tocar del mapa en p: {q: game.tocable, x, y}. Con el dedo busca también
  // alrededor (en el celular un regalo mide medio dedo).
  function queToca(p, dedo) {
    if (!game || !game.era5) return null;
    for (const r of dedo ? [0, 9 * ui.lw, 17 * ui.lw] : [0]) for (let i = 0; i < (r ? 8 : 1); i++) {
      const x = Math.round(p.x + Math.cos(i * Math.PI / 4) * r), y = Math.round(p.y + Math.sin(i * Math.PI / 4) * r), q = game.tocable(x, y);
      if (q) return { q, x, y };
    }
    return null;
  }
  function toca(c) {
    if (c.q.listo && rec.tocar(c.x, c.y)) { ui.selected = null; renderInfo(); guardaQuieto(); return; }
    sfx('error', c.x);
    if (c.q.espera > 0) toast(`<b>${PD.MUNDOS[game.L.mundo].icon} Todavía no</b>Vuelve a estar listo en ${Math.ceil(c.q.espera)} s.`, '', null, 1400);
  }
  cv.addEventListener('pointermove', ev => { if (game && game.era5 && ev.pointerType === 'mouse') { const c = !ui.placing && queToca(toWorld(ev), false); cv.classList.toggle('toca', !!(c && c.q.listo)); } });

  // ------------------------------- Celular --------------------------------
  // Pantalla táctil chica (el lado corto ≤ 600 px, medido en esta ventana: dentro de Juegos el
  // marco ocupa toda la ventana, ver PLENO). En vertical: HUD fino arriba, el mapa a todo el
  // ancho, la barra de ronda (#barra-acc) y la tienda abajo. En horizontal: el mapa a toda la
  // altura, el HUD y la tienda en una columna a la derecha, y 🔊 ❚❚ sobre la esquina del mapa.
  // Solo se mueven nodos de la pantalla: los botones mandan lo mismo de siempre.
  const ponEn = (n, padre, primero) => { if (n.parentNode !== padre) { if (primero) padre.prepend(n); else padre.appendChild(n); } };
  function acomodaMovil() {
    const on = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
    const vert = on && innerHeight > innerWidth, R = document.documentElement;
    R.classList.toggle('pd-movil', on); R.classList.toggle('pd-vert', vert); R.classList.toggle('pd-horiz', on && !vert);
    movil.on = on; movil.vert = vert;
    const hud = $('#hud'), hr = $('#hud .hud-r'), acc = $('.hud-acc'), sis = $('.hud-sis');
    ponEn(acc, vert ? $('#barra-acc') : hr, true);
    ponEn(sis, on && !vert ? $('#stage') : hr, false);
    ponEn(hud, on && !vert ? $('#side') : $('#scr-game'), true);
    $('#b-full').hidden = !(on && document.fullscreenEnabled);
  }
  acomodaMovil();
  $('#b-full').addEventListener('click', () => {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) { /* sin pantalla completa */ }
  });
  document.addEventListener('fullscreenchange', () => { $('#b-full').classList.toggle('on', !!document.fullscreenElement); requestAnimationFrame(resize); });

  // ¿cerca del camino? (para que el fantasma aparezca donde la torre sirve)
  function cercaCamino(x, y, d) {
    for (const p of game.paths) for (const sg of p.segs) if (!sg.jump && PD.distSeg(x, y, sg.ax, sg.ay, sg.bx, sg.by) < d) return true;
    return false;
  }
  // el sitio permitido más cercano a (x, y), en una rejilla de 10 (`util`: que alcance el camino)
  function lugarLibre(id, x, y, radio, util) {
    const def = PD.TOWERS[id], k = def.kind;
    const alc = util && k !== 'farm' && k !== 'support' && def.base.range < 5000 ? def.base.range * 0.8 : 0;
    let best = null, bd = radio * radio;
    const x0 = radio === Infinity ? 0 : Math.max(0, Math.floor((x - radio) / 10)), x1 = radio === Infinity ? W / 10 : Math.min(W / 10, Math.ceil((x + radio) / 10));
    const y0 = radio === Infinity ? 0 : Math.max(0, Math.floor((y - radio) / 10)), y1 = radio === Infinity ? H / 10 : Math.min(H / 10, Math.ceil((y + radio) / 10));
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
      const gx = i * 10, gy = j * 10, d = (gx - x) * (gx - x) + (gy - y) * (gy - y);
      if (d >= bd || !game.canPlace(id, gx, gy)) continue;
      if (alc && !cercaCamino(gx, gy, alc)) continue;
      best = { x: gx, y: gy }; bd = d;
    }
    return best;
  }
  // el punto del camino donde caerían unos pinchos, cerca de (x, y)
  function caminoCerca(x, y) {
    let best = null, bd = Infinity;
    for (let gx = 10; gx < W; gx += 20) for (let gy = 10; gy < H; gy += 20) {
      const d = (gx - x) * (gx - x) + (gy - y) * (gy - y);
      if (d >= bd) continue;
      const at = game.spikeSpot(gx, gy);
      if (at) { best = at; bd = d; }
    }
    return best;
  }
  // dónde aparece el fantasma: cerca del último sitio usado (o del centro), en un lugar que sirva;
  // el Poder del Reino, sobre el enemigo más adelantado
  function puntoInicial(id) {
    const ref = ui.ultimo || { x: W / 2, y: H / 2 };
    if (id === PODER) {
      let e0 = null;
      for (const e of game.enemies) if (!e.dead && e.x !== undefined && (!e0 || e.dist > e0.dist)) e0 = e;
      return e0 ? { x: e0.x, y: e0.y } : { x: W / 2, y: H / 2 };
    }
    if (id === PINCHOS) return caminoCerca(ref.x, ref.y) || { x: W / 2, y: H / 2 };
    return lugarLibre(id, ref.x, ref.y, Infinity, true) || lugarLibre(id, ref.x, ref.y, Infinity, false) || { x: ref.x, y: ref.y };
  }
  // al soltar: si la torre quedó donde no se puede, al sitio libre más cercano (si hay uno a mano)
  function acomoda() {
    const id = ui.placing, p = ui.mouse;
    if (!id || !p || id === PODER) return;
    if (id === PINCHOS) { if (!game.spikeSpot(p.x, p.y)) { const at = caminoCerca(p.x, p.y); if (at && Math.hypot(at.x - p.x, at.y - p.y) < 60) ui.mouse = at; } return; }
    if (game.canPlace(id, p.x, p.y)) return;
    const q = lugarLibre(id, p.x, p.y, 45, false);
    if (q) ui.mouse = q;
  }
  // por qué no se puede (o '' si se puede)
  function motivoNo(id, x, y) {
    if (id === PODER) return game.poderListo() ? '' : game.active ? 'Aún se está cargando' : 'Se lanza durante una ronda';
    if (id === PINCHOS) {
      if (game.spikes.length >= PD.PINCHOS.max) return `Ya hay ${PD.PINCHOS.max} montones`;
      if (game.money < game.spikeCost()) return `Te faltan ${fmt(game.spikeCost() - game.money)} de oro`;
      return game.spikeSpot(x, y) ? '' : 'Tíralos sobre el camino';
    }
    const def = PD.TOWERS[id];
    if (def.hero && game.hasHero()) return 'Ya tienes un héroe en el mapa';
    if (game.canPlace(id, x, y)) return game.money < game.towerCost(id) ? `Te faltan ${fmt(game.towerCost(id) - game.money)} de oro` : '';
    for (const t of game.towers) if (Math.hypot(x - t.x, y - t.y) < t.def.size + def.size + PD.TOWER_GAP) return 'Muy cerca de otra torre';
    if (cercaCamino(x, y, PD.PATH_HALF + def.size - 3)) return 'Encima del camino';
    return 'Aquí no se puede';
  }
  // El panel de confirmar (tapa la tienda mientras se coloca): qué es, cuánto cuesta, ✔ y ✕.
  let colocaKey = '';
  function renderColoca() {
    const box = $('#coloca');
    if (!ui.fantasma || !ui.placing || !game) { box.classList.add('hidden'); colocaKey = ''; return; }
    box.classList.remove('hidden');
    const id = ui.placing;
    if (colocaKey !== id) {
      colocaKey = id;
      let nombre, sub, desc, ico, verbo;
      if (id === PODER) { const P = PD.PODERES[game.L.poder]; nombre = P.icon + ' ' + P.name; sub = 'Poder del Reino'; desc = P.desc; verbo = 'Lanzar'; }
      else if (id === PINCHOS) { nombre = 'Pinchos'; sub = 'Trampa · sobre el camino'; desc = `Cada enemigo de tierra que pasa encima recibe un golpe y gasta una púa (${PD.PINCHOS.puas} por montón). Duran hasta gastarse.`; verbo = 'Tirar'; ico = 'pinchos'; }
      else { const d = PD.TOWERS[id]; nombre = (d.hero ? '♛ ' : '') + d.name; sub = d.hero ? 'Héroe · uno por partida' : (DTYPE[d.base.dtype] || 'Apoyo'); desc = d.desc; verbo = 'Colocar'; ico = id; }
      box.innerHTML = `
        <div class="inf-head">${ico ? '<canvas width="96" height="96"></canvas>' : ''}<div><h3>${nombre}</h3><div class="sub">${sub}</div></div></div>
        <div class="col-acts"><button class="btn" id="col-no">✕ Cancelar</button><button class="btn go" id="col-si"><span class="cv">✔ ${verbo}</span><span class="cst"></span></button></div>
        <div class="col-estado"></div>
        <div class="col-tip">👆 Arrastra en el mapa para moverla, o toca donde la quieras.</div>
        <p class="col-desc">${desc}</p>`;
      const c = box.querySelector('canvas');
      if (c && ico === 'pinchos') { const x = c.getContext('2d'); x.save(); x.scale(96 / 34, 96 / 34); PD.drawSpikes(x, 17, 18, 1); x.restore(); }
      else if (c) towerIcon(c, ico, [0, 0]);
      box.querySelector('#col-no').addEventListener('click', () => setPlacing(null));
      box.querySelector('#col-si').addEventListener('click', confirmaColoca);
    }
    estadoColoca();
  }
  function estadoColoca() {
    if (!ui.fantasma || !ui.placing || !game || !ui.mouse) return;
    const id = ui.placing, box = $('#coloca'), p = ui.mouse;
    const no = motivoNo(id, p.x, p.y);
    const e = box.querySelector('.col-estado'), si = box.querySelector('#col-si');
    if (!e || !si) return;
    e.textContent = no ? '✘ ' + no : id === PODER ? '✔ Listo para lanzar' : '✔ Buen lugar';
    e.classList.toggle('no', !!no);
    si.disabled = !!no;
    const c = id === PODER ? 0 : id === PINCHOS ? game.spikeCost() : game.towerCost(id);
    si.querySelector('.cst').textContent = c ? ' · ' + fmt(c) : '';
  }
  function confirmaColoca() {
    const id = ui.placing, p = ui.mouse;
    if (!game || !id || !p || !ui.fantasma) return;
    if (id === PODER) {
      const ok = rec.poder(p.x, p.y);
      sfx(ok ? 'place' : 'error', p.x);
      if (ok) setPlacing(null);
      return;
    }
    if (id === PINCHOS) {
      const sp = rec.pinchos(p.x, p.y);
      sfx(sp ? 'place' : 'error', p.x);
      if (sp) { ui.ultimo = { x: p.x, y: p.y }; setPlacing(null); guardaQuieto(); }
      return;
    }
    const t = rec.colocar(id, p.x, p.y);
    if (!t) { sfx('error', p.x); estadoColoca(); return; }
    sfx('place', p.x);
    ui.ultimo = { x: p.x, y: p.y };
    setPlacing(null);
    guardaQuieto();
    ui.selected = t; renderInfo();
  }

  window.addEventListener('keydown', ev => {
    if (screen !== 'game' || !game) return;
    if (ui.modal) { if (ev.key === 'Escape' && ui.paused && !game.over) { closeModal(); ui.paused = false; } return; }
    const k = ev.key;
    if (k === ' ') { ev.preventDefault(); if (game.active) cycleSpeed(); else startRound(); return; }
    if (k === 'Enter' && ui.fantasma) { confirmaColoca(); return; }
    if (k === 'Escape') { if (ui.placing) setPlacing(null); else if (ui.selected) { ui.selected = null; renderInfo(); } else openPause(); return; }
    if (k === 'f' || k === 'F') { cycleSpeed(); return; }
    if (k === 'p' || k === 'P') { openPause(); return; }
    if (k === 'm' || k === 'M') { setMuted(!save.settings.muted); return; }
    if (k === 'k' || k === 'K') { setPlacing(ui.placing === PINCHOS ? null : PINCHOS); return; }
    if (k === 'h' || k === 'H') { const id = PD.heroOf(game.li); if (id && !game.hasHero()) setPlacing(ui.placing === id ? null : id); else if (!id) eligeHeroe(); return; }
    if ((k === 'v' || k === 'V') && game.era3) { apuntaPoder(); return; }
    const hi2 = HOTKEYS.indexOf(k.toLowerCase());
    if (hi2 >= 0) { const id = shopTowers(game.li, game.ve)[hi2]; if (id) setPlacing(ui.placing === id ? null : id); return; }
    if (ui.selected) {
      if (k === 'z' || k === 'Z') doUpgrade(0);
      else if (k === 'x' || k === 'X') doUpgrade(1);
      else if (k === 'Delete' || k === 'Backspace') doSell();
      else if (k === 'Tab' && ui.selected.def.targeting) {
        ev.preventDefault();
        const i = MODES.findIndex(m => m[0] === ui.selected.mode);
        rec.modo(ui.selected, MODES[(i + 1) % MODES.length][0]); guardaQuieto(); renderInfo();
      }
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && game && !ui.modal && game.active) openPause(); });

  function drainSounds() {
    const q = game.sounds;
    if (q && q.length) { for (let i = 0; i < q.length; i += 2) AU.play(q[i], q[i + 1]); q.length = 0; }
    AU.setIntensity(game.bosses.length && !game.over ? 1 : 0);
  }

  // ------------------------------ Repetición ------------------------------
  // Una partida guardada, rehecha en este mismo lienzo y al ritmo de quien la pide (el
  // panel de Videos): sin bucle propio y sin guardar ni mandar nada; suena solo con `suena`.
  if (PARAMS.get('repite') === '1') {
    window.__repite = p => {
      const vista = { vt: 0, selected: null, placing: null, mouse: null, lw: 1 };
      let R, resto, cartel, tras = 0, suena = false;
      cv.width = W * 2; cv.height = H * 2;
      // El cuadro: el reino entero arriba y, abajo, una cámara que sigue de cerca al jefe
      // o al enemigo que va más adelante.
      const CW = 1080, CA = Math.round(CW * H / W), CC = 600, ZOOM = 2.3, HUECO = 14;
      const cuadro = document.createElement('canvas'), q = cuadro.getContext('2d'), mira = { x: W / 2, y: H / 2, listo: false };
      cuadro.width = CW; cuadro.height = CA + HUECO + CC;
      const sigue = dt => {
        let m = null, mejor = -1;
        for (const e of R.game.enemies) { if (e.dead || e.dist < 0) continue; const v = (e.d.boss ? 1e6 : 0) + e.dist; if (v > mejor) { mejor = v; m = e; } }
        if (!m) return;
        const k = mira.listo ? 1 - Math.exp(-dt * 3.5) : 1; mira.listo = true;
        mira.x += (m.x - mira.x) * k; mira.y += (m.y - mira.y) * k;
      };
      const avisa = () => {
        for (const ev of R.game.events) {
          if (ev.type === 'roundStart') cartel = { t: `Ronda ${ev.round}`, v: 1.6 };
          else if (ev.type === 'boss') cartel = { t: `☠ ${ev.enemy.name || ev.enemy.d.name}`, v: 2.4 };
        }
        R.game.events.length = 0;
      };
      const rep = {
        ancho: cuadro.width, alto: cuadro.height,
        reinicia() { R = PR.repite(p); resto = 0; cartel = null; mira.listo = false; vista.vt = 0; PD.Render.lastT = 0; PD.Render.bgKey = ''; },
        avanza(ms) {
          resto += ms / 1000; vista.vt += ms / 1000; tras += ms / 1000;
          if (cartel && (cartel.v -= ms / 1000) <= 0) cartel = null;
          while (resto >= STEP) { if (suena && !R.game.sounds) R.game.sounds = []; resto -= STEP; if (!R.paso()) { resto = 0; break; } if (R.game.events.length) avisa(); }
        },
        pinta() {
          PD.Render.frame(ctx, R.game, vista);
          sigue(Math.min(0.2, tras)); tras = 0;
          const e = cv.width / W, aw = W / ZOOM, ah = aw * CC / CW, x = Math.max(0, Math.min(W - aw, mira.x - aw / 2)), y = Math.max(0, Math.min(H - ah, mira.y - ah / 2));
          q.fillStyle = '#0c0614'; q.fillRect(0, 0, CW, cuadro.height);
          q.imageSmoothingQuality = 'high'; q.drawImage(cv, x * e, y * e, aw * e, ah * e, 0, CA + HUECO, CW, CC);
          if (cartel) {
            ctx.save(); ctx.globalAlpha = Math.min(1, cartel.v / 0.4);
            ctx.font = '700 54px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
            ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(12,6,20,0.85)'; ctx.fillStyle = '#ffe14d';
            ctx.strokeText(cartel.t, W / 2, H * 0.26); ctx.fillText(cartel.t, W / 2, H * 0.26);
            ctx.restore();
          }
          q.drawImage(cv, 0, 0, CW, CA);
          // Lo que muestra la cámara, marcado en el reino.
          const u = CW / W; q.strokeStyle = 'rgba(255,225,77,.75)'; q.lineWidth = 4; q.strokeRect(x * u, y * u, aw * u, ah * u);
          return cuadro;
        },
        marcador: () => [['Ronda', R.game.active ? R.game.round + 1 : R.game.round], ['Vidas', R.game.lives], ['Oro', Math.floor(R.game.money)]],
        suena(op) {
          const G = R.game;
          suena = true; AU.setMuted(false); AU.setVolumes(0.9, op.musica ? 0.7 : 0);
          if (op.musica) AU.playMusic(G.L.musica !== undefined ? G.L.musica : G.li); else AU.stopMusic();
          AU.init();
        },
        oye() {
          const G = R.game, q = G.sounds || [];   // la prueba puede empezar de nuevo la partida, con otro `game`
          for (let i = 0; i < q.length; i += 2) AU.play(q[i], q[i + 1]);
          q.length = 0; AU.setIntensity(G.bosses.length && !G.over ? 1 : 0);
        }
      };
      rep.reinicia();
      rep.dur = R.total * 1000 / 60 + 1200;
      return rep;
    };
    return;
  }

  // ---------------------------- Bucle principal ---------------------------
  let last = performance.now(), acc = 0, slowT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.1) dt = 0.1;
    if (screen === 'menu') { demoFrame(dt); return; }
    if (screen !== 'game' || !game) return;
    if (!ui.paused && !ui.modal) {
      acc += dt * ui.speed;
      ui.vt += dt * ui.speed;   // el reloj de la pantalla: sigue aunque el motor descanse entre rondas
      let steps = 0;
      while (acc >= STEP && steps < 12) { rec.tick(); acc -= STEP; steps++; }
      if (steps >= 12) acc = 0;
      if (ui.autoT > 0) { ui.autoT -= dt; if (ui.autoT <= 0) { ui.autoT = -1; startRound(); } }
    }
    handleEvents();
    if (!game) return;
    drainSounds();
    PD.Render.frame(ctx, game, ui);
    updateHud(false);
    updateAbilities();
    updatePoder();
    slowT -= dt;
    if (slowT <= 0) { slowT = 0.2; updateShop(); refreshInfo(); estadoColoca(); if (ui.selected && game.towers.indexOf(ui.selected) < 0) { ui.selected = null; renderInfo(); } }
  }
  requestAnimationFrame(loop);

  // ------------------------- Clasificación y monedas -------------------------
  // Lo que la tabla del club sabe de cada reino (tu ronda récord; null: aún no se sabe).
  // Cada ronda que la supera queda anotada (`save.pend`) y se manda a Juegos con la prueba
  // de la partida: la página la rehace (verifica/prodefender.js), la guarda (compacta, y
  // borrando la del récord anterior: una sola por reino) y eso paga monedasRonda(li) por
  // ronda. Lo anotado se borra cuando la tabla lo confirma; si la pestaña se cerró antes de
  // que la página lo guardara, se manda la próxima vez que se abra el juego (recorreTablas).
  const nube = PD.LEVELS.map(() => null), enviada = PD.LEVELS.map(() => 0);
  let verTabla = -1;
  function escuchaTabla(li) {
    if (!EN_LA_NUBE || verTabla === li || enPrueba(li)) return;
    verTabla = li; CLUB.category(PR.categoria(li));
    $('.pd-lado-tit').textContent = '🏆 ' + PD.LEVELS[li].name;
  }
  if (!EN_LA_NUBE) $('.pd-lado').hidden = true;
  function adoptaNube() {
    let cambio = false;
    nube.forEach((n, li) => {
      if (!n) return;
      if (n > (save.best[li] || 0)) { save.best[li] = n; cambio = true; }
      if (n >= PD.UNLOCK_ROUND && li < FILA - 1 && save.unlocked < li + 1) { save.unlocked = li + 1; cambio = true; }
      if (n >= PD.MAX_ROUND && !save.won[li]) { save.won[li] = true; cambio = true; }
    });
    if (cambio) writeSave();
    return cambio;
  }
  window.addEventListener('club-tabla', e => {
    const li = PR.reinoDe(e.detail && e.detail.categoria);
    if (li < 0) return;
    nube[li] = Math.max(nube[li] || 0, (e.detail.propio && e.detail.propio.puntos) || 0);
    if (save.pend[li] && nube[li] >= save.pend[li].r) { delete save.pend[li]; writeSave(); }   // ya está en la tabla
    if (adoptaNube() || screen === 'levels') { if (screen === 'levels') buildLevels(); }
    if (esperaTabla && esperaTabla.li === li) esperaTabla.listo();
  });
  // Al abrir, una pasada por las tablas para saber tus récords (y qué reinos tienes abiertos).
  // Los reinos aún en pruebas no tienen tabla que mirar.
  let esperaTabla = null;
  async function recorreTablas() {
    if (!EN_LA_NUBE) return;
    for (let li = 0; li < PD.LEVELS.length; li++) {
      if (game) return;   // ya se está jugando: esa tabla es la que se escucha
      if (enPrueba(li) || nube[li] !== null) continue;
      await new Promise(listo => {
        const t = setTimeout(() => { esperaTabla = null; listo(); }, 4000);
        esperaTabla = { li, listo: () => { clearTimeout(t); esperaTabla = null; listo(); } };
        verTabla = -1; escuchaTabla(li);
      });
    }
    if (!game) { let ul = 0; PD.LEVELS.forEach((L, li) => { if (li <= save.unlocked && li < PUB) ul = li; }); escuchaTabla(ul); if (screen === 'levels') buildLevels(); }
    // Lo que quedó anotado y la tabla no tiene (la pestaña se cerró antes de guardarlo).
    for (const k of Object.keys(save.pend)) if (!game || game.li !== +k) manda(+k);
  }
  // Una ronda que supera el récord: se anota con su prueba (se guarda con la partida local).
  function anota(li, ronda) {
    if (!EN_LA_NUBE || !rec || enPrueba(li)) return;
    const antes = Math.max(nube[li] || 0, enviada[li]);
    if (ronda <= antes || (save.pend[li] && save.pend[li].r >= ronda)) return;
    save.pend[li] = { r: ronda, t: rec.tiempo(), p: rec.prueba() };
    toast(`<b>¡Récord del reino: ronda ${ronda}!</b>Juegos la comprueba y te paga ${MONEDA} ${fmt((ronda - antes) * monedasRonda(li))}`, 'good', null, 3200);
  }
  // Manda a Juegos el récord anotado del reino, si la tabla todavía no lo tiene.
  function manda(li) {
    const P = save.pend[li];
    if (!EN_LA_NUBE || !P || enPrueba(li)) return;
    if (P.r <= Math.max(nube[li] || 0, enviada[li])) { if (P.r <= (nube[li] || 0)) { delete save.pend[li]; writeSave(); } return; }
    enviada[li] = P.r;
    CLUB.result({ categoria: PR.categoria(li), puntos: P.r, tiempo: P.t }, P.p);
    // Las monedas las avisa Juegos cuando termina de comprobar la partida (puede tardar unos segundos).
  }
  window.addEventListener('club-rechazo', e => {
    const li = PR.reinoDe(e.detail && e.detail.categoria);
    if (li < 0) return;
    const motivo = String(e.detail.motivo || '');
    // Un rechazo no se vuelve a mandar; «No se pudo comprobar…» (el verificador falló) sí, la próxima vez.
    if (save.pend[li] && !/^No se pudo comprobar/.test(motivo)) { delete save.pend[li]; writeSave(); }
    toast(`<b>Esta ronda no se guardó</b>${motivo.replace(/[<&]/g, '')}`, 'boss', null, 7000);
  });
  recorreTablas();
  // A medianoche de Chile se abre el reino del día: la pantalla de reinos se rehace sola
  // y se lee la tabla del recién abierto.
  let hoy = PD.diaChile();
  setInterval(() => {
    const d = PD.diaChile();
    if (d === hoy) return;
    hoy = d;
    if (screen === 'levels') buildLevels();
    if (screen === 'almanac') buildAlmanac(almTab);
    recorreTablas();
  }, 60000);
})();
