// PROTOTIPO de la partida nueva, al estilo HoloCure.
// QUÉ HACE: tú solo te mueves; las armas disparan solas; matas, recoges gemas,
// subes de nivel y eliges 1 de 4 cartas. Dos armas al máximo se fusionan.
// POR QUÉ ASÍ: el daño enemigo es casi solo por CONTACTO, así la pantalla se
// lee de un vistazo. Solo el jefe dibuja avisos rojos.
'use strict';
const $ = (s) => document.querySelector(s);                       // atajo para buscar un elemento
const lienzo = $('#mundo');                                        // el <canvas> donde se dibuja todo
const g = lienzo.getContext('2d');                                 // el "pincel" 2D del canvas
const panel = $('#panel'), caja = $('#caja');                      // ventana central de menús
const ARTE = globalThis.ARTE || { heroe: '../heroes.webp', rivales: '../rivales0.webp' }; // de dónde salen los dibujos
const imgHeroe = new Image(); imgHeroe.src = ARTE.heroe;           // hoja de Tesla (celdas de 128 px)
const imgRival = new Image(); imgRival.src = ARTE.rivales;         // hoja de enemigos (celdas de 80 px)

const DURACION = 600;          // la partida dura 10 minutos (en segundos)
const MAX_ENEMIGOS = 250;      // tope para que la pantalla no se sature
const MAX_ARMAS = 5;           // cuántas armas puedes llevar a la vez
const MAX_OBJETOS = 6;         // cuántos objetos puedes llevar a la vez
const NIVEL_ARMA = 7;          // nivel máximo de cada arma
const ALTO_VISTA = 460;        // cuántas unidades de mundo se ven de alto

// ---------- Catálogo: armas, objetos y habilidades ----------
const ARMAS = {
  rayo:     ['Rayo en cadena', 'Dispara hacia donde miras y salta entre enemigos.'],
  bobinas:  ['Bobinas', 'Giran a tu alrededor y golpean.'],
  campo:    ['Campo eléctrico', 'Daña todo lo que tengas cerca.'],
  chispas:  ['Chispas', 'Buscan solas a los enemigos.'],
  tormenta: ['Tormenta', 'Rayos del cielo sobre enemigos al azar.'],
  disco:    ['Disco de cobre', 'Va y vuelve atravesando a todos.'],
  torre:    ['TORRE WARDENCLYFFE', 'Fusión de Bobinas y Campo.'],
};
const OBJETOS = { // nombre, qué hace, nivel máximo
  iman:    ['Imán', '+35% de alcance para recoger gemas', 3],
  botas:   ['Botas aislantes', '+10% de velocidad', 3],
  corazon: ['Corazón de hierro', '+25 de vida máxima', 3],
  dinamo:  ['Dínamo', '+12% de cadencia de todas las armas', 3],
  lente:   ['Lente', '+10% de golpe crítico (doble daño)', 3],
  bateria: ['Batería', '+15% de tamaño de las áreas', 3],
};
const HABILIDADES = { // las 3 pasivas propias de Tesla
  alterna: ['Corriente alterna', '+12% de daño mientras te mueves', 3],
  repulsor:['Repulsor', 'Tus golpes empujan 30% más', 3],
  genio:   ['Genio', '+12% de experiencia', 3],
};

// ---------- Estado de la partida ----------
let j = null;                                    // aquí vive toda la partida actual
const teclas = new Set();                        // teclas apretadas ahora mismo
let raton = { x: 0, y: 0 }, miraRaton = false;   // dónde está el ratón y si apunta él
let palanca = null;                              // joystick táctil: dónde empezó el dedo y cuánto se movió

function nueva() {                               // crea una partida desde cero
  j = {
    t: 0, x: 0, y: 0, vida: 100, vx: 1, vy: 0,   // reloj, posición, vida y hacia dónde miras
    nivel: 1, xp: 0, bajas: 0, carga: 0, inv: 0, // progreso, barra del especial e invulnerabilidad
    armas: { rayo: { nivel: 1, espera: 0 } },    // empiezas con tu arma propia
    objetos: {}, hab: {}, extraDaño: 0,          // objetos, pasivas y mejoras de daño
    enemigos: [], balas: [], gemas: [], textos: [], fx: [], avisos: [], cajas: [],
    nacer: 0, jefes: 0, reroll: 2, quitar: 2, vetados: new Set(), modo: 'juego', moviendo: false,
  };
  panel.hidden = true;                           // esconde el menú y arranca
}
const vidaMax = () => 100 + 25 * (j.objetos.corazon || 0);                              // vida máxima actual
const metaXp = () => Math.round(5 + j.nivel * 4 + j.nivel ** 1.6);                      // xp para el próximo nivel
const area = () => 1 + 0.15 * (j.objetos.bateria || 0);                                 // multiplicador de tamaño
const daño = () => (1 + j.extraDaño) * (j.moviendo ? 1 + 0.12 * (j.hab.alterna || 0) : 1); // multiplicador de daño

// ---------- Sonido (generado por código, sin archivos) ----------
let audio = null, volumen = 0.5, mudo = false, ultimoSonido = 0;
function pitido(f, dur = 0.06, tipo = 'square', v = 0.08) {                // suena una nota corta
  if (!audio || mudo || volumen === 0) return;                             // silencio: no hacemos nada
  const o = audio.createOscillator(), n = audio.createGain();              // generador de onda y control de volumen
  o.type = tipo; o.frequency.value = f;                                    // forma y altura del sonido
  n.gain.setValueAtTime(v * volumen, audio.currentTime);                   // volumen inicial
  n.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);    // se apaga solo
  o.connect(n).connect(audio.destination);                                 // enchufa a los parlantes
  o.start(); o.stop(audio.currentTime + dur);                              // suena y termina
}

// ---------- Enemigos ----------
// Cada tipo: fila en la hoja de dibujos, vida, velocidad, daño, tamaño, xp.
const TIPOS = [
  { fila: 17, vida: 10,  vel: 38, daño: 6,  r: 11, xp: 1 },   // fuego fatuo: débil
  { fila: 11, vida: 18,  vel: 46, daño: 8,  r: 12, xp: 1 },   // conejo: rápido
  { fila: 15, vida: 45,  vel: 30, daño: 10, r: 14, xp: 3 },   // daruma: aguanta
  { fila: 10, vida: 60,  vel: 55, daño: 12, r: 14, xp: 3 },   // zorro: corredor
  { fila: 43, vida: 160, vel: 28, daño: 16, r: 18, xp: 8 },   // león de piedra: tanque
];
function crearEnemigo(tipo, ang, dist, extra = {}) {          // pone un enemigo en un círculo a tu alrededor
  const t = TIPOS[tipo], m = 1 + j.t / 150;                   // con los minutos tienen más vida
  const e = { ...t, vida: t.vida * m, max: t.vida * m, x: j.x + Math.cos(ang) * dist,
    y: j.y + Math.sin(ang) * dist, ex: 0, ey: 0, flash: 0, golpes: {}, jefe: false, ...extra };
  j.enemigos.push(e);
  return e;
}
function aparecer(dt) {                                       // decide cuándo llegan enemigos
  j.nacer -= dt;
  if (j.nacer <= 0 && j.enemigos.length < MAX_ENEMIGOS) {
    const min = j.t / 60;                                     // minutos jugados
    const disponibles = Math.min(TIPOS.length, 1 + Math.floor(min / 1.8)); // cada 1,8 min entra un tipo nuevo
    const grupo = 2 + Math.floor(min * 1.2);                  // los grupos crecen
    const lado = Math.random() * 6.283;                       // vienen juntos desde un mismo lado
    for (let i = 0; i < grupo; i++)
      crearEnemigo(Math.floor(Math.random() * disponibles), lado + Math.random() - 0.5, 430 + Math.random() * 60);
    j.nacer = Math.max(0.45, 1.1 - min * 0.07);               // cada vez más seguido
  }
  const marcas = [150, 300, 450, DURACION - 60];              // minutos 2:30, 5:00, 7:30 y 9:00
  if (j.jefes < marcas.length && j.t >= marcas[j.jefes]) {    // ¿toca un jefe?
    const final = j.jefes === marcas.length - 1;
    const vida = [900, 2600, 5500, 12000][j.jefes];
    crearEnemigo(4, Math.random() * 6.283, 380, { jefe: true, final, fila: [4, 3, 51, 52][j.jefes],
      vida, max: vida, r: final ? 46 : 34, vel: 34, daño: 20, xp: 40, ataque: 3 });
    j.jefes++;
    pitido(90, 0.6, 'sawtooth', 0.2);
  }
}

// ---------- Daño ----------
function herir(e, base, empuje = 60) {                        // le quita vida a un enemigo
  if (e.vida <= 0) return;                                    // ya estaba muerto
  const critico = Math.random() < 0.05 + 0.1 * (j.objetos.lente || 0);
  const n = Math.round(base * daño() * (critico ? 2 : 1));
  e.vida -= n; e.flash = 0.08;                                // parpadea en blanco
  const a = Math.atan2(e.y - j.y, e.x - j.x);                 // dirección "lejos de ti"
  const f = e.jefe ? 0 : empuje * (1 + 0.3 * (j.hab.repulsor || 0)); // los jefes no retroceden
  e.ex = Math.cos(a) * f; e.ey = Math.sin(a) * f;             // empujón
  if (j.textos.length < 40) j.textos.push({ x: e.x, y: e.y - e.r, txt: n, t: 0.5, critico });
  if (e.vida <= 0) morir(e);
}
function morir(e) {                                           // premio por matar
  j.bajas++;
  for (let i = 0; i < 6 && j.fx.length < 300; i++)            // chispitas de explosión
    j.fx.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220, t: 0.3 });
  // Con 60 gemas en el suelo, la nueva experiencia se suma a una cercana: menos basura en pantalla.
  const junta = j.gemas.find((q) => (q.x - e.x) ** 2 + (q.y - e.y) ** 2 < (j.gemas.length > 60 ? 140 ** 2 : 18 ** 2));
  if (junta) junta.xp += e.xp; else j.gemas.push({ x: e.x, y: e.y, xp: e.xp, atraida: false });
  if (e.jefe) j.cajas.push({ x: e.x, y: e.y });               // los jefes sueltan un cofre
  if (e.final) terminar(true);                                // matar al último = ganar
  const ahora = performance.now();
  if (ahora - ultimoSonido > 45) { pitido(180 + Math.random() * 120, 0.05, 'triangle'); ultimoSonido = ahora; }
}
const cercanos = (x, y, r) => j.enemigos.filter((e) => e.vida > 0 && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2);
const masCercano = (x, y, salvo) => {                         // el enemigo vivo más próximo
  let mejor = null, d = Infinity;
  for (const e of j.enemigos) {
    if (e.vida <= 0 || salvo?.has(e)) continue;
    const q = (e.x - x) ** 2 + (e.y - y) ** 2;
    if (q < d) { d = q; mejor = e; }
  }
  return mejor;
};

// ---------- Armas ----------
function bala(x, y, ang, vel, extra) {                        // crea un proyectil propio
  j.balas.push({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, t: 1.2, dado: new Set(), ...extra });
}
function disparar(dt) {                                       // cada arma revisa si ya le toca
  const rapidez = 1 + 0.12 * (j.objetos.dinamo || 0);
  for (const [id, a] of Object.entries(j.armas)) {
    const n = a.nivel;
    a.espera -= dt * rapidez;                                 // cuenta regresiva del arma
    a.giro = (a.giro || 0) + dt;                              // ángulo para las que giran
    if (id === 'bobinas' || id === 'torre') {                 // cuchillas en órbita (siempre activas)
      const cuantas = id === 'torre' ? 8 : 1 + Math.ceil(n / 2);
      const radio = (id === 'torre' ? 95 : 58) * area();
      a.puntos = [];
      for (let i = 0; i < cuantas; i++) {
        const an = a.giro * 3 + (i * 6.283) / cuantas;
        const p = { x: j.x + Math.cos(an) * radio, y: j.y + Math.sin(an) * radio };
        a.puntos.push(p);
        for (const e of cercanos(p.x, p.y, 10))
          if (!(e.golpes[id] > j.t)) { e.golpes[id] = j.t + 0.4; herir(e, id === 'torre' ? 45 : 7 + 3 * n, 90); }
      }
    }
    if (a.espera > 0) continue;                               // todavía no le toca
    if (id === 'rayo') {
      const base = Math.atan2(j.vy, j.vx), tiros = 1 + Math.floor((n - 1) / 3);
      for (let i = 0; i < tiros; i++)
        bala(j.x, j.y, base + (i - (tiros - 1) / 2) * 0.22, 430, { tipo: 'rayo', daño: 10 + 4 * n, saltos: 1 + Math.floor(n / 2) });
      a.espera = 0.65;
    } else if (id === 'campo' || id === 'torre') {
      const r = (id === 'torre' ? 130 : 52 + 7 * n) * area();
      for (const e of cercanos(j.x, j.y, r)) herir(e, id === 'torre' ? 30 : 4 + 2 * n, 35);
      j.fx.push({ anillo: r, t: 0.25 });
      a.espera = id === 'torre' ? 0.4 : 0.6;
    } else if (id === 'chispas') {
      for (let i = 0; i < 1 + Math.floor(n / 2); i++)
        bala(j.x, j.y, Math.random() * 6.283, 240, { tipo: 'chispa', daño: 8 + 3 * n, t: 2 });
      a.espera = 1.3;
    } else if (id === 'tormenta') {
      const vivos = cercanos(j.x, j.y, 320);
      for (let i = 0; i < Math.min(vivos.length, 1 + Math.floor(n / 2)); i++) {
        const e = vivos[Math.floor(Math.random() * vivos.length)];
        j.fx.push({ caida: true, x: e.x, y: e.y, t: 0.18 });
        for (const o of cercanos(e.x, e.y, 30 * area())) herir(o, 18 + 7 * n);
      }
      a.espera = 2.2;
    } else if (id === 'disco') {
      const obj = masCercano(j.x, j.y), base = obj ? Math.atan2(obj.y - j.y, obj.x - j.x) : 0;
      for (let i = 0; i < 1 + Math.floor((n - 1) / 3); i++)
        bala(j.x, j.y, base + i * 2.094, 330, { tipo: 'disco', daño: 14 + 5 * n, t: 1.6, grande: 14 * area() });
      a.espera = 1.9;
    }
  }
}
function moverBalas(dt) {
  for (const b of j.balas) {
    b.t -= dt;
    if (b.tipo === 'chispa') {                                // la chispa gira hacia su presa
      const o = masCercano(b.x, b.y, b.dado);
      if (o) {
        const a = Math.atan2(o.y - b.y, o.x - b.x);
        b.vx += (Math.cos(a) * 320 - b.vx) * dt * 6; b.vy += (Math.sin(a) * 320 - b.vy) * dt * 6;
      }
    }
    if (b.tipo === 'disco') {                                 // el disco frena y regresa a ti
      const a = Math.atan2(j.y - b.y, j.x - b.x);
      b.vx += Math.cos(a) * 520 * dt; b.vy += Math.sin(a) * 520 * dt;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    for (const e of cercanos(b.x, b.y, b.grande || 6)) {
      if (b.dado.has(e)) continue;                            // no golpea dos veces al mismo
      b.dado.add(e); herir(e, b.daño);
      if (b.tipo === 'chispa') b.t = 0;                       // la chispa se gasta
      if (b.tipo === 'rayo') {                                // el rayo salta a otro
        const o = b.saltos-- > 0 ? masCercano(e.x, e.y, b.dado) : null;
        if (o && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < 140 ** 2) {
          const a = Math.atan2(o.y - e.y, o.x - e.x);
          b.x = e.x; b.y = e.y; b.vx = Math.cos(a) * 430; b.vy = Math.sin(a) * 430; b.t = 0.5;
        } else b.t = 0;
        break;
      }
    }
  }
  j.balas = j.balas.filter((b) => b.t > 0);                   // borra las gastadas
}

// ---------- Especial ----------
function especial() {                                         // explosión que limpia la pantalla
  if (!j || j.modo !== 'juego' || j.carga < 100) return;
  j.carga = 0; j.inv = 2;
  for (const e of cercanos(j.x, j.y, 330)) herir(e, e.jefe ? 200 : 400, 260);
  j.fx.push({ anillo: 330, t: 0.5 });
  j.avisos = [];
  pitido(60, 0.7, 'sawtooth', 0.25);
}

// ---------- Un paso de la partida (dt = segundos desde el anterior) ----------
function paso(dt) {
  j.t += dt; j.inv -= dt; j.carga = Math.min(100, j.carga + dt * 2.2);
  // 1) Moverte: teclado o joystick táctil.
  let dx = (teclas.has('d') || teclas.has('arrowright')) - (teclas.has('a') || teclas.has('arrowleft'));
  let dy = (teclas.has('s') || teclas.has('arrowdown')) - (teclas.has('w') || teclas.has('arrowup'));
  if (palanca) { dx = palanca.dx; dy = palanca.dy; }
  const largo = Math.hypot(dx, dy);
  j.moviendo = largo > 0.15;
  if (j.moviendo) {
    const vel = 105 * (1 + 0.1 * (j.objetos.botas || 0));
    j.x += (dx / largo) * vel * dt; j.y += (dy / largo) * vel * dt;
    if (!teclas.has('shift')) { j.vx = dx / largo; j.vy = dy / largo; } // Shift fija la mira
  }
  if (miraRaton) {                                            // mirar hacia el ratón
    const a = Math.atan2(raton.y - innerHeight / 2, raton.x - innerWidth / 2);
    j.vx = Math.cos(a); j.vy = Math.sin(a);
  } else if (palanca) {                                       // en el celular apunta solo
    const o = masCercano(j.x, j.y);
    if (o) { const a = Math.atan2(o.y - j.y, o.x - j.x); j.vx = Math.cos(a); j.vy = Math.sin(a); }
  }
  // 2) Enemigos: llegan, caminan hacia ti y dañan al tocarte.
  aparecer(dt);
  disparar(dt);
  moverBalas(dt);
  for (const e of j.enemigos) {
    e.flash -= dt;
    const a = Math.atan2(j.y - e.y, j.x - e.x);
    // Cada minuto corren un 7% más; pasado el tiempo, el jefe final te alcanza sí o sí.
    const vel = e.final && j.t > DURACION ? 140 : e.vel * (1 + (0.07 * j.t) / 60);
    e.x += (Math.cos(a) * vel + e.ex) * dt; e.y += (Math.sin(a) * vel + e.ey) * dt;
    // El que quedó muy atrás reaparece por delante: huir en línea recta no vacía el mapa.
    if (Math.hypot(e.x - j.x, e.y - j.y) > 620) { e.x = j.x + j.vx * 480 + (Math.random() - 0.5) * 300; e.y = j.y + j.vy * 480 + (Math.random() - 0.5) * 300; }
    e.ex *= 0.86; e.ey *= 0.86;                               // el empujón se va frenando
    if (j.inv <= 0 && (e.x - j.x) ** 2 + (e.y - j.y) ** 2 < (e.r + 9) ** 2) {
      j.vida -= e.daño; j.inv = 0.7; pitido(110, 0.15, 'sawtooth', 0.15);
    }
    if (e.jefe && (e.ataque -= dt) <= 0) {                    // solo el jefe avisa un golpe en el suelo
      j.avisos.push({ x: j.x, y: j.y, r: 70, t: 1.3, daño: e.daño });
      e.ataque = e.final ? 2.5 : 4;
    }
  }
  separar();
  for (const v of j.avisos) {                                 // cuando el aviso llega a cero, golpea
    v.t -= dt;
    if (v.t <= 0 && j.inv <= 0 && Math.hypot(j.x - v.x, j.y - v.y) < v.r) { j.vida -= v.daño; j.inv = 0.7; }
  }
  j.avisos = j.avisos.filter((v) => v.t > 0);
  j.enemigos = j.enemigos.filter((e) => e.vida > 0);
  // 3) Gemas: si están cerca vuelan hacia ti.
  const iman = 55 * (1 + 0.35 * (j.objetos.iman || 0));
  for (const q of j.gemas) {
    const d = Math.hypot(j.x - q.x, j.y - q.y);
    if (d < iman) q.atraida = true;
    if (q.atraida) { const p = Math.min(1, (380 * dt) / (d || 1)); q.x += (j.x - q.x) * p; q.y += (j.y - q.y) * p; }
    if (d < 14) { j.xp += q.xp * (1 + 0.12 * (j.hab.genio || 0)); q.tomada = true; pitido(700, 0.03, 'sine', 0.05); }
  }
  j.gemas = j.gemas.filter((q) => !q.tomada);
  // Efectos visuales y números que se desvanecen.
  for (const f of j.fx) { f.t -= dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; } }
  for (const f of j.textos) { f.t -= dt; f.y -= 30 * dt; }
  j.fx = j.fx.filter((f) => f.t > 0); j.textos = j.textos.filter((f) => f.t > 0);
  // 4) Cofres, niveles y derrota.
  const cofre = j.cajas.findIndex((c) => Math.hypot(c.x - j.x, c.y - j.y) < 26);
  if (j.vida <= 0) terminar(false);
  else if (j.modo !== 'juego') return;
  else if (cofre >= 0) { j.cajas.splice(cofre, 1); abrirCofre(); }
  else if (j.xp >= metaXp()) { j.xp -= metaXp(); j.nivel++; subirNivel(); }
}
function separar() {                                          // evita que los enemigos se apilen
  const celdas = new Map();                                   // los agrupa en casillas de 32 px
  for (const e of j.enemigos) {
    const cx = Math.floor(e.x / 32), cy = Math.floor(e.y / 32);
    for (let x = cx - 1; x <= cx + 1; x++)                    // mira solo las casillas vecinas
      for (let y = cy - 1; y <= cy + 1; y++)
        for (const o of celdas.get(x + ',' + y) || []) {
          const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy) || 1, min = (e.r + o.r) * 0.8;
          if (d >= min) continue;
          const k = (min - d) / d / 2;                        // cuánto hay que apartar a cada uno
          e.x += dx * k; e.y += dy * k; o.x -= dx * k; o.y -= dy * k;
        }
    const clave = cx + ',' + cy;
    if (!celdas.has(clave)) celdas.set(clave, []);
    celdas.get(clave).push(e);
  }
}

// ---------- Cartas al subir de nivel ----------
function opciones() {                                         // todo lo que se podría ofrecer ahora
  const lista = [], nArmas = Object.keys(j.armas).length, nObj = Object.keys(j.objetos).length;
  for (const id of Object.keys(ARMAS)) {
    if (id === 'torre' || (j.armas.torre && (id === 'bobinas' || id === 'campo'))) continue;
    const a = j.armas[id];
    if (a ? a.nivel < NIVEL_ARMA : nArmas < MAX_ARMAS)
      lista.push({ id, titulo: ARMAS[id][0], nota: a ? `Arma nivel ${a.nivel} → ${a.nivel + 1}` : 'Arma nueva. ' + ARMAS[id][1],
        dar: () => (a ? a.nivel++ : (j.armas[id] = { nivel: 1, espera: 0 })) });
  }
  for (const [tabla, mias, clase] of [[OBJETOS, j.objetos, 'Objeto'], [HABILIDADES, j.hab, 'Habilidad']])
    for (const [id, [nombre, texto, max]] of Object.entries(tabla)) {
      const n = mias[id] || 0;
      if (n >= max || (clase === 'Objeto' && !n && nObj >= MAX_OBJETOS)) continue;
      lista.push({ id, titulo: nombre, nota: `${clase} ${n + 1}/${max}. ${texto}`,
        dar: () => { mias[id] = n + 1; if (id === 'corazon') j.vida += 25; } });
    }
  return lista.filter((o) => !j.vetados.has(o.id));
}
function subirNivel() {
  j.modo = 'elegir';
  const bolsa = opciones();
  while (bolsa.length < 4)                                    // si ya no queda nada, se ofrecen extras
    bolsa.push(bolsa.length % 2 ? { titulo: 'Onigiri', nota: 'Recupera 30 de vida', dar: () => (j.vida = Math.min(vidaMax(), j.vida + 30)) }
      : { titulo: 'Más voltaje', nota: '+6% de daño', dar: () => (j.extraDaño += 0.06) });
  const cartas = bolsa.sort(() => Math.random() - 0.5).slice(0, 4); // 4 al azar
  pitido(520, 0.25, 'square', 0.1);
  mostrar(`Nivel ${j.nivel}: elige una`, '', [
    ...cartas.map((c, i) => [`${i + 1}. ${c.titulo}`, c.nota, () => { c.dar(); seguir(); }]),
    ...(j.reroll ? [[`Cambiar cartas (${j.reroll})`, '', () => { j.reroll--; subirNivel(); }]] : []),
    ...(j.quitar && cartas[0].id ? [[`Quitar «${cartas[0].titulo}» para siempre (${j.quitar})`, '', () => { j.quitar--; j.vetados.add(cartas[0].id); subirNivel(); }]] : []),
  ]);
}
function abrirCofre() {                                       // cofre de jefe: fusión o regalo
  j.modo = 'elegir';
  const a = j.armas;
  if (a.bobinas?.nivel === NIVEL_ARMA && a.campo?.nivel === NIVEL_ARMA) {
    delete a.bobinas; delete a.campo; a.torre = { nivel: 1, espera: 0 };
    pitido(880, 0.8, 'square', 0.2);
    return mostrar('¡FUSIÓN!', 'Bobinas + Campo = Torre Wardenclyffe', [['Seguir', '', seguir]]);
  }
  const mejorables = Object.entries(a).filter(([id, x]) => id !== 'torre' && x.nivel < NIVEL_ARMA);
  const dados = mejorables.sort(() => Math.random() - 0.5).slice(0, 3);
  for (const [, x] of dados) x.nivel++;
  j.vida = vidaMax();
  mostrar('Cofre del jefe', 'Vida completa' + (dados.length ? ' y +1 a: ' + dados.map(([id]) => ARMAS[id][0]).join(', ') : ''),
    [['Seguir', '', seguir]]);
}

// ---------- Menús ----------
function mostrar(titulo, texto, botones) {                    // llena la ventana central
  caja.innerHTML = `<h2></h2><p></p>`;
  caja.querySelector('h2').textContent = titulo;
  caja.querySelector('p').textContent = texto;
  for (const [nombre, nota, alClic] of botones) {
    const b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('small');
    b.className = 'carta'; n.textContent = nombre; s.textContent = nota;
    b.append(n, s); b.onclick = alClic; caja.append(b);
  }
  panel.hidden = false;
}
function seguir() { j.modo = 'juego'; panel.hidden = true; teclas.clear(); palanca = null; }
function pausar() {
  if (!j || (j.modo !== 'juego' && j.modo !== 'pausa')) return;
  if (j.modo === 'pausa') return seguir();
  j.modo = 'pausa';
  const mias = Object.entries(j.armas).map(([id, a]) => `${ARMAS[id][0]} ${a.nivel}`).join(' · ');
  mostrar('Pausa', 'Tus armas: ' + mias, [['Seguir', '', seguir], ['Reiniciar', '', nueva]]);
}
function terminar(gano) {
  if (j.modo === 'fin') return;
  j.modo = 'fin';
  mostrar(gano ? '¡Victoria!' : 'Caíste', `Nivel ${j.nivel} · ${j.bajas} bajas · ${reloj()}`, [['Otra vez', '', nueva]]);
}
const reloj = () => `${Math.floor(j.t / 60)}:${String(Math.floor(j.t % 60)).padStart(2, '0')}`;

// ---------- Dibujo ----------
function dibujar() {
  const W = lienzo.width, H = lienzo.height;
  const z = Math.max(H / ALTO_VISTA, W / 1000);               // zoom: píxeles por unidad de mundo
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#1d2836'; g.fillRect(0, 0, W, H);            // suelo liso y apagado
  if (!j) return;
  g.setTransform(z, 0, 0, z, W / 2 - j.x * z, H / 2 - j.y * z); // la cámara te sigue
  g.imageSmoothingEnabled = false;
  const ancho = W / z, alto = H / z;
  g.fillStyle = '#243244';                                    // manchas suaves para notar que avanzas
  for (let x = Math.floor((j.x - ancho / 2) / 90) * 90; x < j.x + ancho / 2 + 90; x += 90)
    for (let y = Math.floor((j.y - alto / 2) / 90) * 90; y < j.y + alto / 2 + 90; y += 90)
      g.fillRect(x + (Math.abs(x * 7 + y * 3) % 60), y + (Math.abs(x * 5 + y * 11) % 60), 6, 3);
  const circulo = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.fill(); };
  for (const q of j.gemas) { g.fillStyle = q.xp > 5 ? '#c9a2ff' : '#7fe3b0'; g.fillRect(q.x - 3, q.y - 3, 6, 6); }
  for (const v of j.avisos) {                                 // lo único rojo de la pantalla
    circulo(v.x, v.y, v.r, '#ff30402e'); circulo(v.x, v.y, v.r * (1 - v.t / 1.3), '#ff304066');
  }
  for (const c of j.cajas) { g.fillStyle = '#ffcf4d'; g.fillRect(c.x - 12, c.y - 9, 24, 18); g.fillStyle = '#8a5a12'; g.fillRect(c.x - 12, c.y - 2, 24, 4); }
  const cuadro = Math.floor(j.t * 10) % 16;                   // fotograma de la animación enemiga
  for (const e of [...j.enemigos].sort((a, b) => a.y - b.y)) { // los de abajo se dibujan encima
    const lado = e.jefe ? e.r * 3 : e.r * 2.7;
    circulo(e.x, e.y + e.r * 0.8, e.r * 0.7, '#0005');        // sombra
    if (e.flash > 0) g.filter = 'brightness(3)';              // destello al recibir golpe
    g.drawImage(imgRival, cuadro * 80, e.fila * 80, 80, 80, e.x - lado / 2, e.y - lado / 2, lado, lado);
    g.filter = 'none';
    if (e.jefe) { g.fillStyle = '#000a'; g.fillRect(e.x - 30, e.y - lado / 2, 60, 5); g.fillStyle = '#ff5566'; g.fillRect(e.x - 30, e.y - lado / 2, 60 * Math.max(0, e.vida / e.max), 5); }
  }
  g.globalAlpha = 0.75;                                       // tus ataques van algo transparentes
  for (const f of j.fx) {
    if (f.anillo) { g.strokeStyle = '#6ee7ff'; g.lineWidth = 3; g.beginPath(); g.arc(j.x, j.y, f.anillo, 0, 6.284); g.stroke(); }
    else if (f.caida) { g.fillStyle = '#bff4ff'; g.fillRect(f.x - 3, f.y - 120, 6, 120); circulo(f.x, f.y, 22, '#6ee7ff66'); }
    else { g.fillStyle = '#fff2b0'; g.fillRect(f.x - 2, f.y - 2, 4, 4); }
  }
  for (const a of Object.values(j.armas)) for (const p of a.puntos || []) { circulo(p.x, p.y, 9, '#6ee7ff'); circulo(p.x, p.y, 4, '#fff'); }
  for (const b of j.balas) {
    if (b.tipo === 'disco') { circulo(b.x, b.y, b.grande, '#e0a05a'); circulo(b.x, b.y, b.grande / 2, '#7a4a20'); continue; }
    g.strokeStyle = b.tipo === 'rayo' ? '#9ff0ff' : '#ffe86b'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * 0.04, b.y - b.vy * 0.04); g.stroke();
  }
  g.globalAlpha = 1;
  circulo(j.x, j.y + 14, 14, '#6ee7ff55');                    // halo: siempre sabes dónde estás
  if (!(j.inv > 0 && Math.floor(j.inv * 12) % 2)) {           // parpadeas al ser golpeado
    g.save(); g.translate(j.x, j.y); if (j.vx < 0) g.scale(-1, 1); // mira a izquierda o derecha
    g.drawImage(imgHeroe, (Math.floor(j.t * 10) % 8) * 128, j.moviendo ? 128 : 0, 128, 128, -32, -38, 64, 64);
    g.restore();
  }
  circulo(j.x + j.vx * 30, j.y + j.vy * 30, 3, '#fff');       // puntito que muestra hacia dónde disparas
  g.fillStyle = '#000a'; g.fillRect(j.x - 18, j.y + 24, 36, 5);
  g.fillStyle = '#6dff9c'; g.fillRect(j.x - 18, j.y + 24, 36 * Math.max(0, j.vida / vidaMax()), 5);
  g.textAlign = 'center';
  for (const f of j.textos) { g.font = `bold ${f.critico ? 13 : 9}px system-ui`; g.fillStyle = f.critico ? '#ffd24d' : '#fff'; g.fillText(f.txt, f.x, f.y); }
  // Marcador fijo en pantalla.
  const u = Math.max(1, Math.min(W / 700, H / 500));
  g.setTransform(u, 0, 0, u, 0, 0);
  g.fillStyle = '#000a'; g.fillRect(0, 0, W / u, 8);
  g.fillStyle = '#6ee7ff'; g.fillRect(0, 0, (W / u) * Math.min(1, j.xp / metaXp()), 8);
  g.fillStyle = '#000a'; g.fillRect(4, 12, 230, 24);          // fondo para que el marcador siempre se lea
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = 'bold 15px system-ui';
  g.fillText(`${reloj()}  ·  Nv ${j.nivel}  ·  ${j.bajas} bajas`, 10, 28);
  $('#especial').textContent = j.carga >= 100 ? '¡Tríada!' : Math.floor(j.carga) + '%';
  $('#especial').style.background = j.carga >= 100 ? '#1a7f99' : '#26324a';
}

// ---------- Controles ----------
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); teclas.add(k);
  if (k === ' ') { e.preventDefault(); especial(); }
  if (k === 'escape' || k === 'p') pausar();
  if (j?.modo === 'elegir' && '1234'.includes(k)) caja.querySelectorAll('.carta')[k - 1]?.click();
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => { teclas.clear(); if (j?.modo === 'juego') pausar(); }); // cambiar de pestaña pausa
addEventListener('pointermove', (e) => {
  raton = { x: e.clientX, y: e.clientY };
  if (palanca && e.pointerId === palanca.id) {                // joystick: distancia desde donde tocaste
    palanca.dx = Math.max(-1, Math.min(1, (e.clientX - palanca.x) / 40));
    palanca.dy = Math.max(-1, Math.min(1, (e.clientY - palanca.y) / 40));
  }
});
lienzo.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') palanca = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
});
for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, (e) => { if (palanca?.id === e.pointerId) palanca = null; });
addEventListener('pointerdown', () => { audio ||= new AudioContext(); audio.resume(); }); // el navegador exige un clic para sonar
$('#volumen').oninput = (e) => { volumen = e.target.value / 100; };
$('#mudo').onclick = (e) => { mudo = !mudo; e.target.textContent = mudo ? '🔇' : '🔊'; };
$('#mira').onclick = (e) => { miraRaton = !miraRaton; e.target.textContent = miraRaton ? 'Mira: ratón' : 'Mira: pasos'; e.target.blur(); };
$('#pausa').onclick = (e) => { pausar(); e.target.blur(); };
$('#especial').onclick = (e) => { especial(); e.target.blur(); };

// ---------- Bucle principal ----------
const ajustar = () => { const d = Math.min(2, devicePixelRatio || 1); lienzo.width = innerWidth * d; lienzo.height = innerHeight * d; };
addEventListener('resize', ajustar); ajustar();
let antes = performance.now();
function cuadro(ahora) {                                      // se llama unas 60 veces por segundo
  const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; // tope para evitar saltos
  if (j?.modo === 'juego') paso(dt);
  dibujar();
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
mostrar('PRO HordaBonk · prototipo', 'Muévete con WASD, flechas o el dedo. Las armas disparan solas. Espacio: especial. Shift: fija la mira. Aguanta 10 minutos y derrota al jefe final.',
  [['Jugar con Tesla', '', () => { nueva(); }]]);
