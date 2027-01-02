// @controles: tactil teclado  (teclado, mando o controles táctiles; la tienda también con clic)
/* Pro BoxHead — el juego: un canvas visto desde arriba, en tres cuartos.
   Lo que se ve (modelos de cubos en 3D falso, muros, el suelo que guarda la
   sangre, los efectos) está en `grafico.js`; los sonidos, en `audio.js`.

   **Una sola forma de jugar, sola o en sala.** En práctica todo es local:
   este marco dirige a los enemigos y lleva el nivel. En una sala
   (`?modo=online`) el marco habla con su cartero
   (`colabtex/src/juegos/boxhead.js`) y por él con los demás marcos:

   - **Cada uno manda su propio estado** unas doce veces por segundo
     (posición, vida, arma, puntos, golpes, disparos). Viaja por la malla
     WebRTC, no por la base.
   - **Los enemigos los mueve uno solo, el director**: el primer asiento
     presente (y con la pestaña visible si hay alguno así). Publica a los
     enemigos dentro de su estado (`zb`) y los demás los dibujan. Si se va,
     el siguiente adopta el último `zb` que vio y sigue desde ahí.
   - **Un golpe es una entrada de la lista `g`** del que lo da: `[id,
     destino, daño, arma, extra]`. El destino es un uid (lo aplica la
     víctima), `e:<id>` (un enemigo: lo aplica el director, que sabe a quién
     acreditar la baja), `o:<id>` (un objeto puesto) o `p` (una petición al
     director: poner un objeto, detonar las cargas, recoger una caja). Los ids
     solo crecen, así que cada marco aplica lo que pasa de su marca.
   - **Al registro solo va lo que decide la partida**: cuándo muere cada uno
     y, en cooperativo, cuándo se limpió un nivel (lo manda el director). */
(function () {
  'use strict';
  if (window.__boxhead) return;
  const D = window.BoxheadDatos, G = window.BoxheadGrafico, TS = D.TS, DIRS = D.DIRS;
  const fx = G.crearEfectos(), SND = window.BoxheadAudio.crear();
  const qs = new URLSearchParams(location.search);
  const ONLINE = qs.get('modo') === 'online' && window.parent !== window;
  /* En el Solo Club (`?club=1`, el marco que abre solo/club.js con conexion.js):
     una tabla por mapa con el nivel más alto al que llegaste, y cada partida
     manda su prueba para que la página la rehaga antes de guardarla. */
  const CLUB = !ONLINE && qs.get('club') === '1' && !!window.Club;
  // Abierto para rehacer una partida guardada (ver «Repetición», al final): sin bucle propio.
  const REPITE = !ONLINE && qs.get('repite') === '1';
  const CUENTA = qs.get('cuenta') || 'local';
  const catClub = m => 'club-boxhead-' + m;
  const PALETA = ['#e74c3c', '#3d8fe0', '#37c25b', '#f1c40f', '#a66bd6', '#e67e22', '#1abc9c', '#ecf0f1'];
  const OBJ = ['barril', 'muro', 'carga'];
  const VIDA_OBJ = { barril: 30, muro: 160, carga: 1e9 };
  const $ = id => document.getElementById(id);
  const cv = $('lienzo'), cx = cv.getContext('2d');
  const lee = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } };
  const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /* Raíz cuadrada y no Math.hypot: la raíz da el mismo número en todos los
     navegadores (IEEE), hypot no está obligado a eso, y una partida grabada
     tiene que rehacerse idéntica en otro motor de JavaScript. */
  const hyp = (x, y) => Math.sqrt(x * x + y * y);
  const dist = (ax, ay, bx, by) => hyp(bx - ax, by - ay);
  // `azar` es para lo que solo se ve (chispas, sacudidas); lo que decide la partida usa `rn`/`rz`.
  const azar = (a, b) => a + Math.random() * (b - a);
  /* **El azar del juego sale de una semilla** (mulberry32) en la práctica:
     misma semilla y mismas jugadas dan la misma partida, que es lo que
     permite rehacerla para verificar un récord del Solo Club. En una sala
     sigue siendo Math.random (el director manda y nadie rehace nada). */
  const mulberry32 = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let rng = Math.random;
  // La cuenta entra en la semilla (FNV-1a): una prueba copiada a otra cuenta ya no se rehace igual.
  const hashCuenta = u => { let h = 2166136261; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u.charCodeAt(i), 16777619); return h >>> 0; };
  const rn = () => rng();
  const rz = (a, b) => a + rng() * (b - a);
  // Gira `a` hacia `b` por el lado corto, una fracción `k`.
  const giraHacia = (a, b, k) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * Math.min(1, k); };
  const angDir = d => (d | 0) * Math.PI / 4;

  // ---------- estado ----------
  let cfg = null, M = null;
  let jugando = false, pausado = false, terminado = false;
  let marcador = { nivel: 1, caidos: [], bajas: {}, muertes: {}, puntos: {}, fuera: [], fin: null };
  /* Revivir en cooperativo (Fase 3.5): 3 s junto a la tumba de un compañero
     lo levantan (`revive` en el registro). `revive` lleva a quién y cuánto
     llevo; `vistoCaido`: el registro ya me cuenta caído (si después deja de
     contarme sin nivel nuevo, me revivieron). */
  const REVIVIR_T = 3;
  let revive = { u: '', t: 0, enviado: new Map() }, vistoCaido = false;
  // Un marcador «¡aquí!» (T): viaja en mi estado unos segundos.
  let ping = null, pingN = 0;
  /* Medallas (D.MEDALLAS) y récords por mapa de la práctica: del
     dispositivo, también sin cuenta. Rehaciendo una prueba o mirando no
     se gana nada. */
  const leeJSON = (k, d) => { try { const v = JSON.parse(lee(k, '')); return v && typeof v === 'object' ? v : d; } catch { return d; } };
  const medallas = new Set((leeJSON('boxhead.medallas', []) || []).filter(id => D.medallaDe(id)));
  const records = leeJSON('boxhead.records', {});
  const skinLibre = s => !s.medalla || medallas.has(s.medalla);
  let skinId = D.skin(lee('boxhead.skin', 'bambo')).id;
  if (!skinLibre(D.skin(skinId))) skinId = 'bambo';
  let mapaElegido = D.mapaValido(lee('boxhead.mapa', 'patio'));
  let ultimoId = 0;
  const nid = () => (ultimoId = ONLINE ? Math.max(ultimoId + 1, Date.now()) : ultimoId + 1);
  let T = 0, nivelLocal = 1, nivelVisto = 0, misBajas = 0;

  let yo = nuevoYo();
  function nuevoYo() {
    const ammo = D.ARMAS.map(a => (a.id === 0 ? Infinity : 0));
    return { x: 0, y: 0, d: 2, v: false, hp: 100, w: 0, pts: 0, chat: 0, mul: 1, maxMul: 1, combo: 0, comboMax: 1, k: 0, ammo,
      mc: 1, mcMax: 1, sinBaja: 0, tiene: new Set([0]), mejoras: new Set(), vt: {}, limpio: true, chatTot: 0, bajasPaso: 0, segunda: false, ign: 0, sinGolpe: 0, dronT: 0, booms: [], giro: 0, dorada: 0, arm: 0, pot: 0, nv: D.ARMAS.map(() => 0), bl: 0, cd: 0, mov: false, fija: false, muerto: false, cuentaP: 0, napC: 0, napalm: [], eco: null, nivelMuerte: 0, respawn: 0, inv: 0, fin: 0,
      // para la pantalla final: disparos y aciertos (perdigón a perdigón), bajas por arma y jefes
      st: { disp: 0, acierto: 0, armas: new Array(D.ARMAS.length).fill(0), jefes: 0 } };
  }

  /* Las ventajas elegidas al empezar cada nivel (D.VENTAJAS): `vt(id)` es
     su nivel, 0 si no se tiene. */
  function vt(id) { return (yo.vt && yo.vt[id]) || 0; }
  function hpMax() { return 100 + 20 * vt('aguante') + 50 * vt('titan') + (esZombi(cfg && cfg.yo) ? 60 : 0); }

  /* **Elegir una ventaja.** Al empezar cada nivel desde el 2 salen tres
     (D.sorteaVentajas, con el azar del juego: en la práctica, el de la
     semilla) y se elige con 1/2/3, ← ↑ → del mando o un clic. Es la
     acción 7 de la grabadora. Sin respuesta en D.ESPERA_VENTAJA segundos
     se queda la primera, dentro de la simulación, así que al rehacer pasa
     lo mismo. En la práctica la horda del nivel espera a la elección
     (simDirector); en línea nadie espera a nadie. */
  let eleccion = null;
  function alEmpezarNivel(n) {
    if (n - 1 >= 3 && yo.limpio && yo.v && !yo.muerto) medalla('limpio');
    yo.limpio = true;
    if (n >= 10) medalla('nivel10');
    if (n >= 20) medalla('nivel20');
    if (n >= 30) medalla('nivel30');
    if (n >= 40) medalla('nivel40');
    if (n >= 50) medalla('nivel50');
    if (n >= 75) medalla('nivel75');
    if (n >= 100) medalla('nivel100');
    if (ONLINE && n >= 5 && (cfg.jugadores || []).length > 1) medalla('equipo');
    anotaRecord(n);
    yo.botiN = 0; yo.armN = 0;
    /* Fase 4: sobrevivir a una noche paga (chatarra y furia dorada). */
    const nocheAntes = !versus() && !jefes() ? D.nocheDe(n - 1) : '';
    if (nocheAntes && yo.v && !yo.muerto) {
      const c = D.premioNoche(n - 1);
      yo.chat += c; yo.chatTot += c; yo.dorada = Math.max(yo.dorada || 0, D.DORADA_T);
      medalla('noche'); premio('🌙 Sobreviviste a la ' + D.NOCHES[nocheAntes].nombre.toLowerCase() + ': +' + c + ' de chatarra', 'mejora');
    }
    if (vt('fenix') && yo.v && !yo.muerto) yo.hp = Math.min(hpMax(), yo.hp + hpMax() / 2);   // Fase 4b: la mitad, no toda
    if (vt('coraza') && yo.v && !yo.muerto) yo.arm = Math.min(D.ARMADURA.max, (yo.arm || 0) + 25 * vt('coraza'));
    if (eleccion) eligeVentaja(0);
    let ops = D.sorteaVentajas(rn, yo.vt, ONLINE && (cfg.jugadores || []).length > 1, 3, versus() ? 0 : n);
    if (yo.curaUlt === n - 1) ops = ops.filter(id => id !== '_cura');   // la Curación del relleno, no dos rondas seguidas
    if (!ops.length) return;
    eleccion = { ops, t: D.ESPERA_VENTAJA };
    pintaEleccion(); son('premio');
  }
  function eligeVentaja(i) {
    if (!eleccion) return;
    const id = eleccion.ops[i];
    if (!id) return;
    const v = D.ventaja(id), n = (yo.vt[id] || 0) + 1;
    if (id[0] === '_') {   // relleno: cuando ya no queda ventaja que subir (D.RELLENO)
      if (v.chat) { yo.chat += v.chat; yo.chatTot += v.chat; }
      if (v.arm) yo.arm = D.ARMADURA.max;
      if (v.vida && yo.v && !yo.muerto) { yo.hp = hpMax(); yo.curaUlt = nivelVisto; }
      eleccion = null; pintaEleccion(); son('mejora'); premio(v.nom + ': ' + v.txt.toLowerCase(), 'mejora');
      return;
    }
    yo.vt[id] = n;
    if (id === 'aguante' && yo.v && !yo.muerto) yo.hp += 20;
    if (id === 'titan' && yo.v && !yo.muerto) yo.hp += 50;
    if (Object.values(yo.vt).reduce((a, b) => a + b, 0) >= 10) medalla('ventajas');
    if (D.VENTAJAS.filter(x => x.rar === 2 && yo.vt[x.id]).reduce((a, x) => a + yo.vt[x.id], 0) >= 3) medalla('epicas');
    eleccion = null; pintaEleccion();
    son('mejora'); premio(v.nom + (v.max > 1 ? ' ' + n : ''), 'mejora');
  }
  /* Un botón que se toca **mientras el otro pulgar mueve o dispara**: el
     navegador solo hace `click` con el primer dedo, así que el segundo se
     atiende al levantarlo (si no se movió: arrastrar es deslizar la tienda). */
  function alTocar(b, fn) {
    let id = null, x = 0, y = 0, ultimo = -1e9;
    b.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { id = e.pointerId; x = e.clientX; y = e.clientY; } });
    b.addEventListener('pointercancel', () => { id = null; });
    b.addEventListener('pointerup', e => {
      if (e.pointerId !== id) return;
      id = null;
      if (Math.hypot(e.clientX - x, e.clientY - y) > 14) return;
      ultimo = performance.now(); fn();
    });
    b.addEventListener('click', () => { if (performance.now() - ultimo > 600) fn(); });
  }
  const TECLA_EL = ['1', '2', '3'], MANDO_EL = ['←', '↑', '→'];
  function pintaEleccion() {
    const caja = $('eleccion');
    if (!eleccion) { caja.hidden = true; return; }
    const cartas = $('elecCartas');
    cartas.textContent = '';
    eleccion.ops.forEach((id, i) => {
      const v = D.ventaja(id), n = (yo.vt[id] || 0) + 1, b = document.createElement('button');
      b.type = 'button'; b.className = 'el-carta r' + v.rar + ' t-' + v.tipo;
      const k = document.createElement('kbd'); k.textContent = conMando() ? MANDO_EL[i] : TECLA_EL[i];
      const nom = document.createElement('b'); nom.textContent = v.nom + (v.max > 1 ? ' ' + n + '/' + v.max : '');
      const rar = document.createElement('small'); rar.textContent = D.RAREZAS[v.rar];
      const txt = document.createElement('span'); txt.textContent = v.txt;
      b.append(k, nom, rar, txt);
      b.tabIndex = -1;
      alTocar(b, () => { if (jugando && !terminado && !pausado && !quienPausa()) accion(7, i); });
      cartas.append(b);
    });
    caja.hidden = false;
  }
  function medalla(id) {
    if (repite || medallas.has(id) || !cfg || cfg.mirando) return;
    const m = D.medallaDe(id); if (!m) return;
    medallas.add(id); guarda('boxhead.medallas', JSON.stringify([...medallas]));
    premio(m.i + ' Medalla: ' + m.nom); son('premio');
    const s = D.SKINS.find(x => x.medalla === id);
    if (s) premio('Nuevo personaje: ' + s.nombre);
  }
  /* El récord en cada mapa: la ronda más alta y, con esa ronda, los puntos.
     Cuenta la práctica, el Club y las salas cooperativas (el mismo récord
     que la tabla `club-boxhead-<mapa>`, que también junta las dos), y el
     Club trae el de la nube (`club-record`). */
  function anotaRecord(n) {
    if (repite || !cfg || cfg.mirando || (ONLINE && cfg.variante !== 'coop')) return;
    const r = records[cfg.mapa] || { n: 0, pts: 0 };
    if (n > r.n || (n === r.n && yo.pts > r.pts)) { records[cfg.mapa] = { n, pts: yo.pts | 0 }; guarda('boxhead.records', JSON.stringify(records)); }
    if (D.MAPAS_CLASICOS.every(m => (records[m] || {}).n >= 10)) medalla('mapas');
  }
  if (CLUB) window.addEventListener('club-record', ev => {
    const d = ev.detail || {}, m = /^club-boxhead-(\w+)$/.exec(d.categoria || '');
    if (!m || !D.MAPAS[m[1]] || !Number.isInteger(d.puntos)) return;
    const r = records[m[1]] || { n: 0, pts: 0 };
    if (d.puntos > r.n) { records[m[1]] = { n: d.puntos, pts: 0 }; guarda('boxhead.records', JSON.stringify(records)); if (!jugando) pintaMenu(); }
  });
  /* Fase 4: las metas a la vista, debajo de la ronda: el próximo jefe, la
     próxima noche (cuando falta poco), la próxima medalla y tu récord. */
  function textoMetas() {
    const n = nivelObjetivo(), p = D.proximas(n), out = [];
    if (p.jefe !== undefined) out.push(p.jefe === n ? '💀 ¡ronda de jefe!' : '💀 jefe en ' + (p.jefe - n));
    if (p.noche !== undefined && p.noche - n <= 10) out.push(p.noche === n ? '🌙 ¡noche!' : '🌙 noche en ' + (p.noche - n));
    const rec = (records[cfg.mapa] || {}).n || 0;
    if (rec > 1) out.push(n > rec ? '★ ¡récord nuevo!' : '★ récord ' + rec);
    const mr = D.MEDALLAS_RONDA.find(([r, id]) => r > n && !medallas.has(id));
    if (mr) out.push('🏅 medalla en la ' + mr[0]);
    return out.join(' · ');
  }
  // Las ventajas que se tienen, en una línea («Filo 2 · Dron 1»).
  const listaVentajas = () => D.VENTAJAS.filter(v => vt(v.id)).map(v => v.nom + (v.max > 1 ? ' ' + vt(v.id) : '')).join(' · ');

  // El mundo: lo que simula el director y lo que los demás reflejan.
  const E = new Map(), O = new Map(), B = new Map();
  let F = [];
  const dir = { n: 0, q: 0, t: 0, ritmo: 1.5, m: [], x: [], pedido: 0, pedidoT: -99, cola: [] };
  let soyDir = false, ultimoZb = null, dirUid = null;
  const ocultas = new Set();           // cajas que recogí y el director aún no borró

  // La red.
  let V = {};                           // uid → último estado que llegó
  const R = new Map();                  // jugadores remotos, interpolados
  const marca = new Map();              // uid → mayor id de golpe aplicado
  const visto = { s: new Map(), n: new Map(), x2: new Map() };
  const vistosM = new Set(), vistosX = new Set();
  let misG = [];
  const pend = { s: [], n: [], x2: [] }, cur = { s: null, n: null, x2: null };

  // Proyectiles propios y ajenos (granadas, cohetes), solo de pantalla.
  let proy = [];

  /* ---------- la grabadora (solo la práctica) ----------
     La práctica avanza en pasos fijos de 1/60 s (`cuadro`) y `pasoN` cuenta
     los que ya se dieron. Lo que el jugador hace se anota con ese número:
     `[paso, 0, mov, vel, mira, botones]` cuando cambia lo que pide el
     teclado o el stick (`entradaPaso`), y `[paso, código, arg]` para cada
     acción suelta (`accion`: 1 cambiar de arma ±1, 2 elegir arma, 3
     detonar, 4 muro reforzado, 5 mejorar arma, 6 comprar el ítem i de
     D.TIENDA). Una acción entre dos pasos lleva el número de pasos dados,
     y el movimiento se lee dentro del paso siguiente con el mismo número:
     rehaciendo, antes de cada paso se aplica todo lo anotado con su número,
     en el orden en que se anotó. Con la semilla (`rng`) y el mapa, eso
     rehace la partida entera (`rehace`, lo usa el verificador del Club). */
  const PASO = 1 / 60, VE = 12, MAX_JUGADAS = 200000;
  let pasoN = 0, pasoNivel = 0, finPaso = -1, graba = null, repite = null, acumula = 0, forzada = null;
  const idxTienda = id => D.TIENDA.findIndex(x => x.id === id);
  // Teclas de arma: la posición en ARMAS_J (los ids 8 y 9 no son armas del jugador).
  const TECLAS_ARMA = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
  const TECLA_ARMA = Object.fromEntries(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'].map((c, i) => [c, i]));
  const ACCIONES = [null, s => cicla(s < 0 ? -1 : 1), i => eligeArma(i | 0), () => detona(), () => ponBlindado(), i => subeArma(i | 0),
    i => { const t = D.TIENDA[i | 0]; if (t) compra(t.id); }, i => eligeVentaja(i | 0)];
  function accion(cod, a = 0) {
    if (graba && jugando && !terminado && graba.j.length < MAX_JUGADAS) graba.j.push([pasoN, cod, a]);
    ACCIONES[cod](a);
  }

  // ---------- entrada ----------
  const teclas = new Set();
  const TECLA_TIENDA = {};
  for (const t of D.TIENDA) TECLA_TIENDA['Key' + t.tecla] = t.id;
  addEventListener('keydown', e => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat && e.code !== 'Space') { teclas.add(e.code); return; }
    teclas.add(e.code);
    SND.inicia();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (jugando && !terminado) ponPausa(!pausado); return; }
    if (!jugando || pausado || quienPausa()) return;
    if (eleccion && /^Digit[1-3]$/.test(e.code)) { accion(7, +e.code.slice(5) - 1); return; }
    if (!yo.v || yo.muerto) return;
    if (e.code === 'KeyQ') accion(1, -1);
    else if (e.code === 'KeyE') accion(1, 1);
    else if (e.code === 'KeyX') accion(3);
    else if (e.code === 'KeyF') accion(4);
    else if (e.code === 'KeyU') accion(5, yo.w);
    else if (e.code === 'KeyT') marcaAqui();
    else if (TECLA_ARMA[e.code] !== undefined) { const a = D.ARMAS_J[TECLA_ARMA[e.code]]; if (a) accion(2, a.id); }
    else { const t = TECLA_TIENDA[e.code]; if (t) accion(6, idxTienda(t)); }
  });
  addEventListener('keyup', e => teclas.delete(e.code));
  addEventListener('blur', () => teclas.clear());

  /* **El mando.** El stick izquierdo lo lee el juego (`pasoYo`, no como
     WASD): ocho direcciones con histéresis (`D.dirStick`, para que una
     diagonal no tirite) y, poco inclinado, el personaje gira sin avanzar;
     más inclinado, camina más rápido. El stick derecho mira sin moverse, en
     las mismas ocho direcciones, y LT fija hacia dónde se mira: así se
     retrocede disparando de frente. La cruceta compra junto a un puesto $
     (↑ munición, → armadura, ↓ botiquín, ← potencia); lejos de él cambia de
     arma (← →), toma la mejor (↑) o pone un muro reforzado (↓). */
  const enJuego = () => jugando && !terminado && !pausado && !quienPausa() && !!cfg && !cfg.mirando && yo.v && !yo.muerto;
  // Con la elección de ventaja abierta, ← ↑ → eligen la primera, la segunda o la tercera.
  const cruceta = (cerca, lejos, el) => () => {
    if (el !== undefined && eleccion && jugando && !terminado && !pausado && !quienPausa()) { accion(7, el); return; }
    if (enJuego()) (tiendaCerca() ? cerca : lejos)();
  };
  const mejorArma = () => { const l = disponibles(); if (l.length) accion(2, l[l.length - 1]); };
  const compraM = id => () => accion(6, idxTienda(id));
  const MANDO_TIENDA = { balas: 'arriba', armadura: 'der', botiquin: 'abajo', potencia: 'izq', blindado: 'b' };
  if (window.Mando) Mando.configura({
    stick: null, flechas: false,
    botones: {
      a: 'Space', rt: 'Space', lb: 'KeyQ', rb: 'KeyE', x: 'KeyX',
      y: () => { if (enJuego()) accion(5, yo.w); },
      b: () => { if (enJuego()) { if (tiendaCerca()) accion(6, idxTienda('blindado')); else accion(4); } },
      arriba: cruceta(compraM('balas'), mejorArma, 1),
      der: cruceta(compraM('armadura'), () => accion(1, 1), 2),
      abajo: cruceta(compraM('botiquin'), () => accion(4)),
      izq: cruceta(compraM('potencia'), () => accion(1, -1), 0),
      start: () => { if (jugando && !terminado) ponPausa(!pausado); },
    },
    menu: () => !jugando || pausado || terminado,
    inicio: '#jugar',
    zonas: [{ sel: '#ayuda' }, { sel: '#menuAyuda' }],
    pistas: [['stickL', 'moverte'], ['stickR', 'mirar sin moverte'], ['lt', 'fijar dirección'], ['a rt', 'disparar'], ['lb rb', 'cambiar arma'], ['x', 'detonar cargas'],
      ['b abajo', 'muro reforzado'], ['dpad', 'comprar junto al $'], ['y', 'mejorar el arma en el $'], ['start', 'pausa']],
  });
  const leeMando = () => { const m = window.Mando && Mando.estado ? Mando.estado() : null; return m && m.modo === 'juego' ? m : null; };
  const conMando = () => !!(window.Mando && Mando.conectado && Mando.conectado());
  // Un botón dicho para quien juega: el del mando si hay uno conectado, si no la tecla.
  const boton = (tecla, b) => conMando() ? Mando.glifo(b) : tecla;
  let dirL = -1, dirR = -1;

  /* La vibración del mando (si lo deja el navegador): suave al disparar,
     fuerte en explosiones cercanas y al recibir un golpe. Se apaga en la
     pausa. Va aquí y no en `mando.js` para no cambiar el módulo común de
     34 páginas por un juego. */
  let vibraOn = lee('boxhead.vibra', '1') !== '0', vibraT = 0;
  function vibra(fuerte, debil, ms) {
    if (!vibraOn || !conMando()) return;
    const ahora = performance.now();
    if (ahora < vibraT && fuerte < 0.5) return;
    vibraT = ahora + 60;
    try {
      for (const p of navigator.getGamepads ? navigator.getGamepads() : []) {
        if (!p || !p.connected || !p.vibrationActuator) continue;
        p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: clamp(fuerte, 0, 1), weakMagnitude: clamp(debil, 0, 1) }).catch(() => {});
        break;
      }
    } catch {}
  }

  /* **Controles táctiles** (celular y tableta): un joystick que nace donde se
     apoya el pulgar en la mitad izquierda y botones a la derecha. Aparecen
     con el primer toque, o de entrada en una pantalla de puntero grueso, y
     el joystick se lee igual que el stick del mando. */
  const toque = { on: false, id: null, ox: 0, oy: 0, x: 0, y: 0, disp: false, fija: false };
  function armaTactil() {
    const zona = $('tZona'), palo = $('tPalo');
    if (!zona || !palo) return;
    const bola = palo.firstElementChild, RT = 46;
    zona.addEventListener('pointerdown', e => {
      if (toque.id !== null) return;
      e.preventDefault(); SND.inicia();
      toque.id = e.pointerId; toque.ox = e.clientX; toque.oy = e.clientY; toque.x = toque.y = 0;
      try { zona.setPointerCapture(e.pointerId); } catch {}
      palo.style.left = e.clientX + 'px'; palo.style.top = e.clientY + 'px'; palo.style.bottom = 'auto'; palo.classList.remove('quieto'); bola.style.transform = '';
    });
    zona.addEventListener('pointermove', e => {
      if (e.pointerId !== toque.id) return;
      let dx = e.clientX - toque.ox, dy = e.clientY - toque.oy;
      const l = hyp(dx, dy);
      if (l > RT) { dx *= RT / l; dy *= RT / l; }
      toque.x = dx / RT; toque.y = dy / RT;
      bola.style.transform = 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px)';
    });
    const suelta = e => { if (e.pointerId !== toque.id) return; toque.id = null; toque.x = toque.y = 0; reposo(); };
    // Sin dedo encima se queda tenue en su esquina: antes desaparecía y no se sabía cómo caminar.
    function reposo() { palo.style.cssText = ''; bola.style.transform = ''; palo.classList.add('quieto'); }
    reposo();
    zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta);
    for (const b of document.querySelectorAll('#tBotones [data-t]')) {
      const k = b.dataset.t;
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); SND.inicia(); b.classList.add('on');
        if (k === 'disp') toque.disp = true;
        else if (k === 'fija') toque.fija = true;
        else if (k === 'pausa') { if (jugando && !terminado) ponPausa(!pausado); }
        else if (enJuego()) { if (k === 'ant') accion(1, -1); else if (k === 'sig') accion(1, 1); else if (k === 'muro') accion(4); else if (k === 'det') accion(3); }
      });
      const fin = () => { b.classList.remove('on'); if (k === 'disp') toque.disp = false; else if (k === 'fija') toque.fija = false; };
      b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin); b.addEventListener('pointerleave', fin);
    }
  }
  function muestraTactil() {
    if (toque.on) return;
    toque.on = true;
    document.documentElement.classList.add('tactil');
  }
  armaTactil();
  // Tocar un arma de la barra la elige: en el celular reemplaza a ◀ Arma ▶.
  $('armas').addEventListener('pointerdown', e => {
    const b = e.target.closest('.slot'); if (!b || !toque.on || !enJuego()) return;
    const a = D.ARMAS_J[[...$('armas').children].indexOf(b)];
    if (a && yo.tiene.has(a.id)) accion(2, a.id);
  });
  // «Gira el celular» (../gira.js) tapa la partida: la práctica no sigue detrás.
  addEventListener('gira', e => { if (e.detail.puesta && !ONLINE && jugando && !terminado && !pausado) ponPausa(true); });
  addEventListener('touchstart', muestraTactil, { passive: true });
  try { if (matchMedia('(pointer: coarse)').matches) muestraTactil(); } catch {}

  // ---------- el mapa ----------
  const celda = (tx, ty) => (tx < 0 || ty < 0 || tx >= M.ancho || ty >= M.alto) ? 1 : M.celdas[ty * M.ancho + tx];
  // Radio con el que se le pega (un jefe es más grande de lo que choca).
  const RG = k => D.ENEMIGOS[k].rg || D.ENEMIGOS[k].radio;
  /* **Rejilla de enemigos** (celdas de REJ px), para no mirar a todos en
     cada paso de una bala ni en la separación entre ellos. Se arma al
     empezar `pasoYo` y la vuelta de los enemigos del director. REJ cubre el
     mayor alcance que se busca (radio de jefe + 6 en una bala, dos radios
     en la separación) con margen para lo que se mueven en un paso, así que
     las 3×3 celdas de alrededor tienen a todos los que importan. Un enemigo
     muerto en el paso sigue en su celda: quien la usa mira `E.get(id)`. */
  const REJ = 40, rejE = new Map(), VEC = [];
  const claveRej = (cx, cy) => (cx + 512) * 4096 + (cy + 512);
  function armaRejilla() {
    rejE.clear();
    for (const e of E.values()) {
      const k = claveRej(Math.floor(e.x / REJ), Math.floor(e.y / REJ));
      let b = rejE.get(k); if (!b) rejE.set(k, b = []); b.push(e);
    }
  }
  // Los enemigos de las 3×3 celdas alrededor de (x, y). El arreglo se reusa: hay que soltarlo antes de volver a pedir.
  function vecinos(x, y) {
    const cx = Math.floor(x / REJ), cy = Math.floor(y / REJ);
    VEC.length = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const b = rejE.get(claveRej(cx + i, cy + j)); if (b) for (const e of b) VEC.push(e); }
    return VEC;
  }
  const solidoEn = (x, y) => celda(Math.floor(x / TS), Math.floor(y / TS)) !== 0;
  // El Excavador bajo tierra (est 1) o asomando (est 2): no se le puede pegar ni empujar.
  const bajoTierra = e => e.est > 0 && !!D.ENEMIGOS[e.k].cava;
  function cajaObj(o) {
    if (o.k === 'muro') return [o.x - TS / 2, o.y - TS / 2, o.x + TS / 2, o.y + TS / 2];
    if (o.k === 'barril') return [o.x - 9, o.y - 9, o.x + 9, o.y + 9];
    return null;
  }
  // ¿Choca un cuerpo de radio r en (x, y)? Devuelve true, el objeto o null.
  function choca(x, y, r, ign) {
    const x0 = Math.floor((x - r) / TS), x1 = Math.floor((x + r) / TS), y0 = Math.floor((y - r) / TS), y1 = Math.floor((y + r) / TS);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (celda(tx, ty) !== 0) return true;
    for (const o of O.values()) {
      if (ign && ign.has(o)) continue;
      const b = cajaObj(o);
      if (b && x + r > b[0] && x - r < b[2] && y + r > b[1] && y - r < b[3]) return o;
    }
    return null;
  }
  // Mueve por ejes; devuelve el objeto contra el que chocó, si fue uno.
  // Lo que ya se pisa al empezar no frena: un muro puesto encima (por otro
  // jugador, o por el retardo de la red) dejaba al cuerpo clavado en él.
  function encima(c, r) {
    let s = null;
    for (const o of O.values()) {
      const b = cajaObj(o);
      if (b && c.x + r > b[0] && c.x - r < b[2] && c.y + r > b[1] && c.y - r < b[3]) (s || (s = new Set())).add(o);
    }
    return s;
  }
  /* Cintas transportadoras (la Fábrica): el suelo empuja hacia su flecha a
     quien está encima, jugador o enemigo, a `VEL_CINTA` px/s. */
  function cinta(c, r, dt) {
    if (!M.cinta) return;
    const tx = Math.floor(c.x / TS), ty = Math.floor(c.y / TS);
    if (tx < 0 || ty < 0 || tx >= M.ancho || ty >= M.alto) return;
    const k = M.cinta[ty * M.ancho + tx];
    if (k) mover(c, DIRS[k - 1][0] * D.VEL_CINTA * dt, DIRS[k - 1][1] * D.VEL_CINTA * dt, r);
  }
  function mover(c, dx, dy, r) {
    let bloq = null;
    const ign = encima(c, r);
    if (dx) { const h = choca(c.x + dx, c.y, r, ign); if (!h) c.x += dx; else if (h !== true) bloq = h; }
    if (dy) { const h = choca(c.x, c.y + dy, r, ign); if (!h) c.y += dy; else if (h !== true) bloq = h; }
    return bloq;
  }
  function despejado(x1, y1, x2, y2) {
    const n = Math.ceil(dist(x1, y1, x2, y2) / 8);
    for (let i = 1; i < n; i++) if (solidoEn(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n)) return false;
    return true;
  }

  // ---------- configuración y arranque ----------
  function jugadores() { return cfg ? cfg.jugadores : []; }
  const fueraSet = () => new Set(marcador.fuera || []);
  const nombreDe = u => (jugadores().find(j => j.uid === u) || {}).nombre || 'Jugador';
  const ordenDe = u => { const j = jugadores().find(j => j.uid === u); return j ? j.orden : 0; };
  /* Versus por equipos (Fase 3.5): es un versus (todas las armas, volver a
     los 3 s, menos enemigos) en el que los del mismo equipo no se hieren.
     El equipo de cada uno llega en la config (`cfg.equipos`) y pinta su
     color: el nombre, el marcador y el «¡Aquí!». */
  const COLOR_EQ = { rojo: '#ff5a4d', azul: '#4da3ff', infectados: '#86e04a', humanos: '#efe9da' };
  const equipos = () => !!cfg && cfg.variante === 'equipos';
  /* Infectado (Fase 3.5): también es un versus, sin enemigos. Los
     infectados los dice el marcador; muerden en vez de disparar, corren
     más y aguantan más. Humanos e infectados son los dos «equipos». */
  const infectado = () => !!cfg && cfg.variante === 'infectado';
  const esZombi = u => infectado() && (marcador.infectados || []).includes(u);
  const equipoDe = u => (infectado() ? (esZombi(u) ? 'infectados' : 'humanos') : equipos() && cfg.equipos ? cfg.equipos[u] || '' : '');
  const aliado = (a, b) => !!equipoDe(a) && equipoDe(a) === equipoDe(b);
  const colorDe = u => COLOR_EQ[equipoDe(u)] || PALETA[ordenDe(u) % PALETA.length];
  const versus = () => !!cfg && (cfg.variante === 'versus' || cfg.variante === 'equipos' || cfg.variante === 'infectado');
  const AGUANTE_T = 180;                                   // segundos que tienen que aguantar los humanos
  const MORDISCO = { d: 34, cad: 0.55, alc: 24 };         // el ataque de un infectado
  // ¿Mis balas hieren a `u`? En versus sí; por equipos, solo a los del otro.
  const rival = u => versus() && !aliado(u, cfg.yo);
  // Modo jefes (Fase 3.5): reglas de cooperativo, pero cada nivel es un jefe.
  const jefes = () => !!cfg && cfg.variante === 'jefes';
  // El mutador de la sala (solo en línea); `mut('cristal')`, o el dato con `mutD()`.
  const mut = k => !!cfg && cfg.mut === k;
  /* Fase 4: la noche de la ronda que corre se suma al mutador de la sala
     (`D.mezclaMut`). La ronda es `dir.n`, que el director comparte en el zb. */
  const nocheAhora = () => (cfg && !versus() && !jefes() ? D.nocheDe(dir.n) : '');
  const eventoAhora = () => (cfg && !versus() && !jefes() ? D.eventoDe(dir.n) : '');
  let mutC = { k: null, v: {} };
  const mutD = () => {
    if (!cfg) return {};
    const m = cfg.mut || '', no = nocheAhora(), k = m + '|' + no;
    if (mutC.k !== k) mutC = { k, v: D.mezclaMut(m ? D.MUTADORES[m] : null, no ? D.NOCHES[no] : null) || {} };
    return mutC.v;
  };
  // El nivel que simula el director para un nivel de la sala.
  const nivelSim = n => (jefes() ? D.nivelJefes(n) : n);
  const activos = () => { const f = fueraSet(); return jugadores().filter(j => !f.has(j.uid)); };

  function cargaMundo(mapa) {
    M = D.cargaMapa(mapa);
    E.clear(); O.clear(); B.clear(); F = []; ocultas.clear();
    Object.assign(dir, { n: 0, q: 0, t: 0, ritmo: 1.5, m: [], x: [], pedido: 0, pedidoT: -99, cola: [] });
    // El suelo nuevo: guarda la sangre y las quemaduras hasta que acabe la partida.
    fx.ponSuelo(G.crearSuelo(M));
    proy = [];
    flujo = null; flujoL = null; tapadas = null; flujoT = 0;
  }

  function aparece() {
    const ps = M.spawnsP;
    let p = ps[ordenDe(cfg.yo) % ps.length];
    if (versus() && T > 1) {
      let mejor = -1;
      for (const c of ps) {
        let m = 1e9;
        for (const r of R.values()) if (r.v) m = Math.min(m, dist(c.x, c.y, r.x, r.y));
        for (const e of E.values()) m = Math.min(m, dist(c.x, c.y, e.x, e.y) * 1.5);
        if (m > mejor) { mejor = m; p = c; }
      }
    }
    yo.x = p.x; yo.y = p.y; yo.hp = hpMax(); yo.v = true; yo.muerto = false; yo.inv = 2;
    vistoCaido = false;
  }

  function empieza() {
    jugando = true; pausado = false;
    $('menu').hidden = true; $('pausa').hidden = true; $('fin').hidden = true; $('hud').hidden = false;
    if (!cfg.mirando) aparece();
    pintaArmas(true);
    if (infectado()) banner('INFECTADO · LOS HUMANOS AGUANTAN 3 MINUTOS');
    else if (equipos()) banner('POR EQUIPOS · ' + (equipoDe(cfg.yo) === 'rojo' ? 'ROJO' : 'AZUL') + ' · ' + (cfg.meta || 20) + ' BAJAS');
    else if (versus()) banner('VERSUS · ' + (cfg.meta || 10) + ' BAJAS');
    else if (jefes()) banner('MODO JEFES');
    if (cfg.mut) premio('Mutador: ' + mutD().nombre + ' · ' + mutD().txt);
  }

  /* Una partida de práctica: con semilla nueva (o la de una prueba, al
     rehacerla) y, si se juega de verdad, con la grabadora encendida. Todo
     lo que la simulación arrastra de una partida a otra se pone a cero
     aquí: rehacer varias pruebas seguidas en el mismo verificador tiene que
     dar lo mismo que rehacer cada una sola. */
  function practica(semilla, grabar = true, cuenta = CUENTA) {
    const s = semilla === undefined ? (Math.random() * 4294967296) >>> 0 : semilla >>> 0;
    const u = String(cuenta);
    rng = mulberry32((s ^ hashCuenta(u)) >>> 0);
    ultimoId = 0; pasoN = 0; pasoNivel = 0; finPaso = -1; acumula = 0;
    CH = []; armaUlt = 0; armaMuerte = -1; pend.s = []; pend.n = []; pend.x2 = [];
    // los ids vuelven a empezar: lo visto de la partida anterior taparía bajas de esta
    vistosM.clear(); vistosX.clear(); marca.clear(); for (const m of Object.values(visto)) m.clear(); ocultas.clear();
    graba = grabar ? { v: 1, ve: VE, u, m: D.ORDEN_MAPAS.indexOf(mapaElegido), s, j: [], ult: '' } : null;
    if (CLUB && grabar) Club.category(catClub(mapaElegido));
    cfg = { yo: 'yo', mirando: false, variante: 'coop', mapa: mapaElegido, meta: 0, semilla: 1,
      jugadores: [{ uid: 'yo', nombre: 'Tú', orden: 0 }] };
    marcador = { nivel: 1, caidos: [], bajas: {}, muertes: {}, puntos: {}, fuera: [], fin: null };
    terminado = false; pausado = false; nivelLocal = 1; nivelVisto = 0; T = 0;
    yo = nuevoYo(); eleccion = null; pintaEleccion();
    cargaMundo(mapaElegido);
    empieza();
    if (CLUB && grabar) Club.inmersivo(true);
  }

  // ---------- armas ----------
  // El arma con las mejoras del multiplicador y los niveles comprados en la tienda.
  const armaDe = i => D.conNivel(D.arma(i, yo.mejoras), yo.nv[i] || 0);
  const armaYo = () => armaDe(yo.w);
  // La habilidad del arma `i` si está al nivel máximo de tienda (D.ESPECIALES), o null.
  const especial = i => D.especialDe(i, yo.nv[i] || 0);
  const disponibles = () => [...yo.tiene].sort((a, b) => a - b).filter(i => i === 0 || yo.ammo[i] > 0);
  function eligeArma(i) {
    if (!yo.tiene.has(i) || (i !== 0 && !(yo.ammo[i] > 0))) return;
    if (yo.w !== i) { yo.w = i; yo.cd = Math.max(yo.cd, 0.15); son('cambia'); }
  }
  function cicla(s) {
    const l = disponibles(); if (!l.length) return;
    const i = l.indexOf(yo.w);
    eligeArma(l[(i + s + l.length) % l.length]);
  }
  function desbloquea(id, aviso) {
    if (!yo.tiene.has(id)) { yo.tiene.add(id); yo.ammo[id] = D.ARMAS[id].ini; if (yo.tiene.size >= D.ARMAS_J.length && cfg && cfg.variante === 'coop') medalla('arsenal'); }   // en versus y en el modo jefes vienen todas de regalo
    if (aviso) premio(aviso);
  }

  function dispara() {
    if (yo.cd > 0 || !yo.v || yo.muerto) return;
    if (esZombi(cfg.yo)) { muerde(); return; }
    const a = Object.assign({}, armaYo());
    if (!(yo.ammo[yo.w] > 0)) { eligeArma(0); return; }
    yo.cd = a.cad / (1 + 0.08 * vt('gatillo'));
    // La minigun arranca lenta y gira más rápido mientras se mantiene el gatillo
    // (al máximo, «al rojo vivo»: ya arranca girando).
    if (a.gira) { if (especial(a.id)) yo.giro = 1; yo.cd /= 0.3 + 0.7 * yo.giro; yo.giro = Math.min(1, yo.giro + 0.06); }
    const esp = especial(a.id);
    if (a.d) a.d = Math.round(a.d * D.factorPotencia(yo.pot) * factorVentajas() * (yo.dorada > 0 ? D.DORADA : 1));
    const tiro = a.tipo === 'bala' || a.tipo === 'perdigon';
    if (tiro) {
      a.alc *= 1 + 0.15 * vt('mira'); a.pen = (a.pen || 0) + vt('perfora');
      if (vt('critico') && rn() < 0.1 * vt('critico')) a.d *= 2;
      if (esp && a.id === 12) a.pen += esp.pen;
      // pistola al máximo: cada 5.º disparo atraviesa a todos y pega el doble
      if (esp && a.id === 0 && ++yo.cuentaP % esp.cada === 0) { a.pen = 99; a.d *= esp.por; }
    }
    const ang = Math.atan2(DIRS[yo.d][1], DIRS[yo.d][0]);
    yo.av = ang;
    if (a.tipo === 'bala' || a.tipo === 'perdigon' || a.tipo === 'cohete') {
      // El arma patea hacia atrás y escupe su fogonazo (y el casquillo).
      yo.rec = 1;
      const bo = G.boca(yo.x, yo.y, ang, a.id, ESC);
      fx.fogonazo(bo[0], bo[1], bo[2], bo[3], ang, a.id);
      if (a.tipo !== 'cohete') fx.casquillo(yo.x, yo.y, ang, a.id === 2);
    }
    if (a.tipo === 'bala') {
      rayo(yo.x, yo.y, ang + (rn() - 0.5) * 2 * (a.desv || 0.012), a.alc, a.d, a.id, a.pen || 0);
      if (esp && a.id === 11) explota(finRayo.x, finRayo.y, esp.r, Math.round(a.d * esp.d), 11, nid(), true);
      if (esp && a.id === 1) rayo(yo.x, yo.y, ang + (rn() - 0.5) * 2 * (a.desv || 0.012) * 1.6, a.alc, a.d, a.id, a.pen || 0);
      gasta(); son(a.id === 1 || a.id === 12 ? 'uzi' : a.id === 11 ? 'lanza' : 'pistola');
      const fino = a.id === 1 || a.id === 12;
      vibra(fino ? 0.05 : 0.12, fino ? 0.25 : 0.35, fino ? 40 : 60);
    } else if (a.tipo === 'llama') {
      llama(yo.x, yo.y, ang, a, esp);
      gasta(); if (Math.random() < 0.25) son('fuego');
      vibra(0.04, 0.2, 30);
    } else if (a.tipo === 'rayo') {
      relampago(yo.x, yo.y, ang, a);
      gasta(); son('premio');
      sacude = Math.min(10, sacude + 1); vibra(0.3, 0.5, 80);
    } else if (a.tipo === 'perdigon') {
      descarga(a, ang);
      gasta();
      // al máximo, «doble cartucho»: otra descarga gratis un instante después (pasoYo)
      if (esp) yo.eco = { t: esp.tras, a, ang };
    } else if (a.tipo === 'granada' || a.tipo === 'cohete') {
      // cohetes al máximo: tres en abanico; granadas al máximo: se parten en racimo al explotar
      const angs = esp && a.tipo === 'cohete' ? [ang - esp.abre, ang, ang + esp.abre] : [ang];
      for (const an of angs) {
        const id = nid();
        lanza({ id, w: a.id, x: yo.x + Math.cos(an) * 12, y: yo.y + Math.sin(an) * 12, ang: an, mio: true, r: a.r, d: a.d, vel: a.vel, racimo: !!(esp && a.tipo === 'granada') });
        pend.n.push([id, a.id, Math.round(yo.x), Math.round(yo.y), Math.round(an * 100), Math.round(a.vel || 0)]);
      }
      gasta(); son(a.tipo === 'cohete' ? 'cohete' : 'lanza');
      if (a.tipo === 'cohete') { sacude = Math.min(10, sacude + 1.5); vibra(0.45, 0.6, 140); }
    } else if (a.tipo === 'objeto') {
      // al máximo: dos barriles lado a lado, o tres muros en fila, por una sola munición
      const lados = esp && a.obj === 'barril' ? [-0.7, 0.7] : esp && a.obj === 'muro' ? [0, -1, 1] : [0];
      let puso = 0;
      for (const l of lados) if (pon(a, l, esp && a.obj === 'carga')) puso++;
      if (puso) { gasta(); son('pon'); } else yo.cd = 0.1;
    }
    // Bala ígnea: cada 10 disparos (8, 6) uno estalla donde pegó.
    if (tiro && vt('ignea') && ++yo.ign >= 12 - 2 * vt('ignea')) {
      yo.ign = 0;
      explota(finRayo.x, finRayo.y, 42, Math.round(40 * factorVentajas()), a.id, nid(), true);
    }
  }
  /* Una descarga de escopeta. A quemarropa (cuatro perdigones o más en el
     mismo enemigo) el golpe se siente: pausa de impacto. */
  function descarga(a, ang) {
    const cuenta = new Map();
    for (let i = 0; i < a.perdigones; i++) {
      const e = rayo(yo.x, yo.y, ang + (i / (a.perdigones - 1) - 0.5) * a.abre + rz(-0.03, 0.03), a.alc * rz(0.85, 1), a.d, a.id, a.pen || 0);
      if (e) cuenta.set(e, (cuenta.get(e) || 0) + 1);
    }
    for (const [e, c] of cuenta) if (c >= 4 && dist(e.x, e.y, yo.x, yo.y) < 70) { impacto(0.045); break; }
    son('escopeta');
    sacude = Math.min(10, sacude + 2.6);
    vibra(0.55, 0.8, 120);
  }
  /* El daño que suman las ventajas: filo siempre, furia con poca vida y
     «en compañía» con un aliado cerca. */
  function factorVentajas() {
    let f = 1 + 0.1 * vt('filo');
    if (vt('furia') && yo.hp < 30) f *= 1.4;
    if (vt('compania')) for (const r of R.values()) if (r.v && dist(r.x, r.y, yo.x, yo.y) < TS * 4) { f *= 1 + 0.15 * vt('compania'); break; }
    return f * (mutD().dano || 1);
  }
  /* El dron: da vueltas sobre la cabeza y dispara al enemigo más cercano
     que vea. El disparo sale del jugador (lo que se dibuja vuela encima). */
  function pasoDron(dt) {
    if ((yo.dronT -= dt) > 0) return;
    let t = null, dd = 230;
    for (const e of E.values()) { const v = dist(yo.x, yo.y, e.x, e.y); if (v < dd && !bajoTierra(e) && despejado(yo.x, yo.y, e.x, e.y)) { dd = v; t = e; } }
    if (!t) { yo.dronT = 0.15; return; }
    yo.dronT = vt('dron') >= 2 ? 0.55 : 0.85;
    rayo(yo.x, yo.y, Math.atan2(t.y - yo.y, t.x - yo.x), 240, Math.round(14 * factorVentajas()), 0, 0);
    son('pistola', 140);
  }
  // Un infectado no dispara: muerde al humano que tenga delante.
  function muerde() {
    yo.cd = MORDISCO.cad; yo.rec = 1;
    const dv = DIRS[yo.d], l = hyp(dv[0], dv[1]);
    const px = yo.x + dv[0] / l * 14, py = yo.y + dv[1] / l * 14;
    yo.av = Math.atan2(dv[1], dv[0]);
    for (const [u, r] of R) if (r.v && rival(u) && dist(px, py, r.x, r.y) < MORDISCO.alc) {
      golpeaJugador(u, MORDISCO.d, 8); fx.sangre(r.x, r.y, yo.av, 6); son('mordida');
      break;
    }
  }
  function gasta() {
    if (yo.w === 0 || yo.ammo[yo.w] === Infinity || yo.dorada > 0 || mut('municion')) return;   // la furia dorada no gasta
    if (vt('infinita') && rn() < 0.3) return;   // Recámara infinita (legendaria)
    yo.ammo[yo.w]--;
    if (yo.ammo[yo.w] <= 0) { yo.ammo[yo.w] = 0; yo.vacio = 0.12; }   // a los 0,12 s vuelve a la pistola (pasoYo), por pasos y no con un reloj
  }

  // Bala instantánea: avanza de 4 en 4 px hasta lo primero que toque. Con
  // `pen` (mejora de penetración) atraviesa ese número de enemigos más,
  // perdiendo un 30 % de daño en cada uno; muros y barriles la paran siempre.
  const finRayo = { x: 0, y: 0 };
  function rayo(x, y, ang, alc, d, w, pen) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const heridos = new Set();
    yo.st.disp++;
    let l = 6, choque = false;
    for (; l < alc; l += 4) {
      const px = x + cs * l, py = y + sn * l;
      if (solidoEn(px, py)) { choque = true; break; }
      let pega = false;
      for (const o of O.values()) {
        const b = cajaObj(o);
        if (b && px > b[0] && px < b[2] && py > b[1] && py < b[3]) {
          if (o.k === 'barril') golpeaObjeto(o.id, d, w);
          pega = true; choque = true; break;
        }
      }
      if (pega) break;
      for (const e of vecinos(px, py)) {
        if (heridos.has(e) || E.get(e.id) !== e || bajoTierra(e)) continue;
        if ((px - e.x) ** 2 + (py - e.y) ** 2 < (RG(e.k) + 6) ** 2) {
          golpeaEnemigo(e, d, w, x, y); heridos.add(e); d *= 0.7;
          if (heridos.size > (pen || 0)) pega = true;
          break;
        }
      }
      if (pega) break;
      if (versus()) {
        for (const [u, r] of R) if (r.v && rival(u) && (px - r.x) ** 2 + (py - r.y) ** 2 < 121) { golpeaJugador(u, d, w); fx.sangre(r.x, r.y, ang, 5); pega = true; break; }
        if (pega) break;
      }
    }
    l = Math.min(l, alc);
    finRayo.x = x + cs * Math.max(0, l - 4); finRayo.y = y + sn * Math.max(0, l - 4);
    const bo = G.boca(x, y, ang, w, ESC);
    fx.trazo(bo[2], bo[3], x + cs * l, y + sn * l, bo[4], w === 2);
    if (choque) impactoMuro(x + cs * (l - 4), y + sn * (l - 4), ang, bo[4]);
    pend.s.push([nid(), w, Math.round(x), Math.round(y), Math.round(ang * 100), Math.round(l)]);
    if (heridos.size) yo.st.acierto++;
    return heridos.size ? heridos.values().next().value : null;
  }

  /* Lanzallamas: quema a todo enemigo (y en versus a todo rival) que esté en
     el cono, a la vista; atraviesa. Lo que se ve son llamas que salen de la
     boca; a los demás les llega como un disparo de alcance `alc`. */
  function llama(x, y, ang, a, esp) {
    const cs = Math.cos(ang), sn = Math.sin(ang), med = a.abre / 2;
    yo.st.disp++;
    let pego = false;
    for (const e of [...E.values()]) {
      if (bajoTierra(e)) continue;
      const dx = e.x - x, dy = e.y - y, l = hyp(dx, dy);
      if (l > a.alc + RG(e.k) || l < 1) continue;
      if (Math.acos(clamp((dx * cs + dy * sn) / l, -1, 1)) > med + RG(e.k) / l) continue;
      if (!despejado(x, y, e.x, e.y)) continue;
      golpeaEnemigo(e, a.d, a.id, x, y); pego = true;
    }
    if (versus()) for (const [u, r] of R) {
      if (!r.v || !rival(u)) continue;
      const dx = r.x - x, dy = r.y - y, l = hyp(dx, dy);
      if (l < 1 || l > a.alc || Math.acos(clamp((dx * cs + dy * sn) / l, -1, 1)) > med || !despejado(x, y, r.x, r.y)) continue;
      golpeaJugador(u, a.d, a.id);
    }
    if (pego) yo.st.acierto++;
    const lib = libreHasta(x, y, ang, a.alc);
    dibujaLlama(cfg.yo, x, y, ang, lib, a.abre);
    /* Napalm (al máximo): cada pocos disparos un charco donde termina el
       chorro, que quema a los enemigos encima (pasoNapalm). El 7.º campo
       del tiro avisa a los demás para que lo vean arder. */
    let charco = 0;
    if (esp && ++yo.napC % 5 === 0) {
      const px = x + Math.cos(ang) * lib * 0.85, py = y + Math.sin(ang) * lib * 0.85;
      yo.napalm.push({ x: px, y: py, t: esp.t, tick: 0, d: Math.max(1, Math.round(a.d * esp.d)) });
      if (yo.napalm.length > esp.tope) yo.napalm.shift();
      napalmVisto(px, py, esp.t);
      charco = 1;
    }
    pend.s.push([nid(), a.id, Math.round(x), Math.round(y), Math.round(ang * 100), Math.round(lib)].concat(charco ? [1] : []));
  }
  // Los charcos que arden en pantalla (míos y de otros): solo se dibujan.
  const NAPALM = [];
  function napalmVisto(x, y, t) { NAPALM.push({ x, y, t }); if (NAPALM.length > 30) NAPALM.shift(); }
  function pasoNapalm(dt) {
    const esp = D.ESPECIALES[10];
    for (const c of yo.napalm) {
      c.t -= dt;
      if ((c.tick -= dt) > 0) continue;
      c.tick = esp.cada;
      for (const e of [...E.values()]) if (!bajoTierra(e) && dist(c.x, c.y, e.x, e.y) < esp.r + RG(e.k) * 0.5) golpeaEnemigo(e, c.d, 10, c.x, c.y);
    }
    if (yo.napalm.length && yo.napalm[0].t <= 0) yo.napalm = yo.napalm.filter(c => c.t > 0);
  }
  // Hasta dónde llega el chorro antes de un muro (solo para dibujarlo).
  function libreHasta(x, y, ang, l) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let d = 10; d < l; d += 6) if (solidoEn(x + cs * d, y + sn * d)) return d;
    return l;
  }
  /* El chorro de fuego (el mío o el de otro): partículas desde la boquilla
     y una luz que alumbra el cono mientras se dispara, también en el Apagón. */
  const luzLlama = new Map();
  function dibujaLlama(u, x, y, ang, l, abre) {
    const bo = G.boca(x, y, ang, 10, ESC);
    fx.llamarada(bo[2], bo[3], bo[4], ang, l, abre || D.ARMAS[10].abre);
    luzLlama.set(u, { x: x + Math.cos(ang) * l * 0.55, y: y + Math.sin(ang) * l * 0.55, r: 60 + l * 0.7, t: 0.14, t0: 0.14 });
  }
  /* Rayo: pega al enemigo a la vista más cercano delante (a menos de 20°
     del frente, dentro de `alc`) y salta de uno en uno a `saltos` más, cada
     salto a menos de `salto` px, con un 20 % menos de daño. */
  const RAYOS = [];
  function relampago(x, y, ang, a) {
    yo.st.disp++;
    const cs = Math.cos(ang), sn = Math.sin(ang), ya = new Set(), pts = [[x, y - 16]];
    let t = null, bd = a.alc;
    for (const e of E.values()) {
      if (bajoTierra(e)) continue;
      const dx = e.x - x, dy = e.y - y, l = hyp(dx, dy);
      if (l > bd || l < 1 || (dx * cs + dy * sn) / l < Math.cos(0.35) || !despejado(x, y, e.x, e.y)) continue;
      bd = l; t = e;
    }
    // al máximo, «tormenta»: más saltos, más largos y sin perder fuerza
    const esp = especial(a.id), saltos = (a.saltos || 0) + (esp ? esp.saltos : 0), largo = (a.salto || 110) * (esp ? esp.salto : 1);
    let d = a.d, cx0 = x, cy0 = y;
    for (let i = 0; t && i <= saltos; i++) {
      ya.add(t); pts.push([t.x, t.y - 14]);
      golpeaEnemigo(t, Math.round(d), a.id, cx0, cy0);
      cx0 = t.x; cy0 = t.y; if (!esp) d *= 0.8;
      let sig = null, sd = largo;
      for (const e of E.values()) {
        if (ya.has(e) || bajoTierra(e)) continue;
        const l = dist(cx0, cy0, e.x, e.y);
        if (l < sd && despejado(cx0, cy0, e.x, e.y)) { sd = l; sig = e; }
      }
      t = sig;
    }
    if (pts.length > 1) yo.st.acierto++;
    else pts.push([x + cs * a.alc * 0.6, y + sn * a.alc * 0.6 - 16]);
    RAYOS.push({ pts, t: 0.2 }); if (RAYOS.length > 30) RAYOS.shift();   // sin pantalla nadie los apaga
    const l = Math.round(dist(x, y, pts[1][0], pts[1][1] + 16));
    pend.s.push([nid(), a.id, Math.round(x), Math.round(y), Math.round(ang * 100), l]);
  }

  function lanza(p) {
    const a = D.ARMAS[p.w];
    // El cohete atraviesa al primer enemigo común (le pega medio golpe) y revienta en el siguiente.
    if (a.tipo === 'cohete') { const v = p.vel || a.vel; p.vx = Math.cos(p.ang) * v; p.vy = Math.sin(p.ang) * v; p.t = 1.4; p.z = 0; p.pasa = 1; p.ya = new Set(); }
    else {
      // una granadita del racimo viaja lenta y explota antes (la reconoce por `vel`)
      const v = p.vel && p.vel < 200 ? p.vel : 220, t = v < 200 ? 0.45 : 0.7;
      p.vx = Math.cos(p.ang) * v; p.vy = Math.sin(p.ang) * v; p.t = t; p.t0 = t; p.z = 0;
    }
    proy.push(p);
  }
  function pasoProy(dt) {
    for (const p of proy) {
      const a = D.ARMAS[p.w];
      p.t -= dt;
      const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (a.tipo === 'granada') {
        let rebota = false;
        if (solidoEn(nx, p.y)) { p.vx *= -0.5; rebota = true; } else p.x = nx;
        if (solidoEn(p.x, ny)) { p.vy *= -0.5; rebota = true; } else p.y = ny;
        if (rebota && Math.abs(p.vx) + Math.abs(p.vy) > 30) son('rebote', dist(p.x, p.y, yo.x, yo.y));
        p.giro = (p.giro || 0) + dt * (Math.abs(p.vx) + Math.abs(p.vy)) * 0.08;
        p.vx *= 1 - dt * 1.2; p.vy *= 1 - dt * 1.2;
        const f = 1 - p.t / p.t0; p.z = Math.sin(Math.PI * Math.min(1, f)) * 26;
        if (p.t <= 0) {
          p.fin = true;
          if (p.mio) explota(p.x, p.y, p.r, p.d, p.w, p.id);
          if (p.mio && p.racimo) {
            const esp = D.ESPECIALES[4];
            for (let i = 0; i < esp.n; i++) {
              const an = (i + rz(-0.3, 0.3)) / esp.n * Math.PI * 2, id = nid();
              lanza({ id, w: p.w, x: p.x, y: p.y, ang: an, mio: true, r: Math.round(p.r * esp.r), d: Math.round(p.d * esp.d), vel: 110 });
              pend.n.push([id, p.w, Math.round(p.x), Math.round(p.y), Math.round(an * 100), 110]);
            }
          }
        }
      } else {
        p.x = nx; p.y = ny;
        // la estela de humo del cohete
        if (Math.random() < 0.8) fx.humo(p.x - p.vx * 0.02, p.y - p.vy * 0.02, 1, 20);
        let pega = p.t <= 0 || solidoEn(p.x, p.y);
        if (!pega) for (const o of O.values()) { const b = cajaObj(o); if (b && p.x > b[0] && p.x < b[2] && p.y > b[1] && p.y < b[3]) { pega = true; break; } }
        if (!pega) for (const e of E.values()) {
          if (p.ya.has(e.id) || bajoTierra(e) || dist(p.x, p.y, e.x, e.y) >= RG(e.k) + 4) continue;
          if (p.pasa > 0 && !D.esJefe(e.k)) {
            p.pasa--; p.ya.add(e.id);
            if (p.mio && p.d) golpeaEnemigo(e, Math.round(p.d * 0.5), p.w, p.x - p.vx * 0.05, p.y - p.vy * 0.05);
            continue;
          }
          pega = true; break;
        }
        if (!pega && versus() && p.mio) for (const [u, r] of R) if (r.v && rival(u) && dist(p.x, p.y, r.x, r.y) < 12) { pega = true; break; }
        if (pega) { p.fin = true; if (p.mio) explota(p.x - p.vx * dt * 0.5, p.y - p.vy * dt * 0.5, p.r, p.d, p.w, p.id); }
      }
    }
    proy = proy.filter(p => !p.fin);
  }

  const caida = (dd, r, d) => dd <= r * 0.4 ? d : Math.max(0, d * (1 - (dd - r * 0.4) / (r * 0.6)));

  // Explosión mía (granada, cohete): cada cosa la aplica quien debe.
  // `amigo`: la de una ventaja (bala ígnea, estallido), que no te daña a ti ni a los tuyos.
  const TOPE_PROPIO = 25;
  function explota(x, y, r, d, w, id, amigo) {
    efectoBoom(x, y, r);
    pend.x2.push([id, Math.round(x), Math.round(y), r]);
    for (const e of [...E.values()]) { const dd = dist(x, y, e.x, e.y); if (dd < r + RG(e.k) && !bajoTierra(e)) golpeaEnemigo(e, caida(dd, r, d), w, x, y); }
    for (const o of [...O.values()]) { const dd = dist(x, y, o.x, o.y); if (dd < r && o.k !== 'carga') golpeaObjeto(o.id, caida(dd, r, d), w); }
    if (amigo) return;
    /* Lo propio en el cooperativo: un tercio y con tope (`TOPE_PROPIO`), o
       las explosiones mejoradas (cohetes nivel 5 en abanico) te mataban solo. */
    const propio = v => versus() ? v : Math.min(TOPE_PROPIO, v / 3);
    if (yo.v && !yo.muerto) { const dd = dist(x, y, yo.x, yo.y); if (dd < r) recibe(versus() ? caida(dd, r, d) * 0.5 : propio(caida(dd, r, d)), w, cfg.yo); }
    for (const [u, rr] of R) if (rr.v) { const dd = dist(x, y, rr.x, rr.y); if (dd < r) golpeaJugador(u, propio(caida(dd, r, d)), w); }
  }

  /* `lado`: cuánto correrse de costado (muralla, barril doble); `mina`: la
     carga explota sola si un enemigo se acerca (el director la vigila). */
  function pon(a, lado = 0, mina = false) {
    const [dx, dy] = DIRS[yo.d];
    let x, y;
    if (a.obj === 'muro') {
      const tx = Math.floor((yo.x + dx * TS * 0.9) / TS) + Math.sign(-dy) * lado, ty = Math.floor((yo.y + dy * TS * 0.9) / TS) + Math.sign(dx) * lado;
      if (celda(tx, ty) !== 0) return false;
      x = tx * TS + TS / 2; y = ty * TS + TS / 2;
      // Nunca encima de alguien: el muro lo dejaría encerrado dentro.
      if (Math.abs(x - yo.x) < TS / 2 + 10 && Math.abs(y - yo.y) < TS / 2 + 10) return false;
      for (const o of O.values()) if (o.k !== 'carga' && Math.abs(o.x - x) < TS && Math.abs(o.y - y) < TS) return false;
      for (const r of R.values()) if (r.v && Math.abs(r.x - x) < TS / 2 + 8 && Math.abs(r.y - y) < TS / 2 + 8) return false;
    } else {
      const l = hyp(dx, dy);
      x = yo.x + dx * 22 - dy / l * 22 * lado; y = yo.y + dy * 22 + dx / l * 22 * lado;
      if (choca(x, y, a.obj === 'barril' ? 9 : 4)) return false;
    }
    x = Math.round(x); y = Math.round(y);
    // Albañil: muros con más vida; pólvora extra: barriles y cargas más grandes.
    const pv = a.obj === 'muro' ? 1 : 1 + 0.25 * vt('polvora'), vida = Math.round((a.vida || 0) * (a.obj === 'muro' ? 1 + 0.5 * vt('albanil') : 1));
    const pide = { pon: [a.id, x, y, Math.round((a.r || 0) * pv), Math.round((a.d || 0) * pv), vida, a.bl ? 1 : 0].concat(mina ? [1] : []) };
    if (soyDir) peticion(cfg.yo, pide);
    else misG.push([nid(), 'p', 0, a.id, pide]);
    return true;
  }
  function detona() {
    if (soyDir) peticion(cfg.yo, { det: 1 });
    else misG.push([nid(), 'p', 0, 7, { det: 1 }]);
    son('clic');
  }

  // ---------- golpes ----------
  // (sx, sy) es de dónde vino el golpe: hacia el otro lado sale despedido.
  function golpeaEnemigo(e, d, w, sx, sy) {
    if (d <= 0 || bajoTierra(e)) return;
    /* El Escudero para de frente lo que no explota: si el golpe viene a
       menos de 60° de hacia donde mira, entra solo una parte. Se calcula
       aquí, en quien dispara (el director recibe el golpe ya reducido). */
    const esc = D.ENEMIGOS[e.k].escudo;
    if (esc && !ARMA_EXPLOTA(w) && Number.isFinite(sx) && (sx !== e.x || sy !== e.y)) {
      const dv = DIRS[e.d || 0], l = hyp(sx - e.x, sy - e.y) || 1;
      if (((sx - e.x) * dv[0] + (sy - e.y) * dv[1]) / (l * hyp(dv[0], dv[1])) > 0.5) {
        d *= 1 - esc;
        if (Math.random() < 0.6) fx.chispas(e.x + dv[0] * 8, e.y + dv[1] * 8 - 14, Math.atan2(sy - e.y, sx - e.x), 3, 10, '#dfe6ee');
      }
    }
    /* Punto débil de los jefes: por la espalda (a más de 120° de hacia
       donde mira) o mientras avisa una habilidad (est 2) cada golpe vale más. */
    if (D.esJefe(e.k)) {
      const dv = DIRS[e.d || 0], l = hyp(sx - e.x, sy - e.y);
      const espalda = Number.isFinite(sx) && l > 0 && ((sx - e.x) * dv[0] + (sy - e.y) * dv[1]) / (l * hyp(dv[0], dv[1])) < -0.5;
      if (espalda || e.est === 2) { d *= D.DEBIL; e.debil = 0.25; }
    }
    // Fase 4: Verdugo pega más a jefes y élites; el estandarte protege a los suyos.
    if (vt('verdugo') && (D.esJefe(e.k) || e.el)) d *= 1.3;
    if (bajoEstandarte(e)) d *= 1 - D.ENEMIGOS[23].auraDef;
    e.flash = 0.1;
    armaUlt = w;
    anotaDano(e, d);
    // Un jefe no sale despedido, pero el golpe se le nota: se inclina y saca chispas.
    if (D.esJefe(e.k)) { e.sac = 0.35; if (Math.random() < 0.5) fx.chispas(e.x, e.y, Math.random() * Math.PI * 2, 3, 22 * (TALLA_Z[e.k] || 1), '#ffd27a'); }
    // La sangre sale hacia donde iba el golpe y mancha el suelo para siempre.
    const ang = Number.isFinite(sx) && (sx !== e.x || sy !== e.y) ? Math.atan2(e.y - sy, e.x - sx) : Math.random() * Math.PI * 2, t = G.sangreDe(e.k);
    fx.sangre(e.x, e.y, ang, w === 2 ? 3 : 5, t, 14 * (TALLA_Z[e.k] || 1));
    if (fx.suelo && Math.random() < 0.35) fx.suelo.salpica(e.x + Math.cos(ang) * 6, e.y + Math.sin(ang) * 6, ang, 0.5, t);
    son('impacto', dist(e.x, e.y, yo.x, yo.y));
    if (soyDir) danaEnemigo(e.id, d, cfg.yo, w, sx, sy);
    else {
      e.tb = 1;   // el tumbo se ve ya; el director lo confirma
      misG.push([nid(), 'e:' + e.id, Math.round(d), w, Number.isFinite(sx) ? [Math.round(sx), Math.round(sy)] : 0]);
    }
  }
  function golpeaObjeto(id, d, w) {
    if (d <= 0) return;
    if (soyDir) danaObjeto(id, d, cfg.yo);
    else misG.push([nid(), 'o:' + id, Math.round(d), w, 0]);
  }
  function golpeaJugador(u, d, w, por) {
    if (d <= 0) return;
    const de = por === undefined ? cfg.yo : por;
    if (de && de !== u && aliado(de, u)) return;     // por equipos no hay fuego amigo
    misG.push([nid(), u, Math.round(d * 10) / 10, w, por === undefined ? cfg.yo : por]);
  }
  // Del director a un jugador (mordida, fuego, una explosión de barril).
  function golpea(u, d, w, por) {
    if (u === cfg.yo) recibe(d, w, por || '');
    else golpeaJugador(u, d, w, por || '');
  }

  let inmortal = false;   // solo para los scripts de prueba (__boxhead.inmortal)
  function recibe(d, w, por) {
    if (!yo.v || yo.muerto || terminado || d <= 0) return;
    if (yo.inv > 0 && por !== cfg.yo) return;
    if (por && por !== cfg.yo && aliado(por, cfg.yo)) return;   // ni lo que llega de un compañero
    d *= mutD().recibe || 1;
    // La armadura se come una parte del golpe hasta gastarse.
    if (yo.arm > 0) { const ab = Math.min(yo.arm, d * D.ARMADURA.absorbe); yo.arm -= ab; d -= ab; }
    d *= (1 - 0.08 * vt('piel')) * (vt('titan') ? 0.85 : 1);
    yo.sinGolpe = 0; yo.limpio = false;
    yo.hp -= d;
    if (inmortal) yo.hp = Math.max(1, yo.hp);
    if (yo.hp <= 0 && vt('segunda') && !yo.segunda) {
      yo.segunda = true; yo.hp = 40; yo.inv = 2;
      banner('¡SEGUNDA OPORTUNIDAD!'); son('premio');
    }
    rojo = Math.min(1, rojo + d / 40);
    vibra(Math.min(1, 0.35 + d / 40), 0.7, 150);
    if (w === 8) son('mordida');
    son('dolor');
    fx.sangre(yo.x, yo.y, Math.random() * Math.PI * 2, 5);
    if (yo.hp <= 0) morir(por, w);
  }

  function morir(por, w) {
    yo.hp = 0; yo.muerto = true; yo.v = false;
    fx.sangre(yo.x, yo.y, 0, 8); fx.sangre(yo.x, yo.y, Math.PI, 8);
    if (fx.suelo) fx.suelo.charco(yo.x, yo.y, 12, G.SANGRE[0]);
    son('muere');
    vibra(1, 1, 500);
    for (const c of CH) cobra(c);
    if (!ONLINE) { yo.fin = 1.4; return; }
    if (versus()) { enviar('muere', { por: por || '', w: w | 0 }); yo.respawn = 3; banner('TE MATARON'); }
    else {
      yo.nivelMuerte = marcador.nivel || 1;
      enviar('muere', { pts: yo.pts | 0, k: yo.k | 0, n: marcador.nivel || 1, w: w | 0, por: por || '' });
      banner(activos().length > 1 ? 'CAÍSTE · UN COMPAÑERO PUEDE REVIVIRTE' : 'CAÍSTE · VUELVES EN EL PRÓXIMO NIVEL');
    }
  }

  /* Una baja mía: puntos (ya sin multiplicar), chatarra × el multiplicador
     de chatarra (Fase 4b) que salta del cuerpo, la racha y, al pasar un
     récord de racha, armas, mejoras y los hitos 10, 25, 50… */
  const HITOS = [10, 25, 50, 100, 150, 200, 300, 500, 750, 1000];
  let armaUlt = 0, armaMuerte = -1;
  function miBaja(k, x, y) {
    yo.pts += D.PUNTOS[k];
    yo.k++;
    yo.mul++;
    yo.mc = D.subeMultiChatarra(yo.mc); yo.sinBaja = 0;
    if (yo.mc > yo.mcMax) yo.mcMax = yo.mc;
    if (yo.mc >= 2) medalla('mc2');
    if (yo.mc >= 2.5) medalla('mc25');
    yo.st.armas[armaMuerte >= 0 ? armaMuerte : armaUlt]++;
    if (D.esJefe(k)) {
      yo.st.jefes++; medalla('jefe');
      if (D.ENEMIGOS[k].jefe === 'grande') { medalla('coloso'); if (yo.limpio && !versus()) medalla('intocable'); }
      if (D.corrupto(dir.n)) medalla('corrupto');
    }
    if (++yo.bajasPaso >= 10) medalla('diez');
    if (Number.isFinite(x)) sueltaChatarra(x, y, Math.round(D.chatarraDe(k) * (1 + 0.2 * vt('codicia')) * yo.mc));
    if (vt('vampiro') && yo.v && !yo.muerto) yo.hp = Math.min(hpMax(), yo.hp + vt('vampiro'));
    if (mutD().cura && yo.v && !yo.muerto) yo.hp = Math.min(hpMax(), yo.hp + mutD().cura);
    // estallido: revienta en el paso siguiente (pasoYo), no en medio de esta baja
    if (vt('estallido') && Number.isFinite(x) && rn() < 0.15 * vt('estallido')) yo.booms.push([x, y]);
    if (yo.mul > yo.maxMul) {
      for (const h of HITOS) if (h > yo.maxMul && h <= yo.mul) hito(h);
      for (const p of D.premios(yo.maxMul, yo.mul)) {
        if (p.arma !== undefined) { if (!versus()) { desbloquea(p.arma, p.txt); consejo('arma'); } }
        else { yo.mejoras.add(p.mejora); premio(p.txt, 'mejora'); }
      }
      yo.maxMul = yo.mul;
      pintaArmas(true);
    }
    if (yo.mul >= 3) consejo('combo');
    if (yo.mul >= 50) medalla('x50');
    if (yo.mul >= 100) medalla('x100');
    if (yo.mul >= 500) medalla('x500');
    yo.combo = yo.comboMax = D.duracionCombo(yo.mul) * (1 + 0.2 * vt('racha'));
  }
  function hito(m) {
    banner('¡RACHA DE ' + m + '!');
    pulso = 1; son('racha'); vibra(0.5, 0.8, 220);
    const el = $('marca'); el.classList.remove('hito'); void el.offsetWidth; el.classList.add('hito');
  }

  /* La chatarra de mis bajas: salta del cuerpo y, a los 0,35 s, vuela hacia
     mí si estoy cerca (pasados 2 s, esté donde esté). Es solo de esta
     pantalla: nadie más la ve ni la puede recoger, así que no viaja. Al
     morir se cobra lo que quedaba en el suelo. */
  let CH = [], chatPulso = 0;
  function sueltaChatarra(x, y, v) {
    const n = Math.max(1, Math.min(6, Math.round(v / 15))), parte = Math.floor(v / n);
    for (let i = 0; i < n; i++) {
      const a = rn() * Math.PI * 2, s = rz(40, 95);
      CH.push({ id: (Math.random() * 1e6) | 0, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, z: 0, vz: rz(70, 120), t: 0, v: parte + (i === 0 ? v - parte * n : 0) });
    }
    if (CH.length > 160) for (const c of CH.splice(0, CH.length - 160)) cobra(c);
  }
  function cobra(c) {
    if (c.fin) return;
    c.fin = true; yo.chat += c.v; chatPulso = 1;
    if ((yo.chatTot += c.v) >= 5000) medalla('chatarra');
    son('chatarra'); consejo('chatarra');
  }
  function pasoChatarra(dt) {
    if (!CH.length) return;
    const vivo = yo.v && !yo.muerto;
    for (const c of CH) {
      c.t += dt;
      if (!vivo || c.t > 6) { cobra(c); continue; }
      c.vz -= 420 * dt; c.z += c.vz * dt;
      if (c.z < 0) { c.z = 0; c.vz = Math.abs(c.vz) > 40 ? -c.vz * 0.35 : 0; }
      const dd = dist(c.x, c.y, yo.x, yo.y);
      if (c.t > 0.35 && (dd < 170 * (1 + 0.6 * vt('iman')) || c.t > 2)) {
        const v = 240 + c.t * 260;
        c.vx = (yo.x - c.x) / Math.max(1, dd) * v; c.vy = (yo.y - c.y) / Math.max(1, dd) * v;
      } else { c.vx *= 1 - Math.min(1, dt * 4); c.vy *= 1 - Math.min(1, dt * 4); }
      c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.t > 0.35 && dd < 12) cobra(c);
    }
    CH = CH.filter(c => !c.fin);
  }

  // ---------- el director ----------
  const vivos = () => {
    const l = [];
    if (cfg && !cfg.mirando && yo.v && !yo.muerto) l.push({ uid: cfg.yo, x: yo.x, y: yo.y, d: yo.d });
    for (const [u, r] of R) if (r.v) l.push({ uid: u, x: r.tx, y: r.ty, d: r.d });
    return l;
  };

  /* Dos mapas de distancias hasta los jugadores, rehechos cada 0.4 s:
     `flujoL` rodea los muros y barriles que pusieron los jugadores (las
     celdas que tocan quedan tapadas, `tapadas`) y `flujo` los atraviesa.
     Los enemigos van por `flujoL` y solo cuando no hay camino sin romper
     (su celda quedó sin distancia) pasan a `flujo` y muerden lo que les
     estorba. El Demoledor (`rompe`) va siempre por `flujo`, derecho. */
  let flujo = null, flujoL = null, tapadas = null, flujoT = 0;
  function bfs(obj, d, tapa) {
    const n = M.ancho * M.alto;
    d.fill(1e9);
    const cola = new Int32Array(n);
    let a = 0, b = 0;
    for (const o of obj) {
      const tx = Math.floor(o.x / TS), ty = Math.floor(o.y / TS), i = ty * M.ancho + tx;
      if (i >= 0 && i < n && d[i] !== 0) { d[i] = 0; cola[b++] = i; }
    }
    while (a < b) {
      const i = cola[a++], x = i % M.ancho, y = (i / M.ancho) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (celda(nx, ny) !== 0) continue;
        const j = ny * M.ancho + nx;
        if (tapa && tapa[j]) continue;
        if (d[j] > d[i] + 1) { d[j] = d[i] + 1; cola[b++] = j; }
      }
    }
    return d;
  }
  function calculaFlujo(obj) {
    const n = M.ancho * M.alto;
    if (!flujo || flujo.length !== n) { flujo = new Int32Array(n); flujoL = new Int32Array(n); tapadas = new Uint8Array(n); }
    tapadas.fill(0);
    for (const o of O.values()) {
      const b = cajaObj(o);
      if (!b) continue;
      for (let ty = Math.floor(b[1] / TS); ty <= Math.floor((b[3] - 1) / TS); ty++)
        for (let tx = Math.floor(b[0] / TS); tx <= Math.floor((b[2] - 1) / TS); tx++)
          if (tx >= 0 && ty >= 0 && tx < M.ancho && ty < M.alto) tapadas[ty * M.ancho + tx] = 1;
    }
    bfs(obj, flujo, null);
    bfs(obj, flujoL, tapadas);
  }
  const tapada = (x, y) => !!tapadas && x >= 0 && y >= 0 && x < M.ancho && y < M.alto && tapadas[y * M.ancho + x] === 1;
  // ¿Puede este enemigo llegar sin romper nada? (si no, irá derecho y romperá)
  function rodea(e) {
    if (!flujoL || (D.ENEMIGOS[e.k] || {}).rompe) return false;
    const tx = Math.floor(e.x / TS), ty = Math.floor(e.y / TS);
    if (tx < 0 || ty < 0 || tx >= M.ancho || ty >= M.alto) return false;
    return flujoL[ty * M.ancho + tx] < 1e9;
  }
  function siguiente(e, libre) {
    const f = libre ? flujoL : flujo;
    if (!f) return null;
    const tx = Math.floor(e.x / TS), ty = Math.floor(e.y / TS);
    const pasa = (x, y) => celda(x, y) === 0 && !(libre && tapada(x, y));
    const aqui = celda(tx, ty) === 0 ? f[ty * M.ancho + tx] : 1e9;
    let mejor = aqui, bx = 0, by = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = tx + dx, ny = ty + dy;
      if (!pasa(nx, ny)) continue;
      if (dx && dy && (!pasa(tx + dx, ty) || !pasa(tx, ty + dy))) continue;
      const v = f[ny * M.ancho + nx] + (dx && dy ? 0.4 : 0);
      if (v < mejor) { mejor = v; bx = dx; by = dy; }
    }
    if (mejor >= aqui || mejor >= 1e9) return null;
    return { x: (tx + bx) * TS + TS / 2, y: (ty + by) * TS + TS / 2 };
  }
  // ¿Hay un muro o barril de un jugador en la recta? (para no ir derecho contra él)
  function objetoEnMedio(x1, y1, x2, y2) {
    const n = Math.ceil(dist(x1, y1, x2, y2) / 8);
    for (const o of O.values()) {
      const b = cajaObj(o);
      if (!b) continue;
      for (let i = 1; i < n; i++) {
        const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
        if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true;
      }
    }
    return false;
  }
  /* Un cuerpo que ya se solapa con una pared del mapa no puede moverse
     (cada paso sigue chocando): pasaba con los grandes que nacían en una
     esquina (el Bruto y los jefes, con el desvío al azar del punto de
     aparición). Se lo saca al sitio libre más cercano. */
  function desatasca(c, r) {
    if (choca(c.x, c.y, r) !== true) return false;
    for (let d = 2; d <= TS; d += 2) for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
      if (!choca(x, y, r)) { c.x = x; c.y = y; return true; }
    }
    return false;
  }

  // `kFijo` fuerza el tipo (un jefe, o lo que invoca); (px, py) el sitio.
  function nuevoEnemigo(n, kFijo, px, py) {
    let x = px, y = py;
    if (!Number.isFinite(x)) {
      const obj = vivos();
      let cands = M.spawnsE.filter(s => obj.every(o => dist(s.x, s.y, o.x, o.y) > TS * 5));
      if (!cands.length) cands = M.spawnsE;
      const s = cands[(rn() * cands.length) | 0];
      x = s.x + rz(-4, 4); y = s.y + rz(-4, 4);
    }
    const ev = kFijo >= 0 || versus() || jefes() ? '' : D.eventoDe(n);
    const k = kFijo >= 0 ? kFijo : ev && D.EVENTOS[ev].ks ? D.tipoEvento(ev, n, rn(), rn()) : D.tipoEnemigo(versus() ? n + 2 : n, rn());
    const jefe = D.esJefe(k);
    const max = jefe ? D.vidaJefe(k, n, Math.max(1, activos().length)) : D.vidaEnemigo(k, n);
    const e = { id: nid(), k, x, y, hp: max, max, d: 0, atk: 0, cd: 0.5, cdF: rz(1, 3), flash: 0 };
    const C = D.ENEMIGOS[k];
    if (jefe) { e.cdH = C.cd; e.est = 0; e.estT = 0; e.hitos = 0; }
    /* Élite: desde el nivel 12 una parte sale con un rasgo (más vida, más
       rápido, vampiro, divisor, ígneo). Antes del 12 no se tira el dado:
       así no cambia la secuencia de `rn` de los niveles bajos. */
    if (!(kFijo >= 0) && n >= 12) {
      const r1 = rn();
      e.el = D.eliteDe(k, n, ev && D.EVENTOS[ev].elites ? r1 / D.EVENTOS[ev].elites : r1, rn());
      if (e.el) { e.max = e.hp = Math.round(max * D.ELITES[e.el].vida); }
    }
    // La segunda vuelta de los jefes (desde el nivel 51): corruptos.
    if (jefe && D.corrupto(n)) { e.el = D.ELITE_CORRUPTO; e.max = e.hp = Math.round(max * D.ELITES[e.el].vida); }
    if (mutD().vida && !jefe) e.max = e.hp = Math.round(e.max * mutD().vida);
    if (C.cava) { e.est = 1; e.estT = 0; }            // nace bajo tierra
    if (C.cura || C.vigia || C.sombra) { e.cdH = C.cd * (C.sombra ? rz(0.2, 0.5) : rz(0.5, 1)); e.est = 0; e.estT = 0; }
    if (!C.cava) desatasca(e, C.radio - 1);
    e.tx = e.x; e.ty = e.y;
    E.set(e.id, e);
    // El enjambre llega en grupo: los demás alrededor del primero.
    if (C.grupo && !(kFijo >= 0)) for (let i = 1; i < C.grupo; i++) nuevoEnemigo(n, k, e.x + rz(-14, 14), e.y + rz(-14, 14));
    return e;
  }
  /* **Atascados (Fase 4).** Un enemigo que en `QUIETO_T` segundos (2 min)
     no se alejó `QUIETO_R` px de donde estaba reaparece en la entrada de
     enemigos más cercana a los jugadores (pero fuera de su vista, como al
     nacer): a veces quedaban trabados en una esquina y el nivel no se
     acababa nunca. Sin `rn`, para no mover el azar de la práctica. */
  const QUIETO_T = 120, QUIETO_R = 30;
  function quieto(e, dt) {
    if (!(e.qt >= 0) || dist(e.x, e.y, e.qx, e.qy) > QUIETO_R) { e.qt = 0; e.qx = e.x; e.qy = e.y; return false; }
    e.qt += dt;
    if (e.qt < QUIETO_T) return false;
    const obj = vivos();
    const cerca = s => obj.reduce((m, o) => Math.min(m, dist(s.x, s.y, o.x, o.y)), 1e9);
    let cands = M.spawnsE.filter(s => cerca(s) > TS * 5);
    if (!cands.length) cands = M.spawnsE;
    let s = cands[0];
    for (const c of cands) if (cerca(c) < cerca(s)) s = c;
    humo(e.x, e.y);
    e.x = s.x; e.y = s.y; e.kvx = e.kvy = 0; e.aturd = 0;
    if (e.est && D.ENEMIGOS[e.k].cava) e.est = 0;
    desatasca(e, D.ENEMIGOS[e.k].radio - 1);
    e.tx = e.x; e.ty = e.y; e.qt = 0; e.qx = e.x; e.qy = e.y;
    humo(e.x, e.y);
    return true;
  }
  // Un invocado nace junto a quien lo llama, en un sitio libre.
  function invoca(e, k, n) {
    for (let i = 0; i < 8; i++) {
      const a = rn() * Math.PI * 2, r = rz(24, 46);
      const x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
      if (choca(x, y, D.ENEMIGOS[k].radio)) continue;
      const h = nuevoEnemigo(dir.n, k, x, y);
      h.de = e.id; h.cd = 0.8;
      humo(x, y);
      return h;
    }
    return null;
  }
  const hijosDe = e => { let c = 0; for (const h of E.values()) if (h.de === e.id) c++; return c; };

  /* **Un golpe empuja hacia atrás** y deja al enemigo `ATURDE` segundos sin
     perseguir ni atacar, venga de un arma o de la bola de un diablo. Sin
     origen conocido sale despedido hacia su propia espalda. */
  const ATURDE = 0.5, EMPUJE = 150;
  /* Cuánto empuja cada arma (por id; 8 mordida, 9 fuego). Los empujones
     se suman mientras dura el tumbo, con tope: la escopeta, que pega con
     todos sus perdigones a la vez, despide de verdad. */
  const EMPUJE_ARMA = [1, 0.6, 1.3, 2.2, 2.2, 1, 2.2, 2.4, 0.8, 1, 0.12, 2, 0.5, 0.7];
  const ARMA_EXPLOTA = w => w === 3 || w === 4 || w === 6 || w === 7;
  // La escopeta derriba: el aturdimiento dura más (su nicho: frenar la horda de cerca).
  const ATURDE_ARMA = { 2: 1.7, 10: 0.35 };   // la llama casi no frena: si no, los dejaba quietos
  function danaEnemigo(id, d, quien, w, sx, sy) {
    const e = E.get(id);
    if (!e) return;
    e.hp -= d; e.flash = 0.1;
    // Un jefe no sale despedido ni se aturde: si no, se le paraba a tiros.
    if (e.hp > 0 && D.esJefe(e.k)) return;
    if (e.hp > 0) {
      let ax, ay;
      if (Number.isFinite(sx) && Number.isFinite(sy) && (sx !== e.x || sy !== e.y)) { ax = e.x - sx; ay = e.y - sy; }
      else { ax = -DIRS[e.d || 0][0]; ay = -DIRS[e.d || 0][1]; }
      const l = hyp(ax, ay) || 1, masa = D.ENEMIGOS[e.k].masa ?? 1;
      const em = EMPUJE * masa * (EMPUJE_ARMA[w] ?? 1);
      const sigue = e.aturd > 0 ? 1 : 0;
      const kx = (e.kvx || 0) * sigue + ax / l * em, ky = (e.kvy || 0) * sigue + ay / l * em, kl = hyp(kx, ky), tope = 60 + 420 * Math.min(1, masa);
      const f = kl > tope ? tope / kl : 1;
      e.aturd = (ATURDE * Math.min(1, masa) + 0.1) * (ATURDE_ARMA[w] || 1); e.kvx = kx * f; e.kvy = ky * f;
      return;
    }
    E.delete(id);
    /* La muerte viaja con hacia dónde lo tiró el golpe (centésimas de
       radián) y cómo murió: 0 cae, 1 revienta (explosión), 2 estalla solo
       (el explosivo). Un navegador viejo ignora los dos campos de más. */
    let ak;
    if (Number.isFinite(sx) && Number.isFinite(sy) && (sx !== e.x || sy !== e.y)) ak = Math.atan2(e.y - sy, e.x - sx);
    else ak = Math.atan2(-DIRS[e.d || 0][1], -DIRS[e.d || 0][0]);
    const tipo = D.ENEMIGOS[e.k].explota ? 2 : ARMA_EXPLOTA(w) ? 1 : 0;
    const m = [nid(), quien || '', e.k, Math.round(e.x), Math.round(e.y), Math.round(ak * 100), tipo];
    dir.m.push(m); if (dir.m.length > 20) dir.m.shift();
    armaMuerte = w | 0;
    procesaMuerte(m);
    armaMuerte = -1;
    const C = D.ENEMIGOS[e.k];
    if (C.explota) dir.cola.push({ t: 0.05, x: e.x, y: e.y, r: C.radioExplota, d: C.explota, w: 3, u: quien || '' });
    // Fase 4: el Tóxico deja charcos de ácido (bolas quietas que queman al pisarlas).
    if (C.charcos) for (let i = 0; i < C.charcos; i++) {
      const a = i / C.charcos * Math.PI * 2 + (e.id % 7), x = e.x + Math.cos(a) * 16, y = e.y + Math.sin(a) * 16;
      if (!solidoEn(x, y)) F.push({ id: nid(), x, y, vx: 0, vy: 0, t: 5, d: C.dCharco, de: e.id, k: e.k, charco: true });
    }
    const El = e.el ? D.ELITES[e.el] : null;
    if (El && El.revienta) dir.cola.push({ t: 0.05, x: e.x, y: e.y, r: El.revienta.r, d: El.revienta.d, w: 3, u: '' });
    // El divisor se parte en dos copias comunes con menos vida.
    if (El && El.partes) for (let i = 0; i < El.partes; i++) {
      const h = nuevoEnemigo(dir.n, e.k, e.x + (i ? 9 : -9), e.y + rz(-6, 6));
      h.max = h.hp = Math.max(1, Math.round(D.vidaEnemigo(e.k, Math.max(1, dir.n)) * 0.45)); h.cd = 0.6;
    }
    if (C.jefe) {
      // El jefe suelta siempre un premio de cada clase.
      for (let i = 0; i < 4; i++) {   // y una dorada
        const a = i * 1.57, b = { id: nid(), k: i, x: Math.round(e.x + Math.cos(a) * 18), y: Math.round(e.y + Math.sin(a) * 18) };
        if (solidoEn(b.x, b.y)) { b.x = Math.round(e.x); b.y = Math.round(e.y); }
        B.set(b.id, b);
      }
      // La larva revienta en crías.
      if (C.hab === 'cria') for (let i = 0; i < 5; i++) invoca(e, 2, dir.n);
      return;
    }
    const r = rn(), pd = D.PARTE_DORADA * ((D.EVENTOS[eventoAhora()] || {}).dorada || 1);
    if (B.size < 12 && !mutD().sinCajas && (r < 0.2 || r > 1 - pd)) {
      const b = { id: nid(), k: r < 0.11 ? 0 : r < 0.16 ? 1 : r < 0.2 ? 2 : 3, x: Math.round(e.x), y: Math.round(e.y) };
      B.set(b.id, b);
    }
  }
  function danaObjeto(id, d, quien) {
    const o = O.get(id);
    if (!o || o.k === 'carga') return;
    o.hp -= d;
    if (o.hp > 0) return;
    O.delete(id);
    if (o.k === 'barril') dir.cola.push({ t: 0.12, x: o.x, y: o.y, r: o.r || 84, d: o.d || 120, w: 3, u: o.u || quien });
    else polvo(o.x, o.y);
  }
  function explotaDir(c) {
    efectoBoom(c.x, c.y, c.r);
    dir.x.push([nid(), Math.round(c.x), Math.round(c.y), c.r]); if (dir.x.length > 8) dir.x.shift();
    vistosX.add('z:' + dir.x[dir.x.length - 1][0]);
    for (const e of [...E.values()]) { const dd = dist(c.x, c.y, e.x, e.y); if (dd < c.r + RG(e.k) && !bajoTierra(e)) danaEnemigo(e.id, caida(dd, c.r, c.d), c.u, c.w, c.x, c.y); }
    for (const o of [...O.values()]) { const dd = dist(c.x, c.y, o.x, o.y); if (dd < c.r) danaObjeto(o.id, caida(dd, c.r, c.d), c.u); }
    for (const v of vivos()) {
      const dd = dist(c.x, c.y, v.x, v.y);
      if (dd >= c.r) continue;
      const f = versus() ? (v.uid === c.u ? 0.5 : 1) : 1 / 3;
      golpea(v.uid, caida(dd, c.r, c.d) * f, c.w, c.u);
    }
  }

  /* La onda de un jefe (el pisotón del Coloso, la roca del Titán): sólo
     hiere a jugadores y objetos, nunca a otros enemigos. */
  function ondaJefe(x, y, r, d) {
    efectoBoom(x, y, r);
    dir.x.push([nid(), Math.round(x), Math.round(y), r]); if (dir.x.length > 8) dir.x.shift();
    vistosX.add('z:' + dir.x[dir.x.length - 1][0]);
    for (const o of [...O.values()]) { const dd = dist(x, y, o.x, o.y); if (dd < r) danaObjeto(o.id, caida(dd, r, d) * 0.5, ''); }
    for (const v of vivos()) { const dd = dist(x, y, v.x, v.y); if (dd < r) golpea(v.uid, caida(dd, r, d), 9, ''); }
  }

  /* **Las habilidades de los jefes.** `est` dice en qué está, y viaja en la
     red para que todos vean el aviso antes del golpe: 0 libre, 1 marca la
     onda, 2 carga (brilla), 3 ejecuta (embiste, gira, carga), 4 se
     desvanece, 5 libre pero furioso. `cdH` sólo corre libre: mientras
     avisa o ejecuta no se acumula otra habilidad. Devuelve true cuando el
     jefe está ocupado y no debe caminar ni morder este tick. */
  function bola(e, a, v, d, extra) {
    const f = Object.assign({ id: nid(), x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 3.2, d, de: e.id, k: e.k, jefe: true }, extra || {});
    F.push(f);
    return f;
  }
  function libreJefe(e, x, y) {
    for (let i = 0; i < 12; i++) {
      const a = rn() * Math.PI * 2, r = rz(56, 84);
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (!choca(px, py, D.ENEMIGOS[e.k].radio + 2)) return [px, py];
    }
    return null;
  }
  function embiste(e, C, t, dt, v) {
    const x0 = e.x, y0 = e.y;
    const bloq = mover(e, e.vx * dt, e.vy * dt, C.radio - 1);
    e.estT -= dt;
    if (!e.pego && dist(e.x, e.y, t.x, t.y) < C.rg + 10) {
      e.pego = true;
      golpea(t.uid, D.golpeNivel(e.k, dir.n) * 1.6 * (mutD().golpe || 1), 8, '');
      sacude = Math.min(10, sacude + 4);
    }
    const quieto = dist(x0, y0, e.x, e.y) < v * dt * 0.3;
    if (bloq || quieto || e.estT <= 0) {
      if (bloq) danaObjeto(bloq.id, 200, '');
      if (bloq || quieto) { sacude = Math.min(10, sacude + 3); polvo(e.x, e.y); son('golpe'); }
      e.est = e.furia ? 5 : 0; e.cd = 0.4;
    }
  }
  function jefeIA(e, C, t, dd, dt) {
    const n = dir.n, a = Math.atan2(t.y - e.y, t.x - e.x), pc = e.hp / e.max;
    // Hitos de vida: lo que pasa una sola vez al bajar de un umbral.
    if (C.hab === 'cria' && !(e.hitos & 1) && pc < 0.5) { e.hitos |= 1; for (let i = 0; i < 3; i++) invoca(e, 2, n); }
    if (C.hab === 'hidra') {
      if (!(e.hitos & 1) && pc < 0.66) { e.hitos |= 1; for (let i = 0; i < 3; i++) invoca(e, 5, n); son('jefe'); }
      if (!(e.hitos & 2) && pc < 0.33) { e.hitos |= 2; for (let i = 0; i < 3; i++) invoca(e, 5, n); son('jefe'); }
    }
    if (C.hab === 'roca' && !e.furia && pc < 0.4) { e.furia = true; e.est = 5; son('jefe'); }
    // Bajo el 50 % (o corrupto desde el comienzo) alterna con su segunda habilidad.
    const dos = !!C.hab2 && (pc < 0.5 || e.el === D.ELITE_CORRUPTO);
    if (dos && !(e.hitos & 4)) { e.hitos |= 4; if (pc < 0.5) { son('jefe'); sacude = Math.min(10, sacude + 3); } }
    // Fase 4: un corrupto bajo el 25 % entra en su tercera fase (más rápido y seguido).
    if (e.el === D.ELITE_CORRUPTO && pc < D.FASE3.bajo && !(e.hitos & 8)) { e.hitos |= 8; e.fase3 = true; son('jefe'); sacude = Math.min(12, sacude + 5); }
    if (e.ring2 > 0 && (e.ring2 -= dt) <= 0) { for (let i = 0; i < 10; i++) bola(e, (i + 0.5) / 10 * Math.PI * 2, 150, C.fuego); son('fuego'); }
    const libre = e.est === 0 || e.est === 5;
    if (libre) e.cdH -= dt * (e.furia ? 2 : 1) / (e.el ? D.ELITES[e.el].cd || 1 : 1) / (e.fase3 ? D.FASE3.cd : 1);
    if (libre && e.cdH <= 0) {
      const ve = despejado(e.x, e.y, t.x, t.y), h = dos && e.alt ? C.hab2 : C.hab, est0 = e.est;
      e.hab = h;
      switch (h) {
        case 'embiste': if (dd < 360 && ve) { e.est = 2; e.estT = 0.8; e.ang = a; } break;
        case 'invoca': if (hijosDe(e) < 8) { e.est = 2; e.estT = 0.7; } break;
        case 'anillo': e.est = 2; e.estT = 0.6; break;
        case 'cria': if (hijosDe(e) < 10) { invoca(e, 2, n); invoca(e, 2, n); son('jefe'); } e.cdH = C.cd; break;
        case 'salta': e.est = 4; e.estT = 0.6; break;
        case 'pisoton':
          if (dd < C.onda * 0.8) { e.est = 1; e.estT = 0.9; }
          else if (dd > 160 && ve) { e.est = 3; e.estT = 1.2; e.vx = Math.cos(a) * 260; e.vy = Math.sin(a) * 260; e.pego = false; }
          break;
        case 'enjambre': if (hijosDe(e) < 14) { e.est = 2; e.estT = 0.8; } break;
        case 'espiral': e.est = 3; e.estT = 2.5; e.ang = a; e.cdB = 0; break;
        case 'hidra': if (dd < 380 && ve) { for (let i = -2; i <= 2; i++) bola(e, a + i * 0.22, 160, C.fuego); e.atk = 0.3; son('fuego'); e.cdH = C.cd; } break;
        case 'roca': if (dd < 420) { e.est = 2; e.estT = 0.5; e.ang = a; } break;
      }
      if (dos && (e.est !== est0 || e.cdH > 0)) e.alt = !e.alt;   // salió: la próxima es la otra
      if (e.cdH <= 0 && (e.est === 0 || e.est === 5)) e.cdH = 0.5;   // no pudo: lo vuelve a mirar en un rato
      return e.est !== 0 && e.est !== 5;
    }
    if (libre) return false;
    e.d = D.dirDe(Math.cos(e.ang ?? a), Math.sin(e.ang ?? a));
    if (e.est === 3) {
      if ((e.hab || C.hab) === 'espiral') {
        e.estT -= dt; e.cdB -= dt;
        while (e.cdB <= 0) {
          e.cdB += 0.09; e.ang += 0.45;
          bola(e, e.ang, 140, C.fuego);
          if (pc < 0.5) bola(e, e.ang + Math.PI, 140, C.fuego);
        }
        if (e.estT <= 0) { e.est = 0; e.cdH = C.cd; }
      } else embiste(e, C, t, dt, hyp(e.vx, e.vy));
      if (e.est !== 3) e.cdH = C.cd;
      return true;
    }
    if ((e.estT -= dt) > 0) return true;
    // Termina el aviso: la habilidad sale.
    const fin = e.furia ? 5 : 0;
    e.est = fin; e.cdH = C.cd; e.atk = 0.3;
    switch (e.hab || C.hab) {
      case 'embiste': {
        const b = e.ang; e.est = 3; e.estT = 0.9; e.vx = Math.cos(b) * 330; e.vy = Math.sin(b) * 330; e.pego = false; son('jefe');
        break;
      }
      case 'invoca': for (let i = 0; i < 3; i++) invoca(e, C.invoca || 0, n); son('jefe'); break;
      case 'anillo': for (let i = 0; i < 10; i++) bola(e, i / 10 * Math.PI * 2, 150, C.fuego); if (pc < 0.5) e.ring2 = 0.35; son('fuego'); break;
      case 'salta': {
        const p = libreJefe(e, t.x, t.y);
        humo(e.x, e.y);
        if (p) { e.x = p[0]; e.y = p[1]; humo(e.x, e.y); }
        e.cd = 0.3; son('jefe');
        break;
      }
      case 'pisoton': ondaJefe(e.x, e.y, C.onda, C.dOnda * (1 + 0.02 * (n - 1))); son('boom'); break;
      case 'enjambre': for (const k of [2, 4, 2, 0]) invoca(e, k, n); son('jefe'); break;
      case 'roca': {
        const tx = t.x, ty = t.y, dr = dist(e.x, e.y, tx, ty), tt = clamp(dr / 300, 0.6, 1.4);
        F.push({ id: nid(), x: e.x, y: e.y, vx: (tx - e.x) / tt, vy: (ty - e.y) / tt, t: tt, t0: tt, d: C.dOnda, de: e.id, k: e.k, jefe: true, roca: true, tx, ty });
        son('fuego');
        break;
      }
    }
    return true;
  }

  /* Excavador: bajo tierra (est 1) va derecho hacia ti sin mirar muros;
     cerca asoma (est 2, 1 s de grietas en el suelo, aún inmune) y sale
     (est 0) como un enemigo más. Si se queda bajo una pared, sale al sitio
     libre más cercano. */
  function cava(e, C, t, dd, dt) {
    if (e.est === 1) {
      const v = D.velEnemigo(e.k, dir.n) * 1.15 * (e.el ? D.ELITES[e.el].vel : 1) * (mutD().vel || 1), l = dd || 1;
      if (dd > 52) { e.x += (t.x - e.x) / l * v * dt; e.y += (t.y - e.y) / l * v * dt; e.d = D.dirDe(t.x - e.x, t.y - e.y); }
      else { e.est = 2; e.estT = 1; }
      return;
    }
    if ((e.estT -= dt) <= 0) { e.est = 0; desatasca(e, C.radio - 1); e.cd = 0.25; humo(e.x, e.y, 0); }
  }
  // Chamán: cada `cd` s cura a los comunes que tiene cerca (no a los jefes).
  function chaman(e, C, dt) {
    if (e.est === 1 && (e.estT -= dt) <= 0) e.est = 0;
    if ((e.cdH -= dt) > 0) return;
    e.cdH = C.cd;
    let curo = false;
    for (const g of E.values()) {
      if (g === e || D.esJefe(g.k) || !(g.hp < g.max) || dist(e.x, e.y, g.x, g.y) > C.alcCura) continue;
      g.hp = Math.min(g.max, g.hp + g.max * C.cura); curo = true;
    }
    if (curo) { e.est = 1; e.estT = 0.6; e.atk = 0.3; }
  }
  /* **Portaestandarte (Fase 4)**: los enemigos comunes a menos de `alcAura`
     de uno corren ×`auraVel` y reciben −`auraDef` de daño. El daño se
     reduce en quien dispara (como el escudo del Escudero), así que cada
     pantalla lo mira con sus propios enemigos. */
  function bajoEstandarte(e) {
    if (D.esJefe(e.k) || D.ENEMIGOS[e.k].estandarte) return false;
    const C = D.ENEMIGOS[23];
    for (const g of E.values()) if (g.k === 23 && g !== e && dist(e.x, e.y, g.x, g.y) < C.alcAura) return true;
    return false;
  }
  /* **Sombra (Fase 4)**: cada `cd` s, si te tiene a menos de 360 px, se
     desvanece (est 1, 0,7 s, quieta) y reaparece `salto` px detrás de ti. */
  function sombra(e, C, t, dd, dt) {
    if (e.est === 1) {
      if ((e.estT -= dt) > 0) return true;
      const dv = DIRS[(t.d | 0) & 7] || DIRS[0], l = hyp(dv[0], dv[1]) || 1;
      let x = t.x - dv[0] / l * C.salto, y = t.y - dv[1] / l * C.salto;
      if (choca(x, y, C.radio)) { x = t.x + dv[0] / l * C.salto; y = t.y + dv[1] / l * C.salto; }
      if (!choca(x, y, C.radio)) { humo(e.x, e.y, e.k); e.x = x; e.y = y; e.tx = x; e.ty = y; humo(x, y, e.k); }
      e.est = 0; e.cdH = C.cd * rz(0.8, 1.2); e.cd = 0.35;
      return true;
    }
    if ((e.cdH -= dt) <= 0 && dd < 360 && dd > 50) { e.est = 1; e.estT = 0.7; return true; }
    return false;
  }
  /* Vigía: te apunta `apunta` s con un láser (est 1, quieto) y dispara una
     bala rápida hacia donde estabas cuando empezó a apuntar: moverse la
     esquiva. Devuelve true mientras apunta (no camina). */
  function vigia(e, C, t, dd, dt) {
    if (e.est === 1) {
      e.d = D.dirDe(e.ax - e.x, e.ay - e.y);
      if ((e.estT -= dt) > 0) return true;
      const a = Math.atan2(e.ay - e.y, e.ax - e.x);
      F.push({ id: nid(), x: e.x, y: e.y, vx: Math.cos(a) * C.velBala, vy: Math.sin(a) * C.velBala, t: 1.2, d: C.fuego, de: e.id, k: e.k });
      e.est = 0; e.cdH = C.cd * rz(0.8, 1.2); e.atk = 0.3;
      son('pistola', dist(e.x, e.y, camX, camY));
      return true;
    }
    if ((e.cdH -= dt) <= 0 && dd < C.alcFuego && despejado(e.x, e.y, t.x, t.y)) {
      e.est = 1; e.estT = C.apunta; e.ax = Math.round(t.x); e.ay = Math.round(t.y);
      return true;
    }
    return false;
  }

  function peticion(de, p) {
    if (!p || typeof p !== 'object') return;
    if (Array.isArray(p.pon)) {
      // Radio, daño y vida llegan con las mejoras de quien lo pone, acotados.
      const [w, x, y, r, d, vida, bl, mina] = p.pon, a = D.ARMAS[w];
      if (!a || a.tipo !== 'objeto' || !Number.isFinite(x) || !Number.isFinite(y) || solidoEn(x, y) || O.size > 120) return;
      const k = a.obj, acero = k === 'muro' && bl === 1;
      const max = acero ? D.MURO_BLINDADO.vida : k === 'muro' ? clamp(+vida || VIDA_OBJ.muro, 1, 1200) : VIDA_OBJ[k];
      O.set(nid(), { id: ultimoId, k, x, y, hp: max, max, u: de, r: clamp(+r || a.r || 0, 0, Math.min(200, TOPE_RADIO[w] || 200)), d: clamp(+d || a.d || 0, 0, Math.min(500, TOPE_GOLPE[w] || 500)), bl: acero ? 1 : 0, mina: k === 'carga' && mina === 1 ? 1 : 0 });
    } else if (p.det) {
      let i = 0;
      for (const o of [...O.values()]) if (o.k === 'carga' && o.u === de) {
        O.delete(o.id);
        dir.cola.push({ t: 0.05 + 0.08 * i++, x: o.x, y: o.y, r: o.r || 96, d: o.d || 150, w: 7, u: de });
      }
    } else if (p.caja !== undefined) B.delete(p.caja);
  }

  function nivelObjetivo() { return ONLINE ? (marcador.nivel || 1) : nivelLocal; }

  function simDirector(dt) {
    const obj = vivos();
    const np = Math.max(1, activos().length);
    if (!terminado) {
      if (!versus()) {
        const meta = nivelSim(nivelObjetivo());
        if (dir.n < meta) {
          // en la práctica la horda espera a que elijas la ventaja (10 s como mucho)
          if (obj.length && !(!ONLINE && eleccion)) {
            dir.n = meta; dir.q = Math.round((jefes() ? D.escoltaJefes(nivelObjetivo()) : D.totalNivel(meta)) * (1 + 0.25 * (np - 1)));
            if (mutD().cuantos) dir.q = Math.ceil(dir.q * mutD().cuantos);
            dir.t = 0; dir.ritmo = 1.5;
            reponBarriles();
            // Nivel que termina en 5: un mini jefe con la horda; en 0, un jefe solo (en el modo jefes, con su escolta).
            const kj = D.jefeDeNivel(meta);
            if (kj >= 0) { nuevoEnemigo(meta, kj); if (D.ENEMIGOS[kj].jefe === 'grande' && !jefes()) dir.q = Math.round(dir.q * D.escoltaGrande(meta)); }
            // Fase 4: desde la 60, el jefe grande trae también al mini de la rotación.
            if (!jefes() && D.duoDe(meta) >= 0) nuevoEnemigo(meta, D.duoDe(meta));
          }
        } else if (dir.q === 0 && E.size === 0 && obj.length) {
          dir.t += dt;
          if (dir.t >= 2.5) {
            if (!ONLINE) { nivelLocal = dir.n + 1; pasoNivel = pasoN; }
            else {
              const sig = (jefes() ? Math.round(dir.n / D.PASO_JEFES) : dir.n) + 1;
              if (dir.pedido !== sig || T - dir.pedidoT > 6) { enviar('nivel', { n: sig, ms: Math.round(T * 1000) }); dir.pedido = sig; dir.pedidoT = T; }
            }
          }
        }
      } else {
        const n0 = dir.n;
        dir.t += dt; dir.n = 1 + Math.floor(dir.t / 60); dir.q = infectado() ? 0 : 1;   // en el infectado no hay horda
        if (dir.n !== n0) reponBarriles();
        if (infectado() && dir.t >= AGUANTE_T && T - (dir.aguantaT ?? -99) > 6) { dir.aguantaT = T; enviar('aguanta'); }
      }
      dir.ritmo -= dt;
      const cupo = Math.round(D.maxVivos(dir.n, np) * (versus() ? 0.5 : 1) * (mutD().cuantos ? 0.6 : 1));
      if (dir.ritmo <= 0 && dir.q > 0 && E.size < cupo && obj.length && dir.n > 0) {
        nuevoEnemigo(dir.n);
        if (!versus()) dir.q--;
        dir.ritmo = D.ritmoNivel(dir.n) * (versus() ? 1.6 : 1);
      }
    }
    // Minas (cargas al máximo): explotan solas con un enemigo cerca.
    for (const o of [...O.values()]) {
      if (!o.mina) continue;
      const alc = (o.r || 96) * D.ESPECIALES[7].alc;
      for (const e of E.values()) if (!bajoTierra(e) && dist(o.x, o.y, e.x, e.y) < alc + RG(e.k)) {
        O.delete(o.id);
        dir.cola.push({ t: 0.05, x: o.x, y: o.y, r: o.r || 96, d: o.d || 150, w: 7, u: o.u });
        break;
      }
    }
    // Explosiones en cola (barriles en cadena, cargas).
    for (const c of dir.cola) c.t -= dt;
    const ya = dir.cola.filter(c => c.t <= 0);
    dir.cola = dir.cola.filter(c => c.t > 0);
    for (const c of ya) explotaDir(c);

    flujoT -= dt;
    if (flujoT <= 0 && obj.length) { calculaFlujo(obj); flujoT = 0.4; }

    const lista = [...E.values()];
    armaRejilla();
    for (const e of lista) {
      const C = D.ENEMIGOS[e.k];
      e.cd -= dt; e.cdF -= dt; e.atk = Math.max(0, e.atk - dt); e.flash = Math.max(0, e.flash - dt);
      if (quieto(e, dt)) continue;
      if (M.cinta && !C.jefe && !bajoTierra(e)) cinta(e, C.radio - 1, dt);
      if (e.aturd > 0) {
        // Despedido: resbala hacia atrás y frena; ni persigue ni ataca.
        e.aturd -= dt;
        mover(e, (e.kvx || 0) * dt, (e.kvy || 0) * dt, C.radio - 1);
        const fr = Math.exp(-8 * dt); e.kvx *= fr; e.kvy *= fr;
        continue;
      }
      let t = null, dd = 1e9;
      for (const o of obj) { const v = dist(e.x, e.y, o.x, o.y); if (v < dd) { dd = v; t = o; } }
      if (!t) continue;
      if (C.cava && e.est > 0) { cava(e, C, t, dd, dt); continue; }
      desatasca(e, C.radio - 1);
      if (C.jefe && jefeIA(e, C, t, dd, dt)) continue;
      if (C.cura) chaman(e, C, dt);
      if (C.vigia && vigia(e, C, t, dd, dt)) continue;
      if (C.sombra && sombra(e, C, t, dd, dt)) continue;
      // Rodea los muros de los jugadores mientras haya otro camino; si no, rompe.
      const libre = rodea(e);
      let dx, dy;
      if (dd < TS * 1.6 && despejado(e.x, e.y, t.x, t.y) && !(libre && objetoEnMedio(e.x, e.y, t.x, t.y))) { dx = t.x - e.x; dy = t.y - e.y; }
      else { const s = siguiente(e, libre); if (s) { dx = s.x - e.x; dy = s.y - e.y; } else { dx = t.x - e.x; dy = t.y - e.y; } }
      const l = hyp(dx, dy) || 1; dx /= l; dy /= l;
      // Chamán y Vigía guardan su distancia si te ven: retroceden o se plantan.
      let planta = false;
      if (C.lejos && despejado(e.x, e.y, t.x, t.y)) {
        if (dd < C.lejos - 30) { dx = -dx; dy = -dy; }
        else if (dd < C.lejos + 30) planta = true;
      }
      let sx = 0, sy = 0;
      for (const f of vecinos(e.x, e.y)) {
        if (f === e || bajoTierra(f)) continue;
        const ex = e.x - f.x, ey = e.y - f.y, q = ex * ex + ey * ey, rr = C.radio * 2;
        if (q < rr * rr && q > 0.01) { const qq = Math.sqrt(q); sx += ex / qq * (rr - qq); sy += ey / qq * (rr - qq); }
      }
      const vel = D.velEnemigo(e.k, dir.n) * (e.furia ? 1.8 : 1) * (e.el ? D.ELITES[e.el].vel : 1) * (mutD().vel || 1) * (e.fase3 ? D.FASE3.vel : 1) * (bajoEstandarte(e) ? D.ENEMIGOS[23].auraVel : 1);
      const alcance = C.jefe ? C.rg + 8 : C.radio + 14;
      let bloq = null;
      if (dd > (C.jefe ? C.rg + 4 : C.radio + 10) && !planta) bloq = mover(e, dx * vel * dt + sx * 0.3, dy * vel * dt + sy * 0.3, C.radio - 1);
      else mover(e, sx * 0.3, sy * 0.3, C.radio - 1);
      e.d = C.lejos && (planta || dd < C.lejos) ? D.dirDe(t.x - e.x, t.y - e.y) : D.dirDe(dx, dy);
      // Rodeando, un roce con un muro no es para romperlo; pero si lleva
      // más de 1.5 s trabado contra uno, lo rompe igual.
      e.tr = bloq ? (e.tr || 0) + dt : 0;
      const rompe = !libre || e.tr > 1.5;
      const golpe = D.golpeNivel(e.k, dir.n) * (mutD().golpe || 1);
      // El explosivo no muerde: se revienta al llegar.
      if (C.explota && dd < C.radio + 16) { danaEnemigo(e.id, 1e9, '', 3, e.x, e.y); continue; }
      if (C.explota && bloq && rompe) { danaEnemigo(e.id, 1e9, '', 3, e.x, e.y); continue; }
      if (dd < alcance && e.cd <= 0) { golpea(t.uid, golpe, 8, ''); e.cd = 0.8; e.atk = 0.25; if (e.el && D.ELITES[e.el].cura) e.hp = Math.min(e.max, e.hp + e.max * D.ELITES[e.el].cura); if (C.jefe) sacude = Math.min(10, sacude + 2); if (t.uid !== cfg.yo) son('mordida', dist(e.x, e.y, camX, camY)); }
      else if (bloq && e.cd <= 0 && rompe) { e.cd = 0.8; e.atk = 0.25; danaObjeto(bloq.id, golpe * 1.5 * (C.dObj || 1), ''); }
      if (C.fuego && C.cadFuego && e.cdF <= 0 && dd < (C.alcFuego || 320) && despejado(e.x, e.y, t.x, t.y)) {
        const a = Math.atan2(t.y - e.y, t.x - e.x);
        if (C.jefe) { for (let i = -1; i <= 1; i++) bola(e, a + i * 0.2, 170, C.fuego); e.cdF = C.cadFuego * rz(0.8, 1.2) / (e.furia ? 1.6 : 1); e.atk = 0.3; son('fuego'); continue; }
        F.push({ id: nid(), x: e.x, y: e.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, t: 3, d: C.fuego, de: e.id, k: e.k });
        e.cdF = C.cadFuego * rz(0.8, 1.2); e.atk = 0.3;
        son(C.acido ? 'acido' : 'fuego', dist(e.x, e.y, camX, camY));
      }
    }
    // Bolas de fuego.
    for (const f of F) {
      f.x += f.vx * dt; f.y += f.vy * dt; f.t -= dt;
      // La roca del Titán vuela por encima de todo y revienta donde apuntó.
      if (f.roca) { if (f.t <= 0) { f.fin = true; const C = D.ENEMIGOS[f.k] || {}; ondaJefe(f.tx, f.ty, C.onda || 70, (C.dOnda || 40) * (1 + 0.02 * (dir.n - 1))); son('boom'); } continue; }
      if (f.t <= 0 || choca(f.x, f.y, 3)) { f.fin = true; humo(f.x, f.y, f.k); continue; }
      const dmg = f.d * (1 + 0.02 * (dir.n - 1)) * (mutD().golpe || 1);
      for (const o of obj) if (dist(f.x, f.y, o.x, o.y) < 12) { golpea(o.uid, dmg, 9, ''); f.fin = true; humo(f.x, f.y, f.k); break; }
      if (f.fin) continue;
      // Fuego amigo: la bola no distingue, quema al enemigo que se cruce.
      // La de un jefe sí: no iba a quemar a su propia escolta.
      if (f.jefe || f.k === 21 || f.charco) continue;
      for (const g of [...E.values()]) {
        if (g.id === f.de || bajoTierra(g) || dist(f.x, f.y, g.x, g.y) >= RG(g.k) + 3) continue;
        danaEnemigo(g.id, dmg, '', 9, f.x - f.vx * 0.1, f.y - f.vy * 0.1);
        f.fin = true; humo(f.x, f.y, f.k); break;
      }
    }
    F = F.filter(f => !f.fin);
  }

  function zbSale() {
    return {
      n: dir.n, q: dir.q, t: Math.round(dir.t * 10) / 10,
      ...D.empacaZb([...E.values()].map(e => [e.id, e.k, Math.round(e.x), Math.round(e.y), Math.max(1, Math.round(100 * e.hp / e.max)), e.d, e.atk > 0 ? 1 : 0, e.aturd > 0 ? 1 : 0].concat(D.esJefe(e.k) || e.el || e.est || e.max !== D.vidaEnemigo(e.k, Math.max(1, dir.n)) ? [Math.round(e.max), e.est || 0, e.el || 0].concat(e.est === 1 && D.ENEMIGOS[e.k].vigia ? [e.ax, e.ay] : []) : []))),
      f: F.map(f => [f.id, Math.round(f.x), Math.round(f.y), Math.round(f.vx), Math.round(f.vy), f.k || 1, Math.round(f.t * 10)].concat(f.roca ? [Math.round(f.t0 * 10), Math.round(f.tx), Math.round(f.ty)] : [])),
      o: [...O.values()].map(o => [o.id, OBJ.indexOf(o.k), o.x, o.y, Math.max(1, Math.round(100 * Math.min(o.hp, o.max) / o.max)), o.u || '', o.r || 0, o.max >= 1e9 ? 0 : o.max, o.d || 0, o.bl ? 1 : 0]),
      b: [...B.values()].map(b => [b.id, b.k, b.x, b.y]),
      m: dir.m, x: dir.x,
    };
  }

  // Lo que dice el director, sobre lo que yo dibujo.
  function aplicaZb(zb, adoptar) {
    if (!zb || typeof zb !== 'object') return;
    dir.n = zb.n | 0; dir.q = zb.q | 0; dir.t = +zb.t || 0;
    const vistos = new Set();
    for (const a of D.desempacaZb(zb)) {
      const [id, k0, x, y, pc, d, atk, aturd, mx, est, el, ax, ay] = a, k = D.ENEMIGOS[k0 | 0] ? k0 | 0 : 0;
      vistos.add(id);
      ultimoId = Math.max(ultimoId, id);
      const max = +mx > 0 ? +mx : D.vidaEnemigo(k, Math.max(1, dir.n));
      let e = E.get(id);
      if (!e) { e = { id, k, x, y, max, cd: 0.5, cdF: azar(1, 3), flash: 0 }; E.set(id, e); }
      // Un salto del Espectro no se interpola: aparece donde cayó.
      if (dist(e.x, e.y, x, y) > 60) { e.x = x; e.y = y; }
      e.tx = x; e.ty = y; e.hp = max * pc / 100; e.d = d | 0; e.atk = atk ? 0.25 : 0; e.max = max; e.est = est | 0;
      e.el = D.ELITES[el | 0] ? el | 0 : 0; e.ax = +ax || 0; e.ay = +ay || 0;
      if (aturd) e.aturd = Math.max(e.aturd || 0, 0.15);
      if (adoptar) { e.x = x; e.y = y; }
    }
    for (const id of [...E.keys()]) if (!vistos.has(id)) E.delete(id);
    F = (zb.f || []).filter(Array.isArray).map(([id, x, y, vx, vy, k, t, t0, tx, ty]) => ({ id, x, y, vx, vy, t: +t > 0 ? t / 10 : 3, k: k || 1, d: (D.ENEMIGOS[k || 1] || D.ENEMIGOS[1]).fuego || 14, roca: +t0 > 0, t0: +t0 / 10, tx, ty }));
    const vo = new Set();
    for (const a of zb.o || []) {
      if (!Array.isArray(a)) continue;
      const [id, ki, x, y, pc, u, r, mx, dd, bl] = a, k = OBJ[ki] || 'muro';
      vo.add(id); ultimoId = Math.max(ultimoId, id);
      const max = k !== 'carga' && +mx > 0 ? +mx : VIDA_OBJ[k];
      const o = O.get(id) || { id, k, x, y, max };
      o.max = max; o.hp = max * pc / 100; o.u = u; o.r = r; o.d = +dd || (D.ARMAS.find(w => w.obj === k) || {}).d || 0; o.bl = bl === 1 ? 1 : 0;
      O.set(id, o);
    }
    for (const id of [...O.keys()]) if (!vo.has(id)) O.delete(id);
    const vb = new Set();
    for (const a of zb.b || []) {
      if (!Array.isArray(a)) continue;
      const [id, k, x, y] = a;
      vb.add(id); ultimoId = Math.max(ultimoId, id);
      if (!ocultas.has(id)) B.set(id, { id, k, x, y });
    }
    for (const id of [...B.keys()]) if (!vb.has(id)) B.delete(id);
    for (const id of [...ocultas]) if (!vb.has(id)) ocultas.delete(id);
    for (const m of zb.m || []) if (Array.isArray(m)) { procesaMuerte(m); ultimoId = Math.max(ultimoId, m[0]); }
    dir.m = (zb.m || []).filter(Array.isArray).slice(-20);
    for (const x of zb.x || []) if (Array.isArray(x)) {
      const c = 'z:' + x[0];
      ultimoId = Math.max(ultimoId, x[0]);
      if (!vistosX.has(c)) { vistosX.add(c); efectoBoom(x[1], x[2], x[3]); }
    }
    if (adoptar) { dir.x = []; dir.cola = []; flujoT = 0; }
  }

  /* Los barriles del mapa vuelven al empezar cada nivel, donde no haya ya
     uno: el escenario se puede volar una y otra vez. */
  function reponBarriles() {
    for (const b of M.barriles || []) {
      let hay = false;
      for (const o of O.values()) if (dist(o.x, o.y, b.x, b.y) < 6) { hay = true; break; }
      if (hay) continue;
      const id = nid();
      O.set(id, { id, k: 'barril', x: b.x, y: b.y, hp: VIDA_OBJ.barril, max: VIDA_OBJ.barril, u: '', r: 84, d: 120 });
    }
  }

  function procesaMuerte(m) {
    if (vistosM.has(m[0])) return;
    vistosM.add(m[0]);
    if (vistosM.size > 400) vistosM.delete(vistosM.values().next().value);
    /* La muerte se ve: cae hacia donde lo tiró el golpe y deja su charco,
       o revienta en trozos si fue una explosión. La sangre se queda. */
    const k = D.ENEMIGOS[m[2]] ? m[2] : 0, x = +m[3] || 0, y = +m[4] || 0, ta = TALLA_Z[k] || 1, t = G.sangreDe(k);
    const ak = m[5] !== undefined && m[5] !== null && Number.isFinite(+m[5]) ? +m[5] / 100 : Math.random() * Math.PI * 2, tipo = m[6] | 0;
    fx.sangre(x, y, ak, 12, t, 14 * ta);
    if (fx.suelo) fx.suelo.salpica(x + Math.cos(ak) * 8, y + Math.sin(ak) * 8, ak, 1.2 * ta, t);
    if (tipo || D.esJefe(k)) { fx.trozos(x, y, G.PAL_E[k] || G.PAL_E[0], Math.round((tipo === 2 ? 12 : 9) * Math.min(2, ta)), t); if (fx.suelo) fx.suelo.charco(x, y, 10 * ta, t); }
    if (tipo !== 2) fx.cadaver(x, y, k, ak, ta * ESC);
    if (k === 1 || k === 13) fx.humo(x, y, 8, 18, 'fuego');
    son(k === 1 || k === 13 || k === 7 ? 'bajaDiablo' : 'baja', dist(x, y, yo.x, yo.y));
    if (cfg && m[1] === cfg.yo) miBaja(k, x, y);
    if (D.esJefe(k)) { fx.sangre(x, y, ak, 30, t, 30); efectoBoom(x, y, 60); banner('¡' + D.ENEMIGOS[k].nombre.toUpperCase() + ' DERROTADO!'); impacto(0.09); vibra(1, 1, 350); }
  }

  // ---------- la red ----------
  function enviar(tipo, d) {
    if (ONLINE) window.parent.postMessage(Object.assign({ canal: 'boxhead-hijo', tipo }, d || {}), location.origin);
  }
  /* Solo en la sala escucha a la página. En el verificador del Club este
     archivo corre en un Web Worker, donde `parent` no existe: un `parent`
     suelto lanzaba un ReferenceError con el mensaje que el trabajador recibe
     para rehacer la prueba, el error le ganaba a la respuesta y la página
     rechazaba todas las partidas del Club («el verificador no cargó»). */
  if (ONLINE) addEventListener('message', e => {
    if (e.source !== window.parent || e.origin !== location.origin) return;
    const m = e.data;
    if (!m || m.canal !== 'boxhead-padre') return;
    if (m.tipo === 'config') config(m);
    else if (m.tipo === 'vivo') llegaVivo(m.v || {});
    else if (m.tipo === 'marcador') llegaMarcador(m);
  });

  function config(m) {
    if (cfg) return;
    cfg = {
      yo: String(m.yo || ''), mirando: !!m.mirando, variante: ['versus', 'jefes', 'equipos', 'infectado'].includes(m.variante) ? m.variante : 'coop', mut: D.mutador(m.mut),
      equipos: m.equipos && typeof m.equipos === 'object' ? Object.fromEntries(Object.entries(m.equipos).filter(([, e]) => e === 'rojo' || e === 'azul')) : null,
      mapa: D.mapaValido(m.mapa), meta: m.meta | 0, semilla: m.semilla | 0,
      jugadores: (m.jugadores || []).map((j, i) => ({ uid: String(j.uid), nombre: String(j.nombre || 'Jugador'), orden: Number.isInteger(j.orden) ? j.orden : i })),
    };
    yo = nuevoYo();
    // En versus y en el modo jefes se juega con todo desde el principio.
    if (cfg.variante !== 'coop') for (const a of D.ARMAS_J) desbloquea(a.id);
    cargaMundo(cfg.mapa);
    $('menuMapas').hidden = true;
    $('cuenta').textContent = cfg.mirando ? 'Estás mirando la partida.' : '';
    $('jugar').textContent = cfg.mirando ? 'Mirar' : '¡A jugar!';
    $('jugar').disabled = false;
    empieza();
  }

  function llegaVivo(v) {
    V = v && typeof v === 'object' ? v : {};
    if (!cfg) return;
    for (const u of Object.keys(V)) {
      const s = V[u];
      if (!s || typeof s !== 'object' || u === cfg.yo) continue;
      let r = R.get(u);
      if (!r) { r = { x: +s.x || 0, y: +s.y || 0 }; R.set(u, r); }
      r.tx = +s.x || 0; r.ty = +s.y || 0; r.d = (s.d | 0) & 7; r.v = !!s.v; r.hp = +s.hp || 0; r.arm = +s.arm || 0; r.w = s.w | 0; r.nv = clamp(s.nv | 0, 0, D.NIVEL_ARMA.leyenda);
      r.pts = s.pts | 0; r.k = s.k | 0; r.mul = s.mul | 0; r.sk = s.sk; r.mv = !!s.mv; r.h = !!s.h;
      if (s.pz) { if (!r.pz) r.pzDesde = Date.now(); r.pz = true; } else r.pz = false;
      if (Array.isArray(s.pg) && Number.isFinite(+s.pg[0]) && Number.isFinite(+s.pg[1])) {
        if (r.pgN !== s.pg[2]) { r.pgN = s.pg[2]; r.pg = { x: +s.pg[0], y: +s.pg[1], t: T }; son('clic', dist(+s.pg[0], +s.pg[1], yo.x, yo.y)); }
      }
      if (dist(r.x, r.y, r.tx, r.ty) > TS * 4) { r.x = r.tx; r.y = r.ty; }
      // Golpes: la primera vez solo marca; después, lo que pase la marca.
      const g = Array.isArray(s.g) ? s.g.filter(Array.isArray) : [];
      const tope = g.reduce((a, x) => Math.max(a, +x[0] || 0), 0);
      if (!marca.has(u)) marca.set(u, tope);
      else {
        const m0 = marca.get(u);
        for (const x of g) if (+x[0] > m0) aplicaGolpe(x, u);
        marca.set(u, Math.max(m0, tope));
      }
      sucesos(u, s);
    }
    for (const u of [...R.keys()]) if (!V[u]) R.delete(u);
    eligeDirector();
    if (!soyDir && dirUid && V[dirUid] && V[dirUid].zb) { ultimoZb = V[dirUid].zb; aplicaZb(ultimoZb, false); }
  }

  /* Lo que el director le acepta a cada jugador: ningún golpe por encima
     de lo que su arma puede (D.topeGolpe) y un cupo de golpes que se
     rellena con el tiempo (CUPO_GOLPES por segundo, hasta CUPO_MAX: una
     cadena de cargas en una horda entra entera). Lo que sobra se descarta. */
  const TOPE_GOLPE = D.ARMAS.map(a => D.topeGolpe(a.id)), TOPE_RADIO = D.ARMAS.map(a => D.topeRadio(a.id));
  const CUPO_GOLPES = 200, CUPO_MAX = 400, cupo = new Map();
  function gastaCupo(de) {
    let c = cupo.get(de);
    if (!c) cupo.set(de, c = { n: CUPO_MAX, t: T });
    c.n = Math.min(CUPO_MAX, c.n + (T - c.t) * CUPO_GOLPES); c.t = T;
    if (c.n < 1) return false;
    c.n--; return true;
  }
  function aplicaGolpe(x, de) {
    const [, dest, d, w, extra] = x;
    if (typeof dest !== 'string') return;
    const dmg = Math.min(500, Math.max(0, +d || 0));
    if (dest === cfg.yo) recibe(dmg, w | 0, typeof extra === 'string' ? extra : '');
    else if (soyDir) {
      // Golpes de otro a enemigos u objetos: un arma que existe, con su tope por golpe y un cupo por segundo.
      if (dest.startsWith('e:') || dest.startsWith('o:')) {
        if (!(D.ARMAS[w] && D.ARMAS[w].tipo !== 'enemigo') || !gastaCupo(de)) return;
      }
      const dm = dest.startsWith('e:') || dest.startsWith('o:') ? Math.min(dmg, TOPE_GOLPE[w | 0] * (mutD().dano || 1)) : dmg;
      if (dest.startsWith('e:')) {
        const src = Array.isArray(extra) ? extra : [];
        danaEnemigo(+dest.slice(2), dm, de, w | 0, +src[0], +src[1]);
      }
      else if (dest.startsWith('o:')) danaObjeto(+dest.slice(2), dm, de);
      else if (dest === 'p') peticion(de, extra);
    }
  }

  function sucesos(u, s) {
    for (const k of ['s', 'n', 'x2']) {
      const v = s[k];
      if (!v || typeof v !== 'object' || v.i === undefined || visto[k].get(u) === v.i) continue;
      visto[k].set(u, v.i);
      for (const a of Array.isArray(v.l) ? v.l : []) {
        if (!Array.isArray(a)) continue;
        if (k === 's') {
          const w0 = a[1] | 0, ang0 = a[4] / 100, l0 = clamp(+a[5] || 0, 0, 700);
          // Llama y rayo de otro: se dibujan aparte (un tiro común no los muestra).
          if (w0 === 10) { dibujaLlama(u, a[2], a[3], ang0, l0); if (a[6] === 1) napalmVisto(a[2] + Math.cos(ang0) * l0 * 0.85, a[3] + Math.sin(ang0) * l0 * 0.85, D.ESPECIALES[10].t); const r = R.get(u); if (r) { r.rec = 0.4; r.av = ang0; } if (Math.random() < 0.25) son('fuego', dist(a[2], a[3], yo.x, yo.y)); continue; }
          if (w0 === 13) { RAYOS.push({ pts: [[a[2], a[3] - 16], [a[2] + Math.cos(ang0) * l0, a[3] + Math.sin(ang0) * l0 - 14]], t: 0.2 }); son('premio', dist(a[2], a[3], yo.x, yo.y)); continue; }
          const ang = ang0, l = l0, w = w0 === 11 || w0 === 12 ? w0 : clamp(w0, 0, 2), cs = Math.cos(ang), sn = Math.sin(ang);
          const bo = G.boca(a[2], a[3], ang, w, ESC), ex = a[2] + cs * l, ey = a[3] + sn * l;
          fx.trazo(bo[2], bo[3], ex, ey, bo[4], w === 2);
          const r = R.get(u);
          // un fogonazo por ráfaga, no uno por perdigón
          if (r && T - (r.fogT || -1) > 0.04) { r.fogT = T; r.rec = 1; r.av = ang; fx.fogonazo(bo[0], bo[1], bo[2], bo[3], ang, w); fx.casquillo(a[2], a[3], ang, w === 2); }
          if (solidoEn(ex + cs * 4, ey + sn * 4)) impactoMuro(ex - cs * 2, ey - sn * 2, ang, bo[4]);
          else for (const e of E.values()) if ((ex - e.x) ** 2 + (ey - e.y) ** 2 < (RG(e.k) + 8) ** 2) { fx.sangre(e.x, e.y, ang, 3, G.sangreDe(e.k)); break; }
          son(w === 2 ? 'escopeta' : w === 1 || w === 12 ? 'uzi' : w === 11 ? 'lanza' : 'pistola', dist(a[2], a[3], yo.x, yo.y));
        } else if (k === 'n') {
          const w = a[1] | 0;
          if (D.ARMAS[w] && (D.ARMAS[w].tipo === 'granada' || D.ARMAS[w].tipo === 'cohete')) {
            lanza({ id: a[0], w, x: a[2], y: a[3], ang: a[4] / 100, mio: false, vel: clamp(+a[5] || 0, 0, 2000) || undefined });
            const r = R.get(u), cohete = D.ARMAS[w].tipo === 'cohete';
            if (r) { r.rec = 1; r.av = a[4] / 100; }
            if (cohete) { const bo = G.boca(a[2], a[3], a[4] / 100, w, ESC); fx.fogonazo(bo[0], bo[1], bo[2], bo[3], a[4] / 100, w); }
            son(cohete ? 'cohete' : 'lanza', dist(a[2], a[3], yo.x, yo.y));
          }
        } else {
          proy = proy.filter(p => p.id !== a[0]);
          efectoBoom(a[1], a[2], a[3]);
        }
      }
    }
  }

  function eligeDirector() {
    if (!ONLINE) { soyDir = true; dirUid = cfg ? cfg.yo : null; return; }
    if (!cfg) return;
    const f = fueraSet(), p = [];
    for (const j of [...jugadores()].sort((a, b) => a.orden - b.orden)) {
      if (f.has(j.uid)) continue;
      if (j.uid === cfg.yo) { if (!cfg.mirando) p.push({ uid: j.uid, h: document.hidden }); }
      else if (V[j.uid]) p.push({ uid: j.uid, h: !!V[j.uid].h });
    }
    const a = p.find(x => !x.h) || p[0];
    const nuevo = a ? a.uid : null;
    const era = soyDir;
    dirUid = nuevo; soyDir = nuevo === cfg.yo;
    if (soyDir && !era && ultimoZb) aplicaZb(ultimoZb, true);
  }

  function llegaMarcador(m) {
    const antes = marcador;
    marcador = {
      nivel: Math.max(1, m.nivel | 0), caidos: Array.isArray(m.caidos) ? m.caidos : [], bajas: m.bajas || {},
      muertes: m.muertes || {}, puntos: m.puntos || {}, fuera: Array.isArray(m.fuera) ? m.fuera : [], meta: m.meta | 0, fin: m.fin || null,
      puntosEq: m.puntosEq && typeof m.puntosEq === 'object' ? m.puntosEq : null,
      infectados: Array.isArray(m.infectados) ? m.infectados.map(String) : [],
    };
    if (!cfg) return;
    if (infectado() && esZombi(cfg.yo) && !(antes.infectados || []).includes(cfg.yo)) {
      const cero = !(marcador.muertes || {})[cfg.yo];
      banner(cero ? 'ERES EL PACIENTE CERO · MUERDE' : 'TE INFECTARON · AHORA MUERDES'); son('gemido');
      yo.hp = Math.min(hpMax(), yo.hp + 60);
    }
    const b = (marcador.bajas || {})[cfg.yo] | 0;
    if (versus() && b > misBajas) { premio(equipos() ? '¡Baja para tu equipo!' : '¡Baja! ' + b + ' de ' + (cfg.meta || marcador.meta)); son('premio'); }
    misBajas = b;
    if (!versus() && yo.muerto && !terminado) {
      if (marcador.caidos.includes(cfg.yo)) vistoCaido = true;
      else if (vistoCaido && (marcador.nivel || 1) === yo.nivelMuerte) {
        // me levantaron donde caí, con media vida
        vistoCaido = false;
        yo.v = true; yo.muerto = false; yo.hp = hpMax() * 0.5; yo.inv = 2;
        banner('¡TE REVIVIERON!'); son('premio');
      }
    }
    if (marcador.fin && !terminado) acaba(marcador.fin);
    void antes;
  }

  function acaba(f) {
    terminado = true;
    let txt;
    const g = f.ganador || '';
    if (infectado()) txt = g === 'eq:humanos' ? (esZombi(cfg.yo) ? 'Los humanos aguantaron.' : '¡Aguantaste! Ganan los humanos.') : g === 'eq:infectados' ? (esZombi(cfg.yo) ? '¡Infectaron a todos!' : 'Te alcanzaron: ganan los infectados.') : 'Terminó sin ganador.';
    else if (equipos()) txt = g ? (g === 'eq:' + equipoDe(cfg.yo) ? '¡Ganó tu equipo!' : 'Gana el equipo ' + (g === 'eq:rojo' ? 'Rojo' : 'Azul') + '.') : 'Terminó sin ganador.';
    else if (versus()) txt = g ? (g === cfg.yo ? '¡Ganaste el versus!' : 'Gana ' + nombreDe(g) + '.') : 'Terminó sin ganador.';
    else txt = 'Cayeron todos en la ronda ' + (f.nivel || marcador.nivel) + '. ' +
      (g ? (g === cfg.yo ? '¡Hiciste más puntos que nadie!' : 'Más puntos: ' + nombreDe(g) + '.') : '');
    $('finTxt').textContent = txt;
    if (!cfg.mirando) pintaStats(); else $('finStats').textContent = '';
    $('otra').hidden = true;
    setTimeout(() => { $('fin').hidden = false; }, 1200);
  }

  // Mi estado, unas doce veces por segundo.
  function miEstado() {
    const e = {
      x: Math.round(yo.x), y: Math.round(yo.y), d: yo.d, v: yo.v && !yo.muerto ? 1 : 0, hp: Math.max(0, Math.round(yo.hp)), arm: Math.round(yo.arm || 0),
      w: yo.w, pts: yo.pts | 0, mul: yo.mul, k: yo.k, sk: skinId, mv: yo.mov ? 1 : 0,
    };
    if (yo.nv[yo.w]) e.nv = yo.nv[yo.w];
    if (pausado && !cfg.mirando) e.pz = 1;
    if (ping && T - ping.t < 4) e.pg = [ping.x, ping.y, ping.n];
    if (document.hidden) e.h = 1;
    const ahora = Date.now();
    misG = misG.filter(x => x[0] >= ahora - 3500).slice(-60);
    if (misG.length) e.g = misG;
    for (const k of ['s', 'n', 'x2']) {
      if (pend[k].length) cur[k] = { i: nid(), l: pend[k].splice(0).slice(-24), t: ahora };
      if (cur[k] && ahora - cur[k].t > 1600) cur[k] = null;
      if (cur[k]) e[k] = { i: cur[k].i, l: cur[k].l };
    }
    if (soyDir) e.zb = zbSale();
    return e;
  }

  // ---------- el paso ----------
  let rojo = 0, pubT = 0, pausaDesde = 0;
  const PAUSA_MAX = 120000;
  // Quién tiene la partida en pausa: yo, o (en línea) cualquier jugador que la
  // pidió hace menos de dos minutos. Un mirón solo se pausa a sí mismo.
  function quienPausa() {
    if (pausado) return cfg ? cfg.yo || 'yo' : 'yo';
    if (!ONLINE || !cfg) return '';
    const f = fueraSet(), ahora = Date.now();
    for (const j of jugadores()) {
      const r = R.get(j.uid);
      if (!r || !r.pz || f.has(j.uid) || ahora - r.pzDesde > PAUSA_MAX) continue;
      return j.uid;
    }
    return '';
  }
  function paso(dt) {
    if (!cfg || !M) return;
    if (pausado && ONLINE && Date.now() - pausaDesde > PAUSA_MAX) ponPausa(false);
    if (quienPausa()) {
      // En pausa nada se mueve, ni los enemigos: solo se sigue publicando.
      eligeDirector();
      if (ONLINE) { pubT += dt; if (pubT >= 1 / 12) { pubT = 0; enviar('estado', { e: miEstado() }); } }
      return;
    }
    T += dt;
    yo.bajasPaso = 0;
    eligeDirector();
    if (jugando && !terminado && !cfg.mirando) pasoYo(dt);
    if (soyDir) simDirector(dt);
    else {
      for (const e of E.values()) {
        e.x += (e.tx - e.x) * Math.min(1, dt * 10); e.y += (e.ty - e.y) * Math.min(1, dt * 10);
        e.flash = Math.max(0, (e.flash || 0) - dt);
        if (e.aturd > 0) e.aturd = Math.max(0, e.aturd - dt);
      }
      for (const f of F) { f.x += f.vx * dt; f.y += f.vy * dt; f.t -= dt; }
    }
    for (const e of E.values()) {
      if (e.sac > 0) e.sac = Math.max(0, e.sac - dt * 2.5);
      if (e.debil > 0) e.debil -= dt;
    }
    for (const r of RAYOS) r.t -= dt;
    for (const l of LUCES) l.t -= dt;
    while (LUCES.length && LUCES[0].t <= 0) LUCES.shift();
    for (const [u, l] of luzLlama) if ((l.t -= dt) <= 0) luzLlama.delete(u);
    for (const c of NAPALM) { c.t -= dt; if (c.t > 0 && Math.random() < dt * 40) fx.napalm(c.x, c.y, D.ESPECIALES[10].r); }
    while (NAPALM.length && NAPALM[0].t <= 0) NAPALM.shift();
    while (RAYOS.length && RAYOS[0].t <= 0) RAYOS.shift();
    for (const e of E.values()) {
      e.tb = (e.tb || 0) + ((e.aturd > 0 ? 1 : 0) - (e.tb || 0)) * Math.min(1, dt * (e.aturd > 0 ? 18 : 7));
      // lo que se dibuja gira y ataca suave, no a saltos de 45°
      e.av = e.av === undefined ? angDir(e.d) : giraHacia(e.av, angDir(e.d), dt * 12);
      e.aa = (e.aa || 0) + ((e.atk > 0 ? 1 : 0) - (e.aa || 0)) * Math.min(1, dt * 16);
    }
    for (const r of R.values()) {
      r.x += (r.tx - r.x) * Math.min(1, dt * 12); r.y += (r.ty - r.y) * Math.min(1, dt * 12);
      r.av = r.av === undefined ? angDir(r.d) : giraHacia(r.av, angDir(r.d), dt * 14);
      r.rec = Math.max(0, (r.rec || 0) - dt * 7);
    }
    yo.av = yo.av === undefined ? angDir(yo.d) : giraHacia(yo.av, angDir(yo.d), dt * 16);
    yo.rec = Math.max(0, (yo.rec || 0) - dt * (yo.w === 2 ? 4 : 8));
    ambiente(dt);
    pasoProy(dt);
    efectos(dt);
    const n = nivelObjetivo();
    if (!versus() && n !== nivelVisto && jugando) {
      nivelVisto = n;
      // Fase 4: la noche o el evento de la ronda van en el cartel
      const no = jefes() ? '' : D.nocheDe(n), ev = jefes() ? '' : D.eventoDe(n);
      banner((jefes() ? 'JEFE ' : 'RONDA ') + n + (no ? ' · ' + D.NOCHES[no].nombre.toUpperCase() : ev ? ' · ' + D.EVENTOS[ev].nombre.toUpperCase() : ''));
      if (no) premio('🌙 ' + D.NOCHES[no].nombre + ': ' + D.NOCHES[no].txt); else if (ev) premio('⚠ ' + D.EVENTOS[ev].nombre + ': ' + D.EVENTOS[ev].txt);
      son('nivel'); if (n > 1 && !cfg.mirando) alEmpezarNivel(n);
    }
    if (eleccion && (eleccion.t -= dt) <= 0) eligeVentaja(0);
    if (ONLINE) {
      pubT += dt;
      if (pubT >= 1 / 12) { pubT = 0; enviar('estado', { e: miEstado() }); }
    } else pasoN++;
  }

  function pasoYo(dt) {
    armaRejilla();
    // El multiplicador de chatarra baja solo; mucho más rápido sin bajas (D.bajaMultiChatarra).
    yo.sinBaja += dt;
    if (yo.mc > 1) yo.mc = D.bajaMultiChatarra(yo.mc, dt, yo.sinBaja > D.MULTI_CHATARRA.pausa);
    yo.cd -= dt; yo.inv = Math.max(0, yo.inv - dt);
    if (yo.mul > 1) {
      yo.combo -= dt;
      // Al vaciarse la barra la racha baja de a uno, no de golpe.
      if (yo.combo <= 0) { yo.mul--; yo.combo = yo.comboMax = yo.mul > 1 ? D.bajadaCombo(yo.mul) : 0; }
    }
    if (yo.muerto) {
      if (!ONLINE) { if (yo.fin > 0 && (yo.fin -= dt) <= 0) finPractica(); return; }
      if (versus()) { if ((yo.respawn -= dt) <= 0) { aparece(); for (const a of D.ARMAS_J) if (a.id) yo.ammo[a.id] = Math.max(yo.ammo[a.id], a.ini); } }
      else if ((marcador.nivel || 1) > yo.nivelMuerte) { aparece(); banner('¡DE VUELTA!'); if (vt('relevo')) yo.arm = Math.max(yo.arm || 0, 50); }
      return;
    }
    if (!yo.v) return;
    if (yo.vacio > 0 && (yo.vacio -= dt) <= 0 && !(yo.ammo[yo.w] > 0)) eligeArma(0);
    yo.sinGolpe += dt;
    if (vt('regenera') && yo.sinGolpe > 3 && yo.hp < hpMax()) yo.hp = Math.min(hpMax(), yo.hp + vt('regenera') * dt);
    if (yo.booms.length) { const bs = yo.booms; yo.booms = []; for (const [bx, by] of bs) explota(bx, by, 50, Math.round(60 * factorVentajas()), 4, nid(), true); }
    if (vt('dron')) pasoDron(dt);
    if (yo.eco && (yo.eco.t -= dt) <= 0) { const e = yo.eco; yo.eco = null; descarga(e.a, e.ang); }
    if (yo.napalm.length) pasoNapalm(dt);
    const en = entradaPaso();
    const { dx, dy, vel, mira, fija } = en;
    yo.mov = !!(dx || dy);
    yo.fija = fija || mira >= 0;
    if (mira >= 0) yo.d = mira;
    if (yo.mov) {
      const quieta = fija || mira >= 0;
      if (!quieta) yo.d = D.dirDe(dx, dy);
      const l = hyp(dx, dy), v = 110 * vel * (quieta ? 0.88 : 1) * (1 + 0.07 * vt('pies')) * (esZombi(cfg.yo) ? 1.2 : 1);
      mover(yo, dx / l * v * dt, dy / l * v * dt, 9);
    }
    if (en.disp) dispara();
    cinta(yo, 9, dt);
    if (!en.disp || !armaYo().gira) yo.giro = Math.max(0, yo.giro - dt * 1.5);
    if (yo.dorada > 0) yo.dorada = Math.max(0, yo.dorada - dt);
    // Cajas.
    for (const b of [...B.values()]) {
      if (ocultas.has(b.id) || dist(b.x, b.y, yo.x, yo.y) > 18) continue;
      if (soyDir) B.delete(b.id);
      else { ocultas.add(b.id); B.delete(b.id); misG.push([nid(), 'p', 0, 0, { caja: b.id }]); }
      abreCaja(b.k);
    }
    if (ONLINE && !versus()) pasoRevive(dt);
  }
  // Junto a la tumba de un compañero caído (a menos de 28 px) se llena el anillo; a los 3 s, lo revivo.
  function pasoRevive(dt) {
    let u = '', mejor = 28;
    for (const [k, r] of R) {
      if (r.v || !marcador.caidos.includes(k) || marcador.fuera.includes(k)) continue;
      const d = dist(r.x, r.y, yo.x, yo.y);
      if (d < mejor) { mejor = d; u = k; }
    }
    if (u !== revive.u) { revive.u = u; revive.t = 0; }
    if (!u) return;
    revive.t += dt;
    if (revive.t >= REVIVIR_T && T - (revive.enviado.get(u) ?? -99) > 5) {
      revive.enviado.set(u, T); revive.t = 0;
      enviar('revive', { v: u });
      premio('Reviviste a ' + nombreDe(u)); son('premio');
    }
  }
  // «¡Aquí!»: un marcador en el suelo, un poco delante de donde miro, que ven todos.
  function marcaAqui() {
    if (!ONLINE || !yo.v || yo.muerto) return;
    const [dx, dy] = DIRS[yo.d];
    ping = { x: Math.round(yo.x + dx * 70), y: Math.round(yo.y + dy * 70), t: T, n: ++pingN };
    son('clic');
  }

  /* Lo que el jugador le pide al personaje en este paso. Rehaciendo una
     partida sale de la prueba (`repite`); jugando, del teclado, el stick
     (mando o táctil) y, para fijar hacia dónde se mira, Shift / LT / el
     botón táctil. El stick derecho mira sin mover. Con la dirección fija
     se camina un poco más lento: retroceder disparando es una ventaja y
     cuesta algo. La velocidad va en veinteavos para que la grabadora
     anote un cambio solo cuando el stick se mueve de verdad. */
  function entradaPaso() {
    if (repite) return repite.ent;
    let dx = 0, dy = 0, vel = 1, mira = -1;
    let fija = teclas.has('ShiftLeft') || teclas.has('ShiftRight') || toque.fija;
    if (forzada) ({ dx, dy, vel, mira, fija } = forzada);   // los tests: un bot que pasa por la grabadora
    else if (!pausado) {
      if (teclas.has('KeyA') || teclas.has('ArrowLeft')) dx--;
      if (teclas.has('KeyD') || teclas.has('ArrowRight')) dx++;
      if (teclas.has('KeyW') || teclas.has('ArrowUp')) dy--;
      if (teclas.has('KeyS') || teclas.has('ArrowDown')) dy++;
      const m = leeMando();
      let sx = 0, sy = 0;
      if (m) {
        sx = m.ejes.lx; sy = m.ejes.ly;
        if (m.b.lt > 0.5) fija = true;
        if (hyp(m.ejes.rx, m.ejes.ry) > 0.35) { dirR = D.dirStick(m.ejes.rx, m.ejes.ry, dirR); mira = dirR; } else dirR = -1;
      }
      if (toque.id !== null && hyp(toque.x, toque.y) > hyp(sx, sy)) { sx = toque.x; sy = toque.y; }
      const r = Math.min(1, hyp(sx, sy));
      if (!dx && !dy && r > 0.12) {
        dirL = D.dirStick(sx, sy, dirL);
        // poco inclinado: gira sin avanzar; más, camina (más rápido cuanto más)
        if (r < 0.38) { if (mira < 0 && !fija) mira = dirL; }
        else { dx = DIRS[dirL][0]; dy = DIRS[dirL][1]; vel = 0.55 + 0.45 * (r - 0.38) / 0.62; }
      } else if (r <= 0.12) dirL = -1;
    }
    dx = Math.sign(dx); dy = Math.sign(dy);
    vel = dx || dy ? Math.round(vel * 20) / 20 : 1;
    const disp = forzada ? !!forzada.disp : !pausado && (teclas.has('Space') || toque.disp);
    const en = { dx, dy, vel, mira, fija: !!fija, disp };
    if (graba) {
      const j = [pasoN, 0, dx + 1 + 3 * (dy + 1), Math.round(vel * 20), mira + 1, (en.fija ? 1 : 0) | (disp ? 2 : 0)];
      const c = j.slice(2).join();
      if (c !== graba.ult && graba.j.length < MAX_JUGADAS) { graba.ult = c; graba.j.push(j); }
    }
    return en;
  }
  // Una jugada grabada [paso, 0, …] → la entrada de los pasos que siguen.
  function entradaDe(j) {
    const m = j[2] | 0, b = j[5] | 0;
    return { dx: (m % 3) - 1, dy: ((m / 3) | 0) - 1, vel: (j[3] | 0) / 20, mira: (j[4] | 0) - 1, fija: !!(b & 1), disp: !!(b & 2) };
  }

  function abreCaja(k) {
    son('recoge');
    // Caja dorada: furia dorada, doble daño y munición sin gastar por un rato.
    if (k === 3) { yo.dorada = D.DORADA_T; premio('¡Furia dorada! ×' + D.DORADA + ' de daño y munición infinita'); son('premio'); return; }
    if (k === 1) { yo.hp = Math.min(hpMax(), yo.hp + 50); premio('+50 vida'); return; }
    if (k === 2) { yo.arm = Math.min(D.ARMADURA.max, (yo.arm || 0) + D.ARMADURA.caja); premio('+' + D.ARMADURA.caja + ' armadura'); return; }
    const l = [...yo.tiene].filter(i => i !== 0 && yo.ammo[i] < armaDe(i).max);
    if (!l.length) { yo.chat += 30; chatPulso = 1; premio('+30 chatarra'); return; }
    const i = l[(rn() * l.length) | 0], a = armaDe(i), caja = Math.round(a.caja * (1 + 0.3 * vt('cargador')));
    yo.ammo[i] = Math.min(a.max, yo.ammo[i] + caja);
    premio('+' + caja + ' ' + a.nombre);
  }

  // La tienda: hay que estar al lado de un puesto ($) y tener los puntos.
  function tiendaCerca() {
    if (!yo.v || yo.muerto) return null;
    for (const t of M.tiendas || []) if (dist(t.x, t.y, yo.x, yo.y) < D.ALCANCE_TIENDA) return t;
    return null;
  }
  /* El precio de un suministro ahora (Fase 4c): botiquín y armadura suben con
     cada compra de la ronda (×1, ×1,5, ×3, ×6…); la munición cobra por lo que
     falta y nada si está todo lleno. */
  function faltaMunicion() {
    let suma = 0, n = 0;
    for (const i of yo.tiene) {
      if (i === 0) continue;
      const max = armaDe(i).max;
      if (!Number.isFinite(max) || max <= 0) continue;
      suma += Math.max(0, max - (yo.ammo[i] || 0)) / max; n++;
    }
    return n ? suma / n : 0;
  }
  function precioItem(id) {
    const p = D.precioTienda(id, yo.pot || 0, nivelObjetivo());
    const f = id === 'botiquin' ? D.factorCompras(yo.botiN) : id === 'armadura' ? D.factorCompras(yo.armN) : id === 'balas' ? D.factorMunicion(faltaMunicion()) : 1;
    return f === 1 ? p : Math.round(p * f / 10) * 10;
  }
  function compra(id) {
    if (!tiendaCerca()) return;
    const t = D.TIENDA.find(x => x.id === id);
    if (!t) return;
    if (id === 'potencia' && (yo.pot || 0) >= t.max) { son('clic'); premio('Potencia al máximo'); return; }
    if (id === 'armadura' && (yo.arm || 0) >= D.ARMADURA.max) { son('clic'); premio('Armadura completa'); return; }
    if (id === 'balas' && faltaMunicion() <= 0) { son('clic'); premio('Munición llena'); return; }
    if (id === 'botiquin' && yo.hp >= hpMax()) { son('clic'); premio('Vida completa'); return; }
    if (id === 'blindado' && yo.bl >= D.MURO_BLINDADO.max) { son('clic'); premio('Ya llevas ' + D.MURO_BLINDADO.max + ' muros reforzados'); return; }
    const precio = precioItem(id);
    if (yo.chat < precio) { son('clic'); premio('Te falta ' + (precio - yo.chat) + ' de chatarra'); return; }
    yo.chat -= precio;
    if (id === 'botiquin') yo.botiN = (yo.botiN || 0) + 1;
    if (id === 'armadura') yo.armN = (yo.armN || 0) + 1;
    if (id === 'balas') { for (const i of yo.tiene) if (i !== 0) yo.ammo[i] = armaDe(i).max; }
    else if (id === 'armadura') yo.arm = Math.min(D.ARMADURA.max, (yo.arm || 0) + 50);
    else if (id === 'botiquin') yo.hp = Math.min(hpMax(), yo.hp + 50);
    else if (id === 'potencia') yo.pot = (yo.pot || 0) + 1;
    else if (id === 'blindado') yo.bl++;
    son('compra');
    premio(t.nombre + ' −' + precio + (id === 'blindado' ? ' · ' + boton('F', 'b') + ' para ponerlo' : ''));
    pintaTienda(true);
  }
  /* Subir un arma un nivel: más daño, cadencia, munición… y otro aspecto. */
  function subeArma(i) {
    if (!tiendaCerca() || !yo.tiene.has(i)) return;
    const n = yo.nv[i] || 0, precio = D.precioNivelArma(i, n, nivelObjetivo()), a = D.ARMAS[i];
    if (!Number.isFinite(precio)) { son('clic'); premio(a.nombre + ' al máximo'); return; }
    if (yo.chat < precio) { son('clic'); premio('Te falta ' + (precio - yo.chat) + ' de chatarra'); return; }
    const antes = armaDe(i);
    yo.chat -= precio;
    yo.nv[i] = n + 1;
    if (n + 1 >= D.NIVEL_ARMA.max) medalla('maestro');
    if (n + 1 === D.NIVEL_ARMA.max + 1) banner('✦ ARSENAL LEGENDARIO');
    // La munición crece con el tope: lo que faltaba sigue faltando.
    if (i !== 0) yo.ammo[i] = Math.min(armaDe(i).max, yo.ammo[i] + Math.max(0, armaDe(i).max - antes.max));
    son('mejora');
    const ra = D.rangoArma(n + 1), cambio = ra !== D.rangoArma(n);
    premio(a.nombre + ' nivel ' + (n + 1) + (cambio ? ' · ¡' + D.RANGOS_ARMA[n + 1].toLowerCase() + '!' : '') + ' −' + precio);
    const esp = especial(i);
    if (esp) { banner('★ ' + esp.nombre.toUpperCase()); premio('★ ' + esp.nombre + ': ' + esp.txt); }
    pintaArmas(true); pintaTienda(true);
  }
  /* Pone un muro reforzado delante, como el muro falso pero de acero. */
  function ponBlindado() {
    if (!(yo.bl > 0)) { son('clic'); premio(tiendaCerca() ? 'Compra un muro reforzado (' + boton('M', 'b') + ')' : 'No te quedan muros reforzados'); return; }
    if (yo.cd > 0) return;
    if (pon({ id: 5, obj: 'muro', vida: D.MURO_BLINDADO.vida, bl: 1 })) { yo.bl--; yo.cd = 0.35; son('pon'); pintaTienda(true); }
  }

  function finPractica() {
    terminado = true;
    finPaso = pasoN;
    anotaRecord(nivelLocal);
    if (graba) graba.k = pasoN;
    // Al Club: el nivel al que llegaste y cuánto tardaste en llegar a él (en pasos), con la prueba.
    if (CLUB) Club.inmersivo(false);
    if (CLUB && graba && !repite) Club.result({ categoria: catClub(D.ORDEN_MAPAS[graba.m]), puntos: nivelLocal, tiempo: Math.round((pasoNivel + 1) * 1000 / 60) }, prueba());
    $('finTxt').textContent = 'Llegaste a la ronda ' + nivelLocal + ' con ' + yo.pts + ' puntos y ' + yo.k + ' bajas.';
    pintaStats();
    $('otra').hidden = false;
    $('fin').hidden = false;
  }
  /* La pantalla final dice cómo jugaste: multiplicador máximo, precisión,
     jefes y con qué arma hiciste más bajas. */
  function pintaStats() {
    const st = yo.st, el = $('finStats');
    el.textContent = '';
    let mejor = -1;
    st.armas.forEach((n, i) => { if (n > 0 && D.ARMAS[i] && (mejor < 0 || n > st.armas[mejor])) mejor = i; });
    const filas = [
      ['Multiplicador de chatarra máximo', '×' + yo.mcMax.toFixed(2)],
      ['Racha más larga', yo.maxMul + ' bajas'],
      ['Bajas', yo.k],
      ['Precisión', st.disp ? Math.round(100 * st.acierto / st.disp) + ' %' : '—'],
      ['Jefes derrotados', st.jefes],
      ['Arma favorita', mejor >= 0 ? D.ARMAS[mejor].nombre + ' (' + st.armas[mejor] + ')' : '—'],
      ['Chatarra sin gastar', yo.chat],
      ['Ventajas', listaVentajas() || '—'],
    ];
    for (const [k, v] of filas) {
      const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = k; b.textContent = v; d.append(a, b); el.append(d);
    }
  }

  // ---------- efectos ----------
  // El humo de una bola que se apaga o de algo que aparece: fuego, ácido o niebla morada.
  function humo(x, y, k) {
    const C = D.ENEMIGOS[k] || {};
    fx.humo(x, y, 6, 14, C.acido ? 'acido' : k === 7 ? 'morado' : 'fuego');
    fx.humo(x, y, 3, 10);
  }
  function polvo(x, y) { fx.polvo(x, y, 12); fx.chispas(x, y, 0, 4, 10, '#d8d0c0'); fx.chispas(x, y, Math.PI, 4, 10, '#d8d0c0'); }
  // Una bala que da en un muro o un barril: chispas y una nube de polvo.
  function impactoMuro(x, y, ang, z) {
    fx.chispas(x, y, ang + Math.PI, 4, z);
    if (Math.random() < 0.5) fx.polvo(x, y, 2, z - 4);
    if (Math.random() < 0.3) son('chispa', dist(x, y, yo.x, yo.y));
  }
  function efectoBoom(x, y, r) {
    fx.boom(x, y, r);
    // la luz de la explosión: abre la oscuridad del Apagón y, en los demás mapas, alumbra el suelo (Fase 3.6)
    LUCES.push({ x, y, r: r * (M && (M.oscuro || mutD().oscuro) ? 2.4 : 1.9), t: 0.6, t0: 0.6 }); if (LUCES.length > 20) LUCES.shift();
    sacude = Math.min(10, sacude + r / 12);
    const dd = dist(x, y, yo.x, yo.y);
    son('boom', dd);
    if (yo.v && !yo.muerto && dd < 360) {
      const f = 1 - dd / 360;
      vibra(0.4 + 0.6 * f, 0.6 * f + 0.2, 160 + r * 2);
      if (r >= 80 && dd < 300) impacto(0.05);
    }
  }
  /* **Pausa de impacto**: unas centésimas casi detenidas en lo que pega
     fuerte (un jefe que cae, una explosión grande cerca, la escopeta a
     quemarropa). Frena solo esta pantalla, y menos de una décima. */
  let sacude = 0, hs = 0, pulso = 0;
  const impacto = s => { hs = Math.max(hs, Math.min(0.1, s)); };
  function efectos(dt) {
    fx.paso(dt);
    rojo = Math.max(0, rojo - dt * 1.5);
    sacude = Math.max(0, sacude - dt * 25);
    pulso = Math.max(0, pulso - dt * 2.2);
    chatPulso = Math.max(0, chatPulso - dt * 3);
    pasoChatarra(dt);
    pasoNumeros(dt);
  }
  /* El gemido de la horda: cada tanto gime (o gruñe, si es un diablo) uno
     de los enemigos cercanos, más seguido cuantos más haya. */
  let gemT = 1.2;
  function ambiente(dt) {
    if (!SND.activo() || !E.size || terminado) return;
    if ((gemT -= dt) > 0) return;
    const cerca = [];
    for (const e of E.values()) if (dist(e.x, e.y, camX, camY) < 460) cerca.push(e);
    gemT = cerca.length ? azar(0.6, 1.8) / Math.min(3, 1 + cerca.length / 8) : 1.5;
    if (!cerca.length) return;
    const e = cerca[(Math.random() * cerca.length) | 0], dd = dist(e.x, e.y, camX, camY);
    son(e.k === 1 || e.k === 13 || D.esJefe(e.k) ? 'grunido' : 'gemido', dd);
  }

  // ---------- audio (audio.js) ----------
  const son = (k, lejos) => SND.son(k, lejos);
  // ---------- dibujo (los modelos y efectos están en grafico.js) ----------
  // Tamaño de cada tipo de enemigo (índice = k de ENEMIGOS) y color de su vida.
  // Los modelos se dibujan un poco más grandes que su radio de choque, como en el original.
  const ESC = 1.15;
  const TALLA_Z = [1, 1, 0.92, 1.3, 1, 1, 1.6, 1.45, 1.45, 1.7, 1.4, 2.2, 2, 2.1, 2.2, 2.4, 1.22, 1.1, 0.62, 1, 1.05, 0.95, 1.15, 1.2, 0.95];
  const VIDA_Z = ['#a6e05a', '#ff6a3a', '#e8e8e8', '#c0392b', '#ffb347', '#7ee04a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#ff4a3a', '#f2c40f', '#b8c0cc', '#e8483a', '#7fe08a', '#c9a46a', '#ff5a5a', '#c8ff3a', '#e0b030', '#b06aff'];
  const PAL_SKIN = new Map();
  const palDe = id => { let p = PAL_SKIN.get(id); if (!p) { p = G.palJugador(D.skin(id)); PAL_SKIN.set(id, p); } return p; };

  // Un muro o una caja del mapa: los muros vecinos se funden en un bloque.
  function muroCelda(x, y, k) {
    if (k === 1) {
      const v = { n: celda(x, y - 1) === 1, s: celda(x, y + 1) === 1, e: celda(x + 1, y) === 1, o: celda(x - 1, y) === 1 };
      G.bloque(cx, x * TS, y * TS, TS, 28, v, G.muroDe(M.id), 7);
    } else G.bloque(cx, x * TS + 4, y * TS + 4, TS - 8, 15, {}, G.cajaDe(M.id), 5);
  }
  function dibujaObjeto(o) {
    if (o.k === 'muro') (o.bl ? G.muroBlindado : G.muroFalso)(cx, o.x, o.y, o.hp / o.max);
    else if (o.k === 'barril') G.barril(cx, o.x, o.y, o.hp / o.max, T);
    else G.carga(cx, o.x, o.y, T);
  }
  function dibujaEnemigo(e) {
    const ta = TALLA_Z[e.k] || 1, Cj = D.ENEMIGOS[e.k] || {}, jf = !!Cj.jefe;
    if (jf) {
      // Avisos del jefe: el suelo marca la onda, brilla al cargar, aura si está furioso.
      if (e.est === 1 && Cj.onda) {
        cx.fillStyle = 'rgba(255,40,20,' + (0.12 + 0.1 * Math.sin(T * 20)).toFixed(2) + ')';
        cx.beginPath(); cx.ellipse(e.x, e.y, Cj.onda, Cj.onda * 0.75, 0, 0, 7); cx.fill();
        cx.strokeStyle = 'rgba(255,60,30,.8)'; cx.lineWidth = 2; cx.stroke();
      }
      if (e.est === 2 || e.est === 5) {
        const pul = 0.5 + 0.5 * Math.sin(T * (e.est === 2 ? 24 : 8));
        G.brilla(cx, G.sprites()[e.est === 2 ? 'brillo' : 'fuego'], e.x, e.y - 18 * ta, 26 * ta, 0.25 + 0.3 * pul);
      }
      if (e.est === 4) cx.globalAlpha = 0.35;
    }
    // Excavador bajo tierra: un montículo que avanza; asomando, grietas que laten.
    if (Cj.cava && e.est > 0) {
      const ex = e.x, ey = e.y;
      if (e.est === 1) {
        cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(ex, ey + 2, 13, 6, 0, 0, 7); cx.fill();
        cx.fillStyle = '#5a4630'; cx.beginPath(); cx.ellipse(ex, ey, 11, 5.5, 0, Math.PI, 0); cx.fill();
        cx.fillStyle = '#7a5f40';
        for (let i = 0; i < 3; i++) { const a = T * 9 + i * 2.1 + e.id; cx.fillRect(ex + Math.cos(a) * 9, ey - 2 + Math.sin(a * 1.3) * 3, 2.4, 2.4); }
      } else {
        const pul = 0.5 + 0.5 * Math.sin(T * 22);
        cx.strokeStyle = 'rgba(40,24,10,' + (0.6 + 0.4 * pul).toFixed(2) + ')'; cx.lineWidth = 2;
        cx.beginPath();
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.id, r = 8 + 8 * pul; cx.moveTo(ex, ey); cx.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r * 0.6); }
        cx.stroke();
      }
      return;
    }
    // Vigía apuntando: el láser hasta donde va a disparar.
    if (Cj.vigia && e.est === 1 && (e.ax || e.ay)) {
      cx.strokeStyle = 'rgba(255,40,40,' + (0.35 + 0.35 * Math.sin(T * 30)).toFixed(2) + ')'; cx.lineWidth = 1.2;
      cx.beginPath(); cx.moveTo(e.x, e.y - 20 * ta); cx.lineTo(e.ax, e.ay - 14); cx.stroke();
      cx.fillStyle = 'rgba(255,40,40,.8)'; cx.beginPath(); cx.arc(e.ax, e.ay - 14, 2, 0, 7); cx.fill();
    }
    // Chamán curando: un anillo verde que se abre.
    if (Cj.cura && e.est === 1) {
      const r = (Cj.alcCura || 120) * (1 - (e.estT || 0) / 0.6 * 0.6);
      cx.strokeStyle = 'rgba(110,230,120,.55)'; cx.lineWidth = 2;
      cx.beginPath(); cx.ellipse(e.x, e.y, r, r * 0.75, 0, 0, 7); cx.stroke();
    }
    // Portaestandarte: el aura dorada que protege a los suyos, y su bandera.
    if (Cj.estandarte) {
      cx.strokeStyle = 'rgba(240,190,60,' + (0.25 + 0.15 * Math.sin(T * 4 + e.id)).toFixed(2) + ')'; cx.lineWidth = 2;
      cx.beginPath(); cx.ellipse(e.x, e.y, Cj.alcAura, Cj.alcAura * 0.75, 0, 0, 7); cx.stroke();
      cx.strokeStyle = '#5a3a1a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(e.x + 9, e.y - 4); cx.lineTo(e.x + 9, e.y - 46 * ta); cx.stroke();
      cx.fillStyle = '#b01a1a'; cx.beginPath(); cx.moveTo(e.x + 9, e.y - 46 * ta); cx.lineTo(e.x + 27 + 3 * Math.sin(T * 6), e.y - 40 * ta); cx.lineTo(e.x + 9, e.y - 33 * ta); cx.fill();
    }
    // Élite: aura de su color en el suelo.
    const El = e.el ? D.ELITES[e.el] : null;
    if (El) {
      cx.strokeStyle = El.color; cx.lineWidth = 2; cx.globalAlpha = 0.55 + 0.3 * Math.sin(T * 6 + e.id);
      cx.beginPath(); cx.ellipse(e.x, e.y, 13 * ta, 6.5 * ta, 0, 0, 7); cx.stroke();
      cx.globalAlpha = 1;
    }
    // El punto débil del jefe: un brillo amarillo en la espalda (delante del cuerpo solo si la espalda da a la cámara).
    const debil = jf ? () => {
      const dv = DIRS[e.d || 0], l = hyp(dv[0], dv[1]) || 1, rg = (Cj.rg || 18) * 0.55;
      const pul = 0.5 + 0.5 * Math.sin(T * 7 + e.id), bx = e.x - dv[0] / l * rg, by = e.y - dv[1] / l * rg * 0.6 - 22 * ta;
      cx.fillStyle = 'rgba(255,214,90,' + ((e.debil > 0 ? 0.95 : 0.35 + 0.35 * pul)).toFixed(2) + ')';
      cx.beginPath(); cx.moveTo(bx, by - 4); cx.lineTo(bx + 3.2, by); cx.lineTo(bx, by + 4); cx.lineTo(bx - 3.2, by); cx.closePath(); cx.fill();
    } : null;
    if (debil && DIRS[e.d || 0][1] > 0) debil();
    const quieto = e.aa > 0.5 || e.aturd > 0;
    // Sombra desvaneciéndose: casi transparente y con humo morado.
    if (Cj.sombra && e.est === 1) { cx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 30); if (Math.random() < 0.3) fx.humo(e.x, e.y - 10, 1, 8, 'morado'); }
    G.humanoide(cx, e.x, e.y, e.av ?? angDir(e.d), G.PAL_E[e.k] || G.PAL_E[0], {
      t: T * (e.k === 2 ? 1.7 : e.k === 3 ? 0.75 : 1) + (e.id % 10), mov: !quieto, atk: e.aa || 0, tumbo: Math.max(e.tb || 0, e.sac || 0),
      flash: e.flash > 0, talla: ta * ESC, brillo: e.k === 4 ? 0.5 + 0.5 * Math.sin(T * 10 + e.id) : 0
    });
    cx.globalAlpha = 1;
    if (debil && DIRS[e.d || 0][1] <= 0) debil();
    if (jf || !(e.hp < e.max)) return;   // la vida del jefe va arriba, en grande
    const hy = e.y - 54 * ta;
    cx.fillStyle = 'rgba(0,0,0,.7)'; cx.fillRect(e.x - 10, hy - 0.5, 20, 3.5);
    cx.fillStyle = El ? El.color : VIDA_Z[e.k] || VIDA_Z[0]; cx.fillRect(e.x - 9.5, hy, 19 * clamp(e.hp / e.max, 0, 1), 2.5);
  }
  // Un jugador: anillo de su color en el suelo y el modelo con el arma en la mano.
  function dibujaJugador(x, y, ang, sk, mov, w, rec, color, t, nv, zombi) {
    cx.strokeStyle = color; cx.lineWidth = 1.6; cx.globalAlpha = 0.85;
    cx.beginPath(); cx.ellipse(x, y, 12.5, 6, 0, 0, 7); cx.stroke();
    cx.globalAlpha = 1;
    // un infectado se ve como un zombi, sin arma
    if (zombi) G.humanoide(cx, x, y, ang, G.PAL_E[0], { t, mov, atk: rec, talla: ESC });
    else G.humanoide(cx, x, y, ang, palDe(sk), { t, mov, arma: w, rec, talla: ESC, nivel: nv || 0 });
  }

  let camX = 0, camY = 0, W = 0, H = 0, esc = 1, dpr = 1, leadX = 0, leadY = 0;
  let cartel = null;              // solo en la repetición: el cartel de la ronda
  const REPITE_W = 1080, REPITE_H = 1920;   // el cuadro entero de un video vertical
  function dibuja() {
    dpr = REPITE ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const w = REPITE ? REPITE_W : Math.round(innerWidth * dpr), h = REPITE ? REPITE_H : Math.round(innerHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    W = w; H = h;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = '#1b1916'; cx.fillRect(0, 0, W, H);
    if (!M) { fondoMenu(); return; }
    // un hito del multiplicador acerca la cámara un instante
    esc = (REPITE ? Math.max(REPITE_W / (12 * TS), REPITE_H / (M.alto * TS)) : clamp(Math.min(innerWidth / (22 * TS), innerHeight / (14 * TS)), 0.6, 3) * dpr) * (1 + 0.07 * pulso * pulso);
    // cámara: se adelanta un poco hacia donde mira el personaje (18/14 px;
    // con 34/26 se movía demasiado al girar)
    let tx = M.ancho * TS / 2, ty = M.alto * TS / 2;
    if (yo.v && !yo.muerto) {
      leadX += (DIRS[yo.d][0] * 18 - leadX) * 0.06; leadY += (DIRS[yo.d][1] * 14 - leadY) * 0.06;
      tx = yo.x + leadX; ty = yo.y + leadY;
    }
    else { const r = [...R.values()].find(r => r.v); if (r) { tx = r.x; ty = r.y; } else if (yo.muerto) { tx = yo.x; ty = yo.y; } }
    camX += (tx - camX) * 0.15; camY += (ty - camY) * 0.15;
    if (!Number.isFinite(camX) || Math.abs(camX - tx) > 600) { camX = tx; camY = ty; }
    const vw = W / esc, vh = H / esc, mw = M.ancho * TS, mh = M.alto * TS;
    let cxv = mw <= vw ? mw / 2 : clamp(camX, vw / 2, mw - vw / 2);
    let cyv = mh <= vh ? mh / 2 : clamp(camY, vh / 2 - 24, mh - vh / 2);
    cxv += azar(-1, 1) * sacude; cyv += azar(-1, 1) * sacude;
    cx.setTransform(esc, 0, 0, esc, W / 2 - cxv * esc, H / 2 - cyv * esc);
    cx.imageSmoothingEnabled = true;
    const x0 = Math.max(0, Math.floor((cxv - vw / 2) / TS) - 1), x1 = Math.min(M.ancho - 1, Math.ceil((cxv + vw / 2) / TS) + 1);
    const y0 = Math.max(0, Math.floor((cyv - vh / 2) / TS) - 1), y1 = Math.min(M.alto - 1, Math.ceil((cyv + vh / 2) / TS) + 2);
    // el suelo, con toda la sangre y las quemaduras de la partida, y las sombras
    if (fx.suelo) fx.suelo.dibuja(cx, cxv - vw / 2 - 4, cyv - vh / 2 - 4, cxv + vw / 2 + 4, cyv + vh / 2 + 4);
    if (M.cinta) dibujaCintas(x0, x1, y0, y1);
    // los cuerpos que caen, debajo de todo lo que sigue de pie
    fx.dibujaCadaveres(cx);
    // lo que tiene altura, ordenado por su base
    const lista = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = M.celdas[y * M.ancho + x];
      if (c) lista.push({ y: y * TS + TS - (c === 2 ? 4 : 0), f: () => muroCelda(x, y, c) });
    }
    for (const t of M.tiendas || []) lista.push({ y: t.y + 4, f: () => G.puesto(cx, t.x, t.y, T, yo.v && !yo.muerto && dist(t.x, t.y, yo.x, yo.y) < D.ALCANCE_TIENDA) });
    for (const o of O.values()) lista.push({ y: o.k === 'muro' ? o.y + TS / 2 : o.k === 'carga' ? o.y - 8 : o.y, f: () => dibujaObjeto(o) });
    for (const b of B.values()) lista.push({ y: b.y, f: () => G.caja(cx, b.x, b.y, b.k, T, b.id % 97) });
    for (const c of CH) lista.push({ y: c.y, f: () => G.chatarra(cx, c.x, c.y, T, c.id, c.z) });
    for (const e of E.values()) lista.push({ y: e.y, f: () => dibujaEnemigo(e) });
    for (const [u, r] of R) {
      if (!r.v) { lista.push({ y: r.y, f: () => G.tumba(cx, r.x, r.y) }); continue; }
      lista.push({ y: r.y, f: () => dibujaJugador(r.x, r.y, r.av ?? angDir(r.d), r.sk, r.mv, r.w, r.rec || 0, colorDe(u), T + ordenDe(u), r.nv, esZombi(u)) });
    }
    const veoYo = cfg && !cfg.mirando && yo.v && !yo.muerto;
    if (cfg && !cfg.mirando && (yo.v || yo.muerto)) {
      if (veoYo) lista.push({ y: yo.y, f: () => {
        if (yo.fija) flechaFija();
        if (yo.inv > 0 && Math.floor(T * 12) % 2) return;
        if (yo.dorada > 0) G.brilla(cx, G.sprites().brillo, yo.x, yo.y - 16, 30, 0.35 + 0.2 * Math.sin(T * 12));
        dibujaJugador(yo.x, yo.y, yo.av, skinId, yo.mov, yo.w, yo.rec || 0, colorDe(cfg.yo), T, yo.nv[yo.w], esZombi(cfg.yo));
      } });
      else lista.push({ y: yo.y, f: () => G.tumba(cx, yo.x, yo.y) });
    }
    lista.sort((a, b) => a.y - b.y);
    for (const l of lista) l.f();
    // Detrás de un muro te sigues viendo: tu silueta, tenue, encima de todo.
    if (veoYo && (celda(Math.floor(yo.x / TS), Math.floor(yo.y / TS) + 1) === 1 || celda(Math.floor(yo.x / TS), Math.floor((yo.y + 14) / TS)) === 1)) {
      cx.globalAlpha = 0.32;
      G.humanoide(cx, yo.x, yo.y, yo.av, palDe(skinId), { t: T, mov: yo.mov, arma: yo.w, rec: yo.rec || 0, sinSombra: true, talla: ESC, nivel: yo.nv[yo.w] || 0 });
      cx.globalAlpha = 1;
    }
    // granadas y cohetes en el aire
    for (const p of proy) {
      if (D.ARMAS[p.w].tipo === 'granada') G.granada(cx, p.x, p.y, p.z || 0, p.giro || 0);
      else G.cohete(cx, p.x, p.y, Math.atan2(p.vy, p.vx));
    }
    // bolas de fuego y de ácido, y la roca del Titán
    for (const f of F) {
      if (f.roca) {
        const t0 = f.t0 || 1, q = clamp(1 - (f.t || 0) / t0, 0, 1), r = (D.ENEMIGOS[f.k] || {}).onda || 70;
        cx.strokeStyle = 'rgba(255,50,30,' + (0.4 + 0.4 * q).toFixed(2) + ')'; cx.lineWidth = 2;
        cx.beginPath(); cx.ellipse(f.tx, f.ty, r * (0.4 + 0.6 * q), r * 0.75 * (0.4 + 0.6 * q), 0, 0, 7); cx.stroke();
        cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(f.x, f.y, 7, 3, 0, 0, 7); cx.fill();
        const z = Math.sin(q * Math.PI) * 120;
        G.modelo(cx, f.x, f.y - z, T * 3, [{ r: 0, f: 0, z: 6, w: 13, d: 12, h: 11, c: '#6e665e' }, { r: 2, f: 1, z: 15, w: 7, d: 6, h: 4, c: '#8a8278' }], {});
        continue;
      }
      // la bala del Vigía: un trazo rojo corto
      if ((D.ENEMIGOS[f.k] || {}).vigia) {
        const l = hyp(f.vx, f.vy) || 1;
        cx.strokeStyle = '#ffd0b0'; cx.lineWidth = 2.2;
        cx.beginPath(); cx.moveTo(f.x, f.y - 14); cx.lineTo(f.x - f.vx / l * 14, f.y - 14 - f.vy / l * 14); cx.stroke();
        continue;
      }
      // el charco del Tóxico (Fase 4): una bola quieta, dibujada como mancha
      if (!f.vx && !f.vy) {
        const pul = 0.75 + 0.25 * Math.sin(T * 5 + f.id);
        cx.fillStyle = 'rgba(150,230,40,' + (0.35 * pul).toFixed(2) + ')'; cx.beginPath(); cx.ellipse(f.x, f.y, 14, 9, 0, 0, 7); cx.fill();
        cx.fillStyle = 'rgba(210,255,90,' + (0.5 * pul).toFixed(2) + ')'; cx.beginPath(); cx.ellipse(f.x - 3, f.y - 1, 5, 3, 0, 0, 7); cx.fill();
        continue;
      }
      G.bola(cx, f.x, f.y, f.vx, f.vy, f.k === 5 || !!(D.ENEMIGOS[f.k] || {}).acido);
    }
    // los rayos: un zigzag azul que tiembla, con su halo
    for (const r of RAYOS) {
      cx.globalAlpha = clamp(r.t / 0.2, 0, 1);
      for (const [ancho, col] of [[5, 'rgba(120,190,255,.35)'], [1.8, '#e8f6ff']]) {
        cx.strokeStyle = col; cx.lineWidth = ancho; cx.beginPath(); cx.moveTo(r.pts[0][0], r.pts[0][1]);
        for (let i = 1; i < r.pts.length; i++) {
          const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i];
          for (let j = 1; j <= 4; j++) { const q = j / 4, jit = j < 4 ? 7 : 0; cx.lineTo(x0 + (x1 - x0) * q + (Math.random() - 0.5) * jit, y0 + (y1 - y0) * q + (Math.random() - 0.5) * jit); }
        }
        cx.stroke();
      }
      cx.globalAlpha = 1;
    }
    fx.dibuja(cx);
    if (numDano) dibujaNumeros();
    // Como en el original: vida, arma y balas justo encima de cada cabeza.
    for (const [u, r] of R) if (r.v) {
      barraVida(r.x, r.y, r.hp, r.arm);
      rotulo(nombreDe(u), r.x, r.y - 59, colorDe(u));
    }
    if (M.oscuro || mutD().oscuro) oscuridad(cxv, cyv);
    else if (LUCES.length || luzLlama.size) luces();
    // marcadores «¡aquí!» (míos y de los demás) y el anillo de revivir
    const pinta = (p, color, nom) => {
      const q = (T - p.t) / 4, pul = 0.5 + 0.5 * Math.sin(T * 10);
      cx.globalAlpha = clamp(1.2 - q, 0, 1);
      cx.strokeStyle = color; cx.lineWidth = 2;
      cx.beginPath(); cx.ellipse(p.x, p.y, 10 + 6 * pul, 5 + 3 * pul, 0, 0, 7); cx.stroke();
      cx.fillStyle = color; cx.beginPath(); cx.moveTo(p.x, p.y - 8); cx.lineTo(p.x - 6, p.y - 20); cx.lineTo(p.x + 6, p.y - 20); cx.fill();
      rotulo('¡Aquí! · ' + nom, p.x, p.y - 26, color);
      cx.globalAlpha = 1;
    };
    if (ping && T - ping.t < 4) pinta(ping, colorDe(cfg.yo), 'tú');
    for (const [u, r] of R) if (r.pg && T - r.pg.t < 4) pinta(r.pg, colorDe(u), nombreDe(u));
    if (revive.u && revive.t > 0) {
      const r = R.get(revive.u);
      if (r) {
        cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 4; cx.beginPath(); cx.arc(r.x, r.y - 14, 15, 0, 7); cx.stroke();
        cx.strokeStyle = '#7fe08a'; cx.lineWidth = 3; cx.beginPath(); cx.arc(r.x, r.y - 14, 15, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * clamp(revive.t / REVIVIR_T, 0, 1)); cx.stroke();
        rotulo('Reviviendo…', r.x, r.y - 36, '#7fe08a');
      }
    }
    if (veoYo) {
      barraVida(yo.x, yo.y, yo.hp, yo.arm, hpMax());
      if (vt('dron') && yo.v && !yo.muerto) dibujaDron(yo.x + Math.cos(T * 2.4) * 20, yo.y - 40 + Math.sin(T * 4.8) * 3);
      const a = D.ARMAS[yo.w], bal = yo.w === 0 ? '∞' : String(yo.ammo[yo.w] | 0);
      rotulo(a.nombre + ': ' + bal, yo.x, yo.y - 59, yo.w !== 0 && !(yo.ammo[yo.w] > 0) ? '#ff6a5a' : '#fff');
    }
    $('rojo').style.boxShadow = 'inset 0 0 ' + Math.round(80 + 80 * rojo) + 'px rgba(200,0,0,' + (rojo * 0.7 + (yo.v && yo.hp < 30 ? 0.25 + 0.15 * Math.sin(T * 6) : 0)).toFixed(2) + ')';
  }
  /* Las cintas: franjas oscuras con flechas que avanzan hacia donde empujan. */
  function dibujaCintas(x0, x1, y0, y1) {
    const fase = (T * D.VEL_CINTA) % 12;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = M.cinta[y * M.ancho + x];
      if (!k) continue;
      const px = x * TS, py = y * TS, [dx, dy] = DIRS[k - 1];
      cx.fillStyle = '#3d3a36'; cx.fillRect(px + 1, py + 3, TS - 2, TS - 6);
      cx.fillStyle = '#2a2826'; cx.fillRect(px + 1, py + 3, TS - 2, 2); cx.fillRect(px + 1, py + TS - 5, TS - 2, 2);
      cx.save(); cx.beginPath(); cx.rect(px + 1, py + 5, TS - 2, TS - 10); cx.clip();
      cx.strokeStyle = 'rgba(242,193,78,.55)'; cx.lineWidth = 2;
      const mx = px + TS / 2, my = py + TS / 2;
      for (let i = -2; i <= 2; i++) {
        const o = i * 12 + fase, cxa = mx + dx * o, cya = my + dy * o;
        cx.beginPath();
        cx.moveTo(cxa - dx * 4 - dy * 6, cya - dy * 4 + dx * 6); cx.lineTo(cxa + dx * 2, cya + dy * 2); cx.lineTo(cxa - dx * 4 + dy * 6, cya - dy * 4 - dx * 6);
        cx.stroke();
      }
      cx.restore();
    }
  }
  /* El Apagón: una capa negra sobre el mundo con huecos de luz alrededor de
     los jugadores, las tiendas, las bolas de fuego y las explosiones
     recientes. Solo se dibuja: no cambia nada de la partida. */
  const LUCES = [];
  let capaOscura = null;
  function oscuridad(cxv, cyv) {
    if (!capaOscura) capaOscura = document.createElement('canvas');
    const c = capaOscura;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const o = c.getContext('2d');
    if (!o) return;
    o.globalCompositeOperation = 'source-over';
    o.clearRect(0, 0, W, H);
    o.fillStyle = 'rgba(4,6,12,.9)'; o.fillRect(0, 0, W, H);
    o.globalCompositeOperation = 'destination-out';
    const hueco = (wx, wy, r, a) => {
      const sx = (wx - cxv) * esc + W / 2, sy = (wy - cyv) * esc + H / 2, sr = r * esc;
      const g = o.createRadialGradient(sx, sy, sr * 0.25, sx, sy, sr);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      o.fillStyle = g; o.beginPath(); o.arc(sx, sy, sr, 0, 7); o.fill();
    };
    if (yo.v && !yo.muerto) hueco(yo.x, yo.y - 10, 170, 1);
    for (const r of R.values()) if (r.v) hueco(r.x, r.y - 10, 150, 1);
    for (const t of M.tiendas || []) hueco(t.x, t.y, 60, 0.7);
    for (const f of F) hueco(f.x, f.y, 55, 0.8);
    for (const e of E.values()) if (D.esJefe(e.k) && e.est === 2) hueco(e.x, e.y, 70, 0.6);   // el jefe que carga brilla
    for (const l of LUCES) hueco(l.x, l.y, l.r, (l.t / l.t0).toFixed(2));
    for (const l of luzLlama.values()) hueco(l.x, l.y, l.r, 0.9);
    if (yo.v && yo.cd > 0 && yo.w !== 5) hueco(yo.x, yo.y, 90, 0.5);   // el fogonazo propio
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(c, 0, 0); cx.restore();
  }
  /* Fase 3.6: con luz, cada explosión alumbra un instante lo que la rodea:
     un resplandor cálido sumado encima (modo «lighter»), que se apaga con
     la luz. Solo se dibuja. */
  function luces() {
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    for (const l of [...LUCES, ...luzLlama.values()]) {
      const a = l.t / l.t0, f = a * a;
      const g = cx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      g.addColorStop(0, 'rgba(255,170,80,' + (0.26 * f).toFixed(3) + ')');
      g.addColorStop(0.45, 'rgba(255,110,40,' + (0.11 * f).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,80,20,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(l.x, l.y, l.r, 0, 7); cx.fill();
    }
    cx.restore();
  }
  /* Con la dirección fija, una flecha en el suelo dice hacia dónde se dispara. */
  function flechaFija() {
    const a = angDir(yo.d), c = Math.cos(a), s = Math.sin(a), x = yo.x + c * 19, y = yo.y + s * 15;
    cx.fillStyle = 'rgba(242,193,78,.75)';
    cx.beginPath();
    cx.moveTo(x + c * 6, y + s * 4.5);
    cx.lineTo(x - s * 4 - c * 2, y + c * 3 - s * 1.5);
    cx.lineTo(x + s * 4 - c * 2, y - c * 3 - s * 1.5);
    cx.closePath(); cx.fill();
  }
  /* Los números de daño (opcionales, en la pausa): los golpes seguidos a un
     mismo enemigo se suman en un número, para que la Uzi no llene la
     pantalla. */
  let numDano = lee('boxhead.numeros', '0') === '1', NUM = [];
  function anotaDano(e, d) {
    if (!numDano || d <= 0) return;
    const n = NUM.find(n => n.e === e.id && n.t < 0.18);
    if (n) { n.v += d; n.t = 0; n.x = e.x; n.y = e.y; return; }
    NUM.push({ e: e.id, v: d, t: 0, x: e.x + azar(-4, 4), y: e.y, jefe: D.esJefe(e.k), ta: TALLA_Z[e.k] || 1 });
    if (NUM.length > 40) NUM.shift();
  }
  function pasoNumeros(dt) { if (NUM.length) { for (const n of NUM) n.t += dt; NUM = NUM.filter(n => n.t < 0.8); } }
  function dibujaNumeros() {
    cx.textAlign = 'center'; cx.lineJoin = 'round';
    for (const n of NUM) {
      const q = n.t / 0.8, y = n.y - 44 * n.ta - 18 * q;
      cx.globalAlpha = q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4;
      cx.font = 'bold ' + (n.jefe ? 11 : 9) + 'px Trebuchet MS, sans-serif';
      cx.lineWidth = 2.4; cx.strokeStyle = 'rgba(0,0,0,.85)'; cx.strokeText(Math.round(n.v), n.x, y);
      cx.fillStyle = n.v >= 60 ? '#ffd54a' : '#fff'; cx.fillText(Math.round(n.v), n.x, y);
    }
    cx.globalAlpha = 1;
  }
  function rotulo(t, x, y, col) {
    cx.font = 'bold 9px Trebuchet MS, sans-serif'; cx.textAlign = 'center';
    cx.lineWidth = 2.4; cx.strokeStyle = 'rgba(0,0,0,.85)'; cx.lineJoin = 'round';
    cx.strokeText(t, x, y); cx.fillStyle = col; cx.fillText(t, x, y);
  }
  // El dron de la ventaja: un cuerpo chico con dos hélices y una luz.
  function dibujaDron(x, y) {
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(x, y + 36, 6, 2.5, 0, 0, 7); cx.fill();
    cx.fillStyle = '#2b2f36'; cx.fillRect(x - 6, y - 3, 12, 6);
    cx.fillStyle = '#4d5560'; cx.fillRect(x - 6, y - 3, 12, 2);
    cx.strokeStyle = 'rgba(220,230,240,.7)'; cx.lineWidth = 1.2;
    const g = T * 40;
    for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(x + s * 9, y - 4, 6, 1.6, g * s, 0, 7); cx.stroke(); }
    cx.fillStyle = Math.sin(T * 8) > 0 ? '#ff4a3a' : '#7a1a14'; cx.fillRect(x - 1, y + 1, 2, 2);
  }
  function barraVida(x, y, hp, arm, max = 100) {
    const f = clamp(hp / max, 0, 1);
    cx.fillStyle = '#000'; cx.fillRect(x - 13, y - 56, 26, 4.5);
    cx.fillStyle = '#4a0f0b'; cx.fillRect(x - 12.5, y - 55.5, 25, 3.5);
    cx.fillStyle = f < 0.3 ? '#ff4a3a' : '#3fe04a'; cx.fillRect(x - 12.5, y - 55.5, 25 * f, 3.5);
    cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(x - 12.5, y - 55.5, 25 * f, 1.2);
    if (arm > 0) {
      const a = clamp(arm / D.ARMADURA.max, 0, 1);
      cx.fillStyle = '#000'; cx.fillRect(x - 13, y - 52, 26, 2.5);
      cx.fillStyle = '#4fa8ff'; cx.fillRect(x - 12.5, y - 51.5, 25 * a, 1.5);
    }
  }
  /* El fondo del menú: una horda que cruza despacio sobre el piso del
     patio, con su sangre en el suelo. */
  const DESFILE = [0, 0, 1, 0, 2, 0, 3, 0, 1, 4, 0, 5];
  function fondoMenu() {
    const s = Math.max(1.6, Math.min(3.2, innerHeight / 260)) * dpr, w = W / s, h = H / s, t = performance.now() / 1000;
    cx.setTransform(s, 0, 0, s, 0, 0);
    cx.imageSmoothingEnabled = true;
    const g = cx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2c2722'); g.addColorStop(1, '#4a3f33');
    cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    const base = h * 0.78, paso = Math.max(46, w / 9);
    const fila = [];
    DESFILE.forEach((k, i) => {
      const x = ((t * 16 + i * paso) % (DESFILE.length * paso)) - paso;
      fila.push({ x, y: base + ((i * 37) % 3) * 9, k, i });
    });
    fila.sort((a, b) => a.y - b.y);
    for (const z of fila) G.humanoide(cx, z.x, z.y, 0, G.PAL_E[z.k], { t: t * (z.k === 2 ? 1.5 : 1) + z.i, mov: true, talla: (TALLA_Z[z.k] || 1) * ESC, brillo: z.k === 4 ? 0.5 + 0.5 * Math.sin(t * 8) : 0 });
    cx.setTransform(1, 0, 0, 1, 0, 0);
    const v = cx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.45, Math.max(W, H) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)');
    cx.fillStyle = v; cx.fillRect(0, 0, W, H);
  }

  // ---------- HUD ----------
  let hudT = 0, firmaArmas = '', firmaTabla = '';
  const jefesVistos = new Set();
  let firmaJefe = '';
  // La barra grande de los jefes vivos, y su entrada con rugido la primera vez que se ven.
  function hudJefes() {
    const js = [...E.values()].filter(e => D.esJefe(e.k));
    for (const e of js) if (!jefesVistos.has(e.id)) {
      jefesVistos.add(e.id);
      if (jefesVistos.size > 60) jefesVistos.delete(jefesVistos.values().next().value);
      const C = D.ENEMIGOS[e.k];
      banner((C.jefe === 'grande' ? '☠ ' : '⚠ ') + C.nombre + (e.el === D.ELITE_CORRUPTO ? ' corrupto' : ''));
      premio(C.txt || '');
      son('jefe'); sacude = Math.min(10, sacude + 4);
      consejo('jefe');
    }
    const f = js.map(e => e.id + ':' + Math.round(100 * e.hp / e.max) + ':' + (e.el || 0)).join(',');
    if (f === firmaJefe) return;
    firmaJefe = f;
    const b = $('jefeBar');
    b.hidden = !js.length;
    b.textContent = '';
    for (const e of js.slice(0, 3)) {
      const C = D.ENEMIGOS[e.k], d = document.createElement('div');
      d.className = 'fila-j ' + C.jefe;
      const n = document.createElement('div'); n.textContent = C.nombre + (e.el === D.ELITE_CORRUPTO ? ' · corrupto' : '');
      const tu = document.createElement('div'); tu.className = 'tubo';
      const i = document.createElement('i'); i.style.width = clamp(100 * e.hp / e.max, 0, 100).toFixed(1) + '%';
      tu.appendChild(i); d.append(n, tu); b.appendChild(d);
    }
  }
  let caeAntes = false, quedanAntes = 0, consejoT = 0;
  // La música sigue a la partida: enemigos cerca, multiplicador y jefes.
  function ponMusica() {
    const hayJefe = [...E.values()].some(e => D.esJefe(e.k));
    SND.musica(terminado || quienPausa() ? -1 : clamp(E.size / 24, 0, 1) * 0.6 + clamp((yo.mul - 1) / 30, 0, 1) * 0.4, hayJefe);
  }
  function hud(dt) {
    pasoPremios(dt);
    pasoConsejo(dt);
    if (!cfg || !jugando) { SND.musica(-1); return; }
    hudJefes();
    const fr = yo.mul > 1 && yo.comboMax > 0 ? clamp(yo.combo / yo.comboMax, 0, 1) : 0;
    $('comboArco').setAttribute('stroke-dashoffset', (100 - fr * 100).toFixed(1));
    // El combo a punto de caer: el arco parpadea y suena un aviso al cruzar el cuarto.
    const cae = yo.mul > 1 && fr > 0 && fr < 0.25 && !yo.muerto;
    if (cae !== caeAntes) { $('marca').classList.toggle('cae', cae); if (cae) son('avisoCombo'); caeAntes = cae; }
    // Fase 4b: el «×» es el multiplicador de chatarra; la racha va debajo de los puntos.
    const mcTxt = '×' + yo.mc.toFixed(2);
    if ($('mul').textContent !== mcTxt) {
      const m = $('mul'), sube = Math.floor(yo.mc * 10) > Math.floor((parseFloat(m.textContent.slice(1)) || 1) * 10);
      m.textContent = mcTxt;
      if (sube) { m.classList.remove('sube'); void m.offsetWidth; m.classList.add('sube'); }
    }
    const raTxt = yo.mul > 1 ? 'racha ' + yo.mul : '';
    if ($('rachaN').textContent !== raTxt) $('rachaN').textContent = raTxt;
    const qp = quienPausa();
    $('pausa').hidden = !qp;
    $('seguir').hidden = !pausado;
    $('pausaSub').textContent = !qp ? '' : !ONLINE ? 'La práctica está detenida.'
      : pausado ? 'Nadie se mueve hasta que sigas (máximo dos minutos).' : 'Pausa de ' + nombreDe(qp) + '.';
    if (eleccion) $('elecBarra').style.width = clamp(100 * eleccion.t / D.ESPERA_VENTAJA, 0, 100).toFixed(1) + '%';
    if (qp) { const lv = listaVentajas(); if ($('pausaVent').textContent !== lv) $('pausaVent').textContent = lv; $('pausaVent').hidden = !lv; }
    hudT -= dt;
    if (hudT > 0) return;
    hudT = 0.2;
    $('ptsN').textContent = yo.pts;
    $('chatN').textContent = yo.chat;
    $('chatN').parentNode.classList.toggle('pulso', chatPulso > 0.3);
    ponMusica();
    // Consejos que dependen de dónde se está.
    if (!cfg.mirando && yo.v && !yo.muerto) {
      if (tiendaCerca()) consejo('tienda');
      if (T > 25) consejo('fijar');
      for (const o of O.values()) if (o.k === 'barril' && !o.u && dist(o.x, o.y, yo.x, yo.y) < 110) { consejo('barril'); break; }
    }
    $('kN').textContent = yo.k;
    const quedan = dir.q + E.size;
    if (!versus() && quedan === 5 && quedanAntes > 5 && dir.q === 0) son('quedan');
    quedanAntes = quedan;
    const pe = marcador.puntosEq || {};
    const humanos = jugadores().filter(j => !(marcador.fuera || []).includes(j.uid) && !esZombi(j.uid)).length;
    const resta = Math.max(0, Math.ceil(AGUANTE_T - dir.t));
    $('nivel').innerHTML = infectado()
      ? (esZombi(cfg.yo) ? '<b style="color:' + COLOR_EQ.infectados + '">Infectado</b>' : 'Humano') + ' · quedan <b>' + humanos + '</b> · ' + Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0')
      : equipos()
      ? '<b style="color:' + COLOR_EQ.rojo + '">Rojo ' + (pe.rojo | 0) + '</b> · <b style="color:' + COLOR_EQ.azul + '">Azul ' + (pe.azul | 0) + '</b> · a ' + (marcador.meta || cfg.meta || 20)
      : versus()
      ? 'Versus · <b>' + ((marcador.bajas || {})[cfg.yo] | 0) + '</b> de ' + (cfg.meta || marcador.meta || 10)
      : (jefes() ? 'Jefe <b>' : 'Ronda <b>') + nivelObjetivo() + '</b> · quedan ' + quedan;
    const mt = versus() || jefes() ? '' : textoMetas();
    if ($('metas').textContent !== mt) { $('metas').textContent = mt; $('metas').hidden = !mt; $('pausaMetas').textContent = mt; }
    pintaArmas(false);
    if (cfg.mirando) $('aviso').textContent = 'Estás mirando';
    else if (yo.muerto && ONLINE) $('aviso').textContent = versus() ? 'Vuelves en ' + Math.max(0, Math.ceil(yo.respawn)) + '…' : 'Caíste: vuelves cuando tu equipo limpie el nivel';
    else $('aviso').textContent = '';
    pintaTienda(false);
    $('armN').textContent = Math.round(yo.arm || 0);
    $('potN').textContent = (yo.pot || 0) ? ' · Potencia +' + (yo.pot * 10) + ' %' : '';
    $('blN').textContent = yo.bl ? ' · Muros reforzados ' + yo.bl + ' (' + boton('F', 'b') + ')' : '';
    // tabla
    const filas = activos().map(j => {
      const u = j.uid, mio = u === cfg.yo, r = R.get(u);
      const pts = versus() ? ((marcador.bajas || {})[u] | 0) : mio ? yo.pts : r ? r.pts : ((marcador.puntos || {})[u] | 0);
      const caido = (marcador.caidos || []).includes(u) || (mio ? yo.muerto : r ? !r.v : true);
      return { u, pts, caido, n: j.nombre };
    });
    const f = JSON.stringify(filas);
    if (f !== firmaTabla) {
      firmaTabla = f;
      const t = $('tabla');
      t.textContent = '';
      t.hidden = !ONLINE;
      for (const r of filas) {
        const d = document.createElement('div');
        if (r.caido) d.className = 'caido';
        const n = document.createElement('span'), i = document.createElement('i'), b = document.createElement('b');
        i.style.background = colorDe(r.u);
        n.append(i, document.createTextNode(r.n));
        b.textContent = r.pts;
        d.append(n, b);
        t.append(d);
      }
    }
  }

  /* ---------- la tienda ----------
     Un panel sobre la barra de armas mientras se está junto a un puesto $:
     cada artículo es un botón con su icono, su precio y su tecla. Se arma
     una vez y luego solo cambian clases y textos (re-crearlo cada 0,2 s se
     comería un clic a medias). Los botones no toman el foco: Espacio dispara
     y no debe volver a comprar lo último que se tocó. */
  const ICONOS = {
    balas: '<svg viewBox="0 0 32 32"><g stroke="#2a1a06" stroke-width="1"><rect x="6" y="11" width="5" height="15" fill="#d9a441"/><path d="M6 11q2.5-7 5 0z" fill="#c9cdd4"/><rect x="13.5" y="9" width="5" height="17" fill="#e6b44c"/><path d="M13.5 9q2.5-7 5 0z" fill="#c9cdd4"/><rect x="21" y="11" width="5" height="15" fill="#d9a441"/><path d="M21 11q2.5-7 5 0z" fill="#c9cdd4"/></g><rect x="5" y="25" width="22" height="3" rx="1" fill="#6e4d14"/></svg>',
    armadura: '<svg viewBox="0 0 32 32"><path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#2d6fb8" stroke="#0d2442" stroke-width="1.5"/><path d="M16 6l8 3v6c0 5-3.5 8.6-8 10.4z" fill="#9fd0ff" opacity=".55"/></svg>',
    botiquin: '<svg viewBox="0 0 32 32"><rect x="4" y="8" width="24" height="18" rx="3" fill="#f4f4f4" stroke="#333" stroke-width="1.2"/><rect x="12" y="4" width="8" height="5" rx="1.5" fill="none" stroke="#777" stroke-width="2"/><path d="M13.5 11h5v4.5H23v5h-4.5V25h-5v-4.5H9v-5h4.5z" fill="#d42020"/></svg>',
    potencia: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#5a1a0c" stroke="#ff8a3d" stroke-width="1.5"/><path d="M18 3L8 18h7l-2 11 11-16h-7z" fill="#ffd54a" stroke="#7a3a00" stroke-width="1"/></svg>',
    blindado: '<svg viewBox="0 0 32 32"><path d="M4 10l6-4h18l-6 4z" fill="#aab4c1" stroke="#2a2f36"/><rect x="4" y="10" width="18" height="16" fill="#7d8794" stroke="#2a2f36"/><path d="M22 10l6-4v16l-6 4z" fill="#5d6672" stroke="#2a2f36"/><clipPath id="tFr"><rect x="4" y="18" width="18" height="5"/></clipPath><g clip-path="url(#tFr)"><rect x="4" y="18" width="18" height="5" fill="#f2c14e"/><path d="M3 23l5-5h3l-5 5zM10 23l5-5h3l-5 5zM17 23l5-5h3l-5 5z" fill="#1b1b1b"/></g><g fill="#d6dce4"><circle cx="7" cy="13" r="1"/><circle cx="19" cy="13" r="1"/></g></svg>'
  };
  let tiendaArmada = false, firmaTienda = '';
  const sinFoco = b => { b.tabIndex = -1; b.addEventListener('mousedown', e => e.preventDefault()); };
  function armaTienda() {
    tiendaArmada = true;
    const sum = $('tSum'), ar = $('tArmas');
    sum.textContent = ''; ar.textContent = '';
    for (const t of D.TIENDA) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'art'; b.dataset.id = t.id; sinFoco(b);
      b.innerHTML = '<kbd>' + t.tecla + '</kbd><span class="lleva"></span><i class="ico">' + (ICONOS[t.id] || '') + '</i><b class="nom"></b><span class="pre"></span><small class="det"></small>';
      b.querySelector('.nom').textContent = t.nombre;
      b.querySelector('.det').textContent = t.txt;
      b.title = t.nombre + ': ' + t.txt;
      alTocar(b, () => accion(6, idxTienda(t.id)));
      sum.append(b);
    }
    for (const a of D.ARMAS_J) {
      const b = document.createElement('button'), c = document.createElement('canvas');
      b.type = 'button'; b.className = 'art'; b.dataset.arma = a.id; sinFoco(b);
      c.width = 104; c.height = 60;
      b.innerHTML = '<span class="lleva"></span><i class="ico"></i><b class="nom"></b><span class="est"></span><span class="pre"></span>';
      b.querySelector('.ico').append(c);
      alTocar(b, () => accion(5, a.id));
      ar.append(b);
    }
  }
  function pintaTienda(fuerza) {
    const tc = jugando && !cfg?.mirando && tiendaCerca(), el = $('tienda');
    if (!tc) { if (!el.hidden) el.hidden = true; return; }
    if (!tiendaArmada) armaTienda();
    const mando = conMando() ? Mando.familia() : '', n = nivelObjetivo();
    const firma = [yo.chat, yo.pot, Math.round(yo.arm || 0), Math.round(yo.hp), yo.bl, yo.w, [...yo.tiene].join('.'), yo.nv.join('.'), n, mando, yo.botiN | 0, yo.armN | 0, yo.ammo.join('.')].join('|');
    if (!fuerza && !el.hidden && firma === firmaTienda) return;
    firmaTienda = firma;
    el.hidden = false;
    $('tPts').textContent = yo.chat;
    $('tAyuda').textContent = mando ? 'cruceta o clic' : 'clic o tecla';
    $('tAyudaU').textContent = mando ? Mando.glifo('y') : 'U';
    for (const b of $('tSum').children) {
      const id = b.dataset.id, t = D.TIENDA.find(x => x.id === id);
      const lleno = (id === 'potencia' && (yo.pot || 0) >= t.max) || (id === 'armadura' && (yo.arm || 0) >= D.ARMADURA.max) || (id === 'balas' && faltaMunicion() <= 0) ||
        (id === 'botiquin' && yo.hp >= hpMax()) || (id === 'blindado' && yo.bl >= D.MURO_BLINDADO.max);
      const precio = precioItem(id);
      b.querySelector('kbd').textContent = mando ? Mando.glifo(MANDO_TIENDA[id]) : t.tecla;
      b.classList.toggle('max', lleno);
      b.classList.toggle('caro', !lleno && yo.chat < precio);
      b.querySelector('.pre').textContent = lleno ? (id === 'potencia' ? 'Máximo' : 'Lleno') : precio;
      b.querySelector('.lleva').textContent = id === 'potencia' ? (yo.pot ? '+' + yo.pot * 10 + '%' : '') : id === 'blindado' ? (yo.bl ? '×' + yo.bl : '') : '';
    }
    for (const b of $('tArmas').children) {
      const i = +b.dataset.arma, a = D.ARMAS[i], n = yo.nv[i] || 0, precio = D.precioNivelArma(i, n, nivelObjetivo()), ra = D.rangoArma(n);
      b.hidden = !yo.tiene.has(i);
      if (b.hidden) continue;
      if (+b.dataset.dibujado !== n) { b.dataset.dibujado = n; const c = b.querySelector('canvas'); G.iconoArma(c.getContext('2d'), i, c.width, c.height, n); }
      b.className = 'art r' + ra + (yo.w === i ? ' mano' : '') + (!Number.isFinite(precio) ? ' max' : yo.chat < precio ? ' caro' : '');
      b.querySelector('.nom').textContent = a.nombre + (ra ? ' ' + D.RANGOS_ARMA[n].toLowerCase() : '');
      const mx = D.NIVEL_ARMA.max;
      b.querySelector('.est').innerHTML = '<i>' + '★'.repeat(Math.min(n, mx)) + '</i>' + '★'.repeat(Math.max(0, mx - n)) + (n > mx ? '<b>' + '✦'.repeat(n - mx) + '</b>' : '');
      b.querySelector('.pre').textContent = Number.isFinite(precio) ? precio : 'Máximo';
      b.querySelector('.lleva').textContent = yo.w === i ? (mando ? Mando.glifo('y') : 'U') : '';
      const esp = D.ESPECIALES[i];
      b.title = a.nombre + ' · nivel ' + n + ' de ' + (n >= D.NIVEL_ARMA.max ? D.NIVEL_ARMA.leyenda + ' (legendarios desde la ronda ' + D.NIVEL_ARMA.desde + ')' : D.NIVEL_ARMA.max) + (Number.isFinite(precio) ? ' · subir: +15 % daño, más cadencia y munición' : '') +
        (esp ? (n >= D.NIVEL_ARMA.max ? ' · ★ ' : ' · al máximo: ★ ') + esp.nombre + ' — ' + esp.txt : '');
    }
  }

  function pintaArmas(fuerza) {
    const firma = D.ARMAS_J.map(a => (yo.tiene.has(a.id) ? 1 : 0) + ':' + (a.id === 0 ? '∞' : yo.ammo[a.id]) + ':' + (yo.nv[a.id] || 0)).join() + '|' + yo.w;
    if (!fuerza && firma === firmaArmas) return;
    firmaArmas = firma;
    const el = $('armas');
    if (el.children.length !== D.ARMAS_J.length) {
      el.textContent = '';
      for (const [i, a] of D.ARMAS_J.entries()) {
        const s = document.createElement('div'), c = document.createElement('canvas'), b = document.createElement('b'), nv = document.createElement('i'), sp = document.createElement('span');
        s.className = 'slot'; c.width = 68; c.height = 40; b.textContent = TECLAS_ARMA[i] || ''; nv.className = 'nv';
        G.iconoArma(c.getContext('2d'), a.id, 68, 40);
        s.title = a.nombre + (D.ESPECIALES[a.id] ? ' · al máximo: ★ ' + D.ESPECIALES[a.id].nombre : '');
        s.append(b, nv, c, sp);
        el.append(s);
      }
    }
    D.ARMAS_J.forEach((a, i) => {
      const s = el.children[i], tiene = yo.tiene.has(a.id);
      // Las armas de multiplicador alto no ocupan la barra hasta que se ganan (salvo la siguiente).
      const sig = D.ARMAS_J.find(b => !yo.tiene.has(b.id));
      s.style.display = tiene || a.desbloquea < 60 || a === sig ? '' : 'none';
      s.classList.toggle('sel', yo.w === a.id);
      s.classList.toggle('falta', !tiene && a !== sig);   // en el celular no ocupan sitio
      s.classList.toggle('no', !tiene || (a.id !== 0 && !(yo.ammo[a.id] > 0)));
      s.lastChild.textContent = !tiene ? 'racha ' + a.desbloquea : a.id === 0 ? '∞' : yo.ammo[a.id];
      // El nivel de tienda: estrellas en la esquina y el icono con el color del rango.
      const n = yo.nv[a.id] || 0, c = s.querySelector('canvas');
      s.querySelector('.nv').textContent = '★'.repeat(n);
      if (+s.dataset.nv !== n) { s.dataset.nv = n; G.iconoArma(c.getContext('2d'), a.id, 68, 40, n); }
    });
  }

  let bannerT = null;
  function banner(t) {
    if (REPITE) { cartel = { t, vida: 2.2 }; return; }   // la repetición lo pinta en el lienzo
    const b = $('banner');
    b.textContent = t; b.classList.add('ver');
    clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('ver'), 2200);
  }
  /* **Los avisos van a la vez, no en fila**: hasta tres líneas, cada una
     2,2 s, y las mejoras de arma seguidas se juntan en una («+3 más»). En
     fila, una racha larga atrasaba los avisos decenas de segundos y el
     «+50 vida» de una caja salía cuando ya no venía al caso. */
  const PREMIOS = [];
  function premio(t, tipo) {
    if (!t) return;
    if (tipo === 'mejora') {
      const g = PREMIOS.find(p => p.tipo === 'mejora' && p.vida > 0.5);
      if (g) { g.n++; g.el.textContent = g.txt + ' · +' + (g.n - 1) + ' más'; g.vida = 2.2; return; }
    }
    const el = document.createElement('div');
    el.textContent = t;
    $('premios').append(el);
    PREMIOS.push({ el, txt: t, tipo, n: 1, vida: 2.2 });
    while (PREMIOS.length > 3) PREMIOS.shift().el.remove();
    if (/^¡Nueva|:/.test(t)) son('premio');
  }
  function pasoPremios(dt) {
    for (const p of PREMIOS) {
      p.vida -= dt;
      if (p.vida < 0.3) p.el.classList.add('sale');
    }
    while (PREMIOS.length && PREMIOS[0].vida <= 0) PREMIOS.shift().el.remove();
  }

  /* **Consejos, una sola vez cada uno** (se recuerdan en `boxhead.consejos`;
     la pausa los apaga). Salen cuando vienen al caso: la primera tienda, el
     primer barril cerca, el primer jefe… y nombran el botón del mando si hay
     uno conectado. */
  const CONSEJOS = {
    tienda: () => 'Junto al puesto $ se compra con chatarra: munición, armadura, botiquín y mejoras de arma' + (conMando() ? ' (cruceta y ' + Mando.glifo('y') + ').' : ' (clic o las teclas que muestra).'),
    chatarra: () => 'La chatarra que sueltan tus bajas es la moneda de la tienda. Los puntos solo suben: son tu marcador.',
    combo: () => 'Cada baja suma a tu racha (da armas y mejoras) y sube el multiplicador de chatarra (el número grande de arriba). Si dejas de matar, los dos bajan.',
    arma: () => 'Arma nueva. Cámbiala con ' + boton('Q/E', 'lb') + (conMando() ? '/' + Mando.glifo('rb') : ' o los números 1–8') + '.',
    barril: () => 'Dispárale a los barriles rojos: explotan y se llevan a la horda que esté cerca.',
    jefe: () => 'Los jefes avisan antes de golpear: si el suelo se pone rojo, sal del círculo.',
    fijar: () => 'Mantén ' + boton('Shift', 'lt') + ' para fijar hacia dónde miras: retrocedes disparando de frente.',
  };
  let consejosOn = lee('boxhead.consejosOn', '1') !== '0', vistosC = new Set();
  try { vistosC = new Set(JSON.parse(lee('boxhead.consejos', '[]'))); } catch {}
  const colaC = [];
  function consejo(id) {
    if (REPITE || !consejosOn || vistosC.has(id) || !CONSEJOS[id] || (cfg && cfg.mirando)) return;
    vistosC.add(id);
    guarda('boxhead.consejos', JSON.stringify([...vistosC]));
    colaC.push(id);
  }
  function pasoConsejo(dt) {
    const el = $('consejo');
    if (consejoT > 0) { consejoT -= dt; if (consejoT <= 0) el.classList.remove('ver'); return; }
    if (consejoT > -1) { consejoT -= dt; return; }   // un respiro entre uno y otro
    const id = colaC.shift();
    if (!id || !jugando) return;
    el.textContent = '💡 ' + CONSEJOS[id]();
    el.classList.add('ver');
    consejoT = 6.5;
  }

  function ponPausa(v) {
    pausado = v;
    if (v) pausaDesde = Date.now();
    if (CLUB) Club.inmersivo(!v && jugando && !terminado);
    $('pausa').hidden = !v;
  }
  /* Las opciones de la pausa: música (y su volumen), números de daño,
     vibración del mando y consejos. Se guardan en este navegador. */
  function armaOpciones() {
    const mus = SND.opcionesMusica();
    const ch = (id, v, fn) => { const el = $(id); el.checked = v; el.onchange = () => fn(el.checked); };
    ch('optMusica', mus.on, v => { SND.ponMusica(v, null); guarda('boxhead.musica', v ? '1' : '0'); });
    const r = $('optMusVol'); r.value = Math.round(mus.vol * 100);
    r.oninput = () => { SND.ponMusica(null, r.value / 100); guarda('boxhead.musVol', r.value); };
    ch('optNumeros', numDano, v => { numDano = v; NUM = []; guarda('boxhead.numeros', v ? '1' : '0'); });
    ch('optVibra', vibraOn, v => { vibraOn = v; guarda('boxhead.vibra', v ? '1' : '0'); if (v) vibra(0.6, 0.6, 120); });
    ch('optConsejos', consejosOn, v => { consejosOn = v; guarda('boxhead.consejosOn', v ? '1' : '0'); if (v) { vistosC.clear(); guarda('boxhead.consejos', '[]'); } });
  }
  SND.ponMusica(lee('boxhead.musica', '1') !== '0', clamp((+lee('boxhead.musVol', '60') || 0) / 100, 0, 1));
  armaOpciones();
  // la ayuda de teclas se pliega y se recuerda
  function ponAyuda(ver) { $('ayuda').classList.toggle('plegada', !ver); guarda('boxhead.ayuda', ver ? '1' : '0'); }
  $('ayudaX').onclick = () => ponAyuda(false);
  $('ayudaVer').onclick = () => ponAyuda(true);
  ponAyuda(lee('boxhead.ayuda', '1') !== '0');

  /* **Pantalla completa** (⛶ en el HUD, el menú y la pausa): la pide para la
     página entera, que en el Solo Club y en la sala es el iframe (los dos lo
     crean con `allow="fullscreen"`). El lienzo se mide en cada cuadro, así que
     no hay nada que reacomodar. Sin atajo de teclado: la F es el muro
     reforzado. Esc la cierra el navegador sin pasarnos la tecla, así que al
     salir de ella jugando solo se pone la pausa, que es lo que Esc hace aquí. */
  const docPc = document.documentElement;
  const hayPc = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
    !!(docPc.requestFullscreen || docPc.webkitRequestFullscreen);
  const enPc = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function alternaPc() {
    try {
      const f = enPc() ? (document.exitFullscreen || document.webkitExitFullscreen) : (docPc.requestFullscreen || docPc.webkitRequestFullscreen);
      const r = f && f.call(enPc() ? document : docPc, { navigationUI: 'hide' });
      if (r && r.catch) r.catch(() => {});
    } catch (e) { /* el navegador no dejó: se sigue en ventana */ }
  }
  function pintaPc() {
    const si = enPc(), t = si ? 'Salir de pantalla completa' : 'Pantalla completa';
    for (const b of document.querySelectorAll('.pc')) {
      b.hidden = !hayPc;
      b.setAttribute('aria-pressed', String(si));
      b.title = t;
      if (b.id === 'pcHud') { b.setAttribute('aria-label', t); b.textContent = si ? '🗗' : '⛶'; }
      else b.textContent = (si ? '🗗 ' : '⛶ ') + t;
    }
  }
  for (const b of document.querySelectorAll('.pc')) b.onclick = () => { b.blur(); alternaPc(); };
  const alCambiarPc = () => {
    pintaPc();
    if (!enPc() && !ONLINE && jugando && !terminado && !pausado) ponPausa(true);
  };
  document.addEventListener('fullscreenchange', alCambiarPc);
  document.addEventListener('webkitfullscreenchange', alCambiarPc);
  pintaPc();

  // ---------- menú ----------
  function pintaMenu() {
    const ms = $('mapas');
    ms.textContent = '';
    for (const id of D.ORDEN_MAPAS) {
      const b = document.createElement('button');
      b.className = 'btn2' + (id === mapaElegido ? ' sel' : '');
      b.textContent = D.MAPAS[id].nombre;
      b.onclick = () => { mapaElegido = id; guarda('boxhead.mapa', id); pintaMenu(); if (CLUB) Club.category(catClub(id)); };
      ms.append(b);
    }
    // récords de la práctica en cada mapa
    const rec = D.ORDEN_MAPAS.filter(m => records[m] && records[m].n > 0).map(m => D.MAPAS[m].nombre + ' ' + records[m].n);
    $('records').textContent = rec.length ? 'Tus récords (ronda): ' + rec.join(' · ') : '';
    const sk = $('skins');
    sk.textContent = '';
    for (const s of D.SKINS) {
      const libre = skinLibre(s), m = s.medalla && D.medallaDe(s.medalla);
      const b = document.createElement('button'), c = document.createElement('canvas');
      b.type = 'button';
      b.className = 'skin' + (s.id === skinId ? ' sel' : '') + (libre ? '' : ' cerrada');
      c.width = 80; c.height = 104;
      const g = c.getContext('2d');
      g.scale(2, 2);
      G.humanoide(g, 20, 47, 1.15, G.palJugador(s), { arma: 0, t: 0 });
      b.append(c, document.createTextNode((libre ? '' : '🔒 ') + s.nombre));
      if (!libre) b.title = 'Se gana con la medalla «' + m.nom + '»: ' + m.txt;
      b.onclick = () => {
        if (!libre) { $('skinInfo').textContent = '🔒 ' + s.nombre + ' se gana con la medalla «' + m.nom + '»: ' + m.txt; return; }
        skinId = s.id; guarda('boxhead.skin', s.id); $('skinInfo').textContent = ''; pintaMenu();
      };
      sk.append(b);
    }
    // las medallas: ganadas a color, el resto apagadas con lo que piden
    $('medN').textContent = medallas.size + '/' + D.MEDALLAS.length;
    const md = $('medallas');
    md.textContent = '';
    for (const m of D.MEDALLAS) {
      const d = document.createElement('div'), ic = document.createElement('i'), t = document.createElement('b'), x = document.createElement('span');
      d.className = 'medalla' + (medallas.has(m.id) ? ' ganada' : '');
      ic.textContent = m.i; t.textContent = m.nom;
      const s = D.SKINS.find(k => k.medalla === m.id);
      x.textContent = m.txt + (s ? ' Abre a ' + s.nombre + '.' : '');
      d.append(ic, t, x); md.append(d);
    }
  }
  $('jugar').onclick = () => {
    SND.inicia();
    if (ONLINE) {
      if (!cfg) { $('cuenta').textContent = 'Listo: empieza en cuanto el anfitrión abra la partida.'; return; }
      $('menu').hidden = true;
      return;
    }
    practica();
  };
  $('seguir').onclick = () => ponPausa(false);
  $('otra').onclick = () => { $('fin').hidden = true; $('hud').hidden = true; jugando = false; M = null; cfg = null; $('menu').hidden = false; pintaMenu(); };
  if (ONLINE) {
    $('menuMapas').hidden = true;
    $('cuenta').textContent = 'Elige tu personaje; la partida empieza cuando la sala arranque.';
  } else if (CLUB) {
    $('cuenta').textContent = 'Solo Club: cada mapa tiene su tabla. Cuenta el nivel más alto al que llegas.';
    Club.category(catClub(mapaElegido));
  } else $('cuenta').textContent = 'Práctica en solitario: nada se guarda.';
  pintaMenu();

  // ---------- bucle ----------
  let ultimo = performance.now();
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    let dts = dt;
    if (hs > 0) { hs -= dt; dts = dt * 0.08; }
    if (!document.hidden) {
      // En la práctica, pasos fijos (la grabadora cuenta pasos); como mucho
      // cuatro por cuadro, y lo que sobre de un tirón se pierde.
      if (ONLINE) paso(dts);
      else if (quienPausa()) acumula = 0;
      else { acumula += dts; let n = 0; while (acumula >= PASO && n++ < 4) { paso(PASO); acumula -= PASO; } if (acumula > PASO) acumula = 0; }
      dibuja(); hud(dt);
    }
    requestAnimationFrame(cuadro);
  }
  if (!REPITE) requestAnimationFrame(cuadro);
  // Con la pestaña oculta requestAnimationFrame se para: el mundo sigue igual.
  setInterval(() => { if (document.hidden && ONLINE) { ultimo = performance.now(); paso(0.1); } }, 100);

  // Las jugadas de la prueba que tocan en este paso, desde la `i`; devuelve por dónde va.
  function jugadasDelPaso(p, i) {
    for (; i < p.j.length && p.j[i][0] === pasoN; i++) {
      const j = p.j[i];
      if (!Array.isArray(j) || !j.every(Number.isSafeInteger)) throw new Error('Una jugada de la prueba no tiene la forma esperada.');
      if (j[1] === 0) repite.ent = entradaDe(j);
      else if (ACCIONES[j[1]]) ACCIONES[j[1]](j[2]);
      else throw new Error('Una jugada de la prueba no existe.');
    }
    if (i < p.j.length && !(p.j[i][0] > pasoN)) throw new Error('Las jugadas de la prueba no van en orden.');
    return i;
  }

  /* Rehace una partida de práctica desde su prueba, sin dibujar ni sonar
     (en el verificador del Club, que carga este archivo en un trabajador o
     en Node con un DOM de mentira). Devuelve dónde terminó. */
  function rehace(p) {
    if (!p || p.v !== 1 || p.ve !== VE || typeof p.u !== 'string' || !Array.isArray(p.j) || !Number.isSafeInteger(p.k) || p.k < 0 || p.k > 6e6) throw new Error('La prueba de Pro BoxHead no tiene la forma esperada.');
    const mapa = D.ORDEN_MAPAS[p.m];
    if (!mapa) throw new Error('La prueba es de un mapa que no existe.');
    mapaElegido = mapa;
    practica(p.s >>> 0, false, p.u);
    repite = { ent: { dx: 0, dy: 0, vel: 1, mira: -1, fija: false, disp: false } };
    try {
      let i = 0;
      while (!terminado && pasoN <= p.k) { i = jugadasDelPaso(p, i); paso(PASO); }
      return { nivel: nivelLocal, pasos: finPaso, pasoNivel, terminada: terminado, pts: yo.pts, k: yo.k, mul: yo.maxMul, jefes: yo.st.jefes };
    } finally { repite = null; }
  }
  /* ---------- Repetición ----------
     Una partida guardada, rehecha en este mismo lienzo y al ritmo de quien la
     pide (el panel de Videos): sin bucle propio y sin guardar; suena solo si le
     piden `suena` (el video con sonido).
     `repite` queda puesto: es lo que apaga las medallas, el récord y el envío. */
  if (REPITE) window.__repite = p => {
    const mapa = p && D.ORDEN_MAPAS[p.m];
    if (!mapa || p.v !== 1 || p.ve !== VE || !Array.isArray(p.j)) throw new Error('La partida es de otra versión de Pro BoxHead.');
    let i = 0;
    const R = {
      dur: (p.k + 1) * PASO * 1000 + 1200, ancho: REPITE_W, alto: REPITE_H,
      reinicia() {
        i = 0; mapaElegido = mapa; cartel = null; hs = 0;
        practica(p.s >>> 0, false, p.u);
        repite = { ent: { dx: 0, dy: 0, vel: 1, mira: -1, fija: false, disp: false } };
        camX = NaN;
      },
      avanza(ms) {
        acumula += ms / 1000;
        while (acumula >= PASO) {
          acumula -= PASO;
          if (!terminado && pasoN <= p.k) { i = jugadasDelPaso(p, i); paso(PASO); }
          else { T += PASO; efectos(PASO); }     // la muerte termina de verse
          if (cartel && (cartel.vida -= PASO) <= 0) cartel = null;
        }
      },
      pinta() {
        dibuja();
        if (cartel) {
          cx.setTransform(1, 0, 0, 1, 0, 0);
          cx.globalAlpha = clamp(cartel.vida / 0.35, 0, 1);
          cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
          let t = 112;
          do cx.font = '900 ' + (t -= 4) + 'px system-ui,sans-serif'; while (t > 34 && cx.measureText(cartel.t).width > W * 0.88);
          cx.lineWidth = t / 5; cx.strokeStyle = '#000'; cx.fillStyle = '#ffd34d';
          cx.strokeText(cartel.t, W / 2, H * 0.27); cx.fillText(cartel.t, W / 2, H * 0.27);
          cx.globalAlpha = 1;
        }
        return cv;
      },
      marcador: () => [['Ronda', nivelLocal], ['Bajas', yo.k], ['Puntos', yo.pts | 0]],
      suena(op) { SND.ponMusica(!!op.musica, 0.6); SND.inicia(); return SND.cargando; },
      oye: ponMusica,
    };
    R.reinicia();
    return R;
  };

  // La prueba de la última partida de práctica (sin el dato interno `ult`).
  const prueba = () => graba && { v: graba.v, ve: graba.ve, u: graba.u, m: graba.m, s: graba.s, j: graba.j, k: graba.k };

  window.__boxhead = {
    rehace, prueba, accion, pasos: () => pasoN, entrada: en => { forzada = en || null; },
    paso: (dt = 1 / 60) => paso(dt),
    estado: () => ({ cfg, eleccion: eleccion ? eleccion.ops.slice() : null, vt: Object.assign({}, yo.vt), yo: { x: yo.x, y: yo.y, hp: yo.hp, v: yo.v, muerto: yo.muerto, pts: yo.pts, k: yo.k, mul: yo.mul, mc: yo.mc, w: yo.w, tiene: [...yo.tiene], ammo: yo.ammo.slice(), dorada: yo.dorada, giro: yo.giro, disparos: yo.st.disp, proyectiles: proy.length },
      soyDir, dirUid, nivel: nivelObjetivo(), dir: { n: dir.n, q: dir.q, t: dir.t }, enemigos: E.size, objetos: O.size, cajas: B.size, remotos: R.size, terminado }),
    dbg: () => ({ cd: yo.cd, ps: pend.s.length, jugando, pausado, w: yo.w, ammo0: yo.ammo[0] }),
    mundo: () => ({ E: [...E.values()].map(e => ({ id: e.id, k: e.k, x: e.x, y: e.y, hp: e.hp, max: e.max, est: e.est || 0, el: e.el || 0 })), F: F.map(f => ({ k: f.k, x: f.x, y: f.y })), O: [...O.values()].map(o => ({ k: o.k, x: o.x, y: o.y })), yo: { x: yo.x, y: yo.y, d: yo.d } }),
    teclas, practica, inmortal: v => { inmortal = !!v; },
    mapa: id => { mapaElegido = D.mapaValido(id); },   // para las pruebas: el mapa de la próxima práctica
    armas: () => { for (const a of D.ARMAS_J) desbloquea(a.id); pintaArmas(true); },
    elige: i => eligeArma(i),
    salta: n => { if (!ONLINE) { nivelLocal = n | 0; dir.n = (n | 0) - 1; E.clear(); } },
    // para probar la IA en la práctica: enemigos y objetos donde se pida
    calma: () => { if (!ONLINE) { dir.n = nivelObjetivo(); dir.q = 0; E.clear(); O.clear(); } },
    ponYo: (x, y) => { yo.x = x; yo.y = y; },
    enemigo: (k, x, y) => (ONLINE ? null : nuevoEnemigo(Math.max(1, dir.n), k, x, y).id),
    ponVida: (id, pc) => { const e = E.get(id); if (e && !ONLINE) e.hp = e.max * pc; },
    ponCaja: (k, x, y) => { if (!ONLINE) { const b = { id: nid(), k: k | 0, x: Math.round(x), y: Math.round(y) }; B.set(b.id, b); } },
    pon: (k, x, y) => { if (!ONLINE) peticion(cfg.yo, { pon: [D.ARMAS.findIndex(a => a.obj === k), x, y] }); },
    objetos: () => [...O.values()].map(o => ({ k: o.k, x: o.x, y: o.y, hp: o.hp, max: o.max, bl: o.bl || 0 })),
    // la tienda: puntos para probar, y lo comprado
    puntos: n => { yo.pts = n | 0; },
    chatarra: n => { yo.chat = n | 0; },
    vidaYo: (hp, arm) => { if (Number.isFinite(hp)) yo.hp = hp; if (Number.isFinite(arm)) yo.arm = arm; },
    nivelArma: (i, n) => { yo.nv[i] = clamp(n | 0, 0, D.NIVEL_ARMA.leyenda); pintaArmas(true); },   // para probar las habilidades de nivel máximo
    napalm: () => yo.napalm.length,
    // Fase 4: hace como si el enemigo llevara `s` segundos quieto (el respawn de atascados)
    envejece: (id, s) => { const e = E.get(id); if (e && !ONLINE) { e.qt = s; e.qx = e.x; e.qy = e.y; } },
    tienda: () => ({ nv: yo.nv.slice(), bl: yo.bl, pot: yo.pot, arm: yo.arm, pts: yo.pts, chat: yo.chat, tiendas: (M.tiendas || []).map(t => [t.x, t.y]), arma: armaDe(yo.w) }),
  };
  if (ONLINE) enviar('listo');
})();
