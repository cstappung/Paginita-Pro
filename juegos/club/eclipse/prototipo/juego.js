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
// De dónde salen los dibujos. En la versión de un solo archivo, ARTE ya viene lleno.
const RUTAS = globalThis.ARTE || {
  heroe: '../heroes.webp', rivales0: '../rivales0.webp', rivales1: '../rivales1.webp', rivales2: '../rivales2.webp',
  iconos: 'arte/iconos.webp', suelos: 'arte/suelos.webp', adornos: 'arte/adornos.webp', titanes: 'arte/titanes.webp',
  retratos: 'arte/retratos.webp', cofre: 'arte/cofre.webp', fondo0: 'arte/fondo0.webp', fondo1: 'arte/fondo1.webp', fondo2: 'arte/fondo2.webp',
};
const IMG = {};                                                    // todas las imágenes ya creadas
for (const [nombre, ruta] of Object.entries(RUTAS)) { IMG[nombre] = new Image(); IMG[nombre].src = ruta; }
let mundo = 0;                                                     // mapa elegido (0, 1 o 2)

const DURACION = 600;          // la partida dura 10 minutos (en segundos)
const MAX_ENEMIGOS = 250;      // tope para que la pantalla no se sature
const MAX_ARMAS = 5;           // cuántas armas puedes llevar a la vez
const MAX_OBJETOS = 6;         // cuántos objetos puedes llevar a la vez
const NIVEL_ARMA = 7;          // nivel máximo de cada arma
const ALTO_VISTA = 460;        // cuántas unidades de mundo se ven de alto

// ---------- Estado de la partida ----------
let j = null;                                    // aquí vive toda la partida actual
const teclas = new Set();                        // teclas apretadas ahora mismo
let raton = { x: 0, y: 0 }, miraRaton = false;   // dónde está el ratón y si apunta él
let palanca = null;                              // joystick táctil: dónde empezó el dedo y cuánto se movió

function nueva(h = 0) {                          // crea una partida con el héroe número h
  const heroe = HEROES[h];
  j = {
    h, mundo, zonas: [], luego: [], clones: 0, t: 0, x: 0, y: 0, vida: heroe.vida, vx: 1, vy: 0,   // reloj, posición, vida y hacia dónde miras
    nivel: 1, xp: 0, bajas: 0, carga: 0, inv: 0, // progreso, barra del especial e invulnerabilidad
    armas: { [heroe.arma]: { nivel: 1, espera: 0 } },    // empiezas con tu arma propia
    objetos: {}, hab: {}, extraDaño: 0,          // objetos, pasivas y mejoras de daño
    enemigos: [], balas: [], gemas: [], textos: [], fx: [], avisos: [], cajas: [],
    nacer: 0, jefes: 0, reroll: 2, quitar: 2, vetados: new Set(), modo: 'juego', moviendo: false,
  };
  panel.hidden = true;                           // esconde el menú y arranca
}
// Suma lo que dan objetos y habilidades para una estadística (daño, vel, área...).
function suma(que) {
  let total = 0;
  for (const [id, n] of Object.entries(j.objetos)) if (OBJETOS[id][3] === que) total += OBJETOS[id][4] * n;
  HEROES[j.h].hab.forEach((h, i) => { if (h[2] === que) total += h[3] * (j.hab[i] || 0); });
  return total;
}
const vidaMax = () => HEROES[j.h].vida + suma('vida');                                   // vida máxima actual
const metaXp = () => Math.round(5 + j.nivel * 4 + j.nivel ** 1.6);                      // xp para el próximo nivel
const area = () => 1 + suma('area');                                                     // multiplicador de tamaño
const daño = () => 1 + j.extraDaño + suma('daño');                                       // multiplicador de daño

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
  const t = { ...TIPOS[tipo], fila: MUNDOS[j.mundo].filas[tipo] }, m = 1 + j.t / 150;                   // con los minutos tienen más vida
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
    crearEnemigo(4, Math.random() * 6.283, 380, { jefe: true, final, fila: [...MUNDOS[j.mundo].jefes, 0][j.jefes], titan: final,
      vida, max: vida, r: final ? 46 : 34, vel: 34, daño: 20, xp: 40, ataque: 3 });
    j.jefes++;
    pitido(90, 0.6, 'sawtooth', 0.2);
  }
}

// ---------- Daño ----------
function herir(e, base, empuje = 60) {                        // le quita vida a un enemigo
  if (e.vida <= 0) return;                                    // ya estaba muerto
  const critico = Math.random() < 0.05 + suma('critico');
  const n = Math.round(base * daño() * (critico ? 2 : 1));
  e.vida -= n; e.flash = 0.08;                                // parpadea en blanco
  const a = Math.atan2(e.y - j.y, e.x - j.x);                 // dirección "lejos de ti"
  const f = e.jefe ? 0 : empuje * (1 + suma('empuje')); // los jefes no retroceden
  e.ex = Math.cos(a) * f; e.ey = Math.sin(a) * f;             // empujón
  if (j.textos.length < 40) j.textos.push({ x: e.x, y: e.y - e.r, txt: n, t: 0.5, critico });
  if (e.vida <= 0) morir(e);
}
function morir(e) {                                           // premio por matar
  j.bajas++;
  for (let i = 0; i < 6 && j.fx.length < 300; i++)            // chispitas de explosión
    j.fx.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220, t: 0.3 });
  // Si dos gemas caen juntas se vuelven una sola (y con muchas en el suelo, desde más lejos).
  const junta = j.gemas.find((q) => (q.x - e.x) ** 2 + (q.y - e.y) ** 2 < (j.gemas.length > 150 ? 45 ** 2 : 14 ** 2));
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
  const rapidez = 1 + suma('cadencia');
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
    if (DISPARO[id]) a.espera = DISPARO[id](n, a);            // armas de poderes.js
    else if (id === 'campo' || id === 'torre') {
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
    if (b.tipo === 'chispa' || b.tipo === 'aspid') {          // chispas y serpientes persiguen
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
      b.dado.add(e);
      if (b.veneno) { e.veneno = 3; e.dosis = b.veneno; }     // deja envenenado
      herir(e, b.daño * (b.lejos ? 1 + Math.min(1, Math.hypot(e.x - j.x, e.y - j.y) / 250) : 1));
      if (b.tipo === 'chispa' || b.tipo === 'aspid') b.t = 0; // se gastan al morder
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
function especial() {                                         // el poder propio de cada héroe
  if (!j || j.modo !== 'juego' || j.carga < 100) return;
  j.carga = 0; j.inv = Math.max(j.inv, 1.5);
  ESPECIAL[j.h]();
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
    const vel = HEROES[j.h].vel * (1 + suma('vel'));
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
  moverZonas(dt);
  j.vida = Math.min(vidaMax(), j.vida + suma('regen') * dt);  // regeneración
  for (const l of j.luego) { l.t -= dt; if (l.t <= 0) l.f(); } // efectos programados para después
  j.luego = j.luego.filter((l) => l.t > 0);
  if (j.clones > 0) {                                          // clones de Wukong girando
    j.clones -= dt;
    for (let i = 0; i < 3; i++) {
      const a = j.t * 3 + i * 2.094;
      for (const e of cercanos(j.x + Math.cos(a) * 80, j.y + Math.sin(a) * 80, 24))
        if (!(e.golpes.clon > j.t)) { e.golpes.clon = j.t + 0.3; herir(e, 45, 120); }
    }
  }
  for (const e of j.enemigos) {
    e.flash -= dt;
    if (e.veneno > 0) {                                        // el veneno quita vida dos veces por segundo
      e.veneno -= dt;
      if ((e.pulso = (e.pulso || 0) - dt) <= 0) { e.pulso = 0.5; herir(e, e.dosis, 0); }
    }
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
  const iman = 55 * (1 + suma('iman'));
  for (const q of j.gemas) {
    const d = Math.hypot(j.x - q.x, j.y - q.y);
    if (d < iman) q.atraida = true;
    if (q.atraida) { const p = Math.min(1, (380 * dt) / (d || 1)); q.x += (j.x - q.x) * p; q.y += (j.y - q.y) * p; }
    if (d < 14) { j.xp += q.xp * (1 + suma('xp')); q.tomada = true; pitido(700, 0.03, 'sine', 0.05); }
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
  for (const [id, info] of Object.entries(ARMAS)) {
    const a = j.armas[id];
    if (info.fusion || (info.propia && !a)) continue;          // fusiones y armas ajenas no salen
    if (!a && Object.keys(j.armas).some((f) => ARMAS[f].fusion?.includes(id))) continue; // ya fusionada
    if (a ? a.nivel < NIVEL_ARMA : nArmas < MAX_ARMAS)
      lista.push({ id, icono: id, titulo: info.n, nota: a ? `Arma nivel ${a.nivel} → ${a.nivel + 1}` : 'Arma nueva. ' + info.t,
        dar: () => (a ? a.nivel++ : (j.armas[id] = { nivel: 1, espera: 0 })) });
  }
  for (const [id, [nombre, texto, max]] of Object.entries(OBJETOS)) {
    const n = j.objetos[id] || 0;
    if (n < max && (n || nObj < MAX_OBJETOS))
      lista.push({ id, icono: id, titulo: nombre, nota: `Objeto ${n + 1}/${max}. ${texto}`,
        dar: () => { j.objetos[id] = n + 1; if (id === 'corazon') j.vida += 25; } });
  }
  HEROES[j.h].hab.forEach(([nombre, texto], i) => {
    const n = j.hab[i] || 0;
    if (n < 3) lista.push({ id: 'hab' + i, icono: 'heroe' + j.h, titulo: nombre, nota: `Habilidad ${n + 1}/3. ${texto}`, dar: () => (j.hab[i] = n + 1) });
  });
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
    ...cartas.map((c, i) => [`${i + 1}. ${c.titulo}`, c.nota, () => { c.dar(); seguir(); }, c.icono]),
    ...(j.reroll ? [[`Cambiar cartas (${j.reroll})`, '', () => { j.reroll--; subirNivel(); }]] : []),
    ...(j.quitar && cartas[0].id ? [[`Quitar «${cartas[0].titulo}» para siempre (${j.quitar})`, '', () => { j.quitar--; j.vetados.add(cartas[0].id); subirNivel(); }]] : []),
  ]);
}
function abrirCofre() {                                       // cofre de jefe: fusión o regalo
  j.modo = 'elegir';
  const a = j.armas;
  for (const [id, info] of Object.entries(ARMAS)) {           // ¿se puede fusionar algo?
    if (!info.fusion || !info.fusion.every((x) => a[x]?.nivel === NIVEL_ARMA)) continue;
    for (const x of info.fusion) delete a[x];
    a[id] = { nivel: 1, espera: 0 };
    pitido(880, 0.8, 'square', 0.2);
    return mostrar('¡FUSIÓN!', info.t + ' Nace: ' + info.n, [['Seguir', '', seguir, id]]);
  }
  const mejorables = Object.entries(a).filter(([id, x]) => !ARMAS[id].fusion && x.nivel < NIVEL_ARMA);
  const dados = mejorables.sort(() => Math.random() - 0.5).slice(0, 3);
  for (const [, x] of dados) x.nivel++;
  j.vida = vidaMax();
  mostrar('Cofre del jefe', 'Vida completa' + (dados.length ? ' y +1 a: ' + dados.map(([id]) => ARMAS[id].n).join(', ') : ''),
    [['Seguir', '', seguir]]);
}

// ---------- Menús ----------
function mostrar(titulo, texto, botones) {                    // llena la ventana central
  caja.innerHTML = `<h2></h2><p></p>`;
  caja.querySelector('h2').textContent = titulo;
  caja.querySelector('p').textContent = texto;
  for (const [nombre, nota, alClic, icono] of botones) {
    const b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('small');
    b.className = 'carta'; n.textContent = nombre; s.textContent = nota;
    if (icono) b.append(dibujoIcono(icono));                 // dibujito a la izquierda
    b.append(n, s); b.onclick = alClic; caja.append(b);
  }
  panel.hidden = false;
}
function seguir() { j.modo = 'juego'; panel.hidden = true; teclas.clear(); palanca = null; }
function pausar() {
  if (!j || (j.modo !== 'juego' && j.modo !== 'pausa')) return;
  if (j.modo === 'pausa') return seguir();
  j.modo = 'pausa';
  const mias = Object.entries(j.armas).map(([id, a]) => `${ARMAS[id].n} ${a.nivel}`).join(' · ');
  mostrar('Pausa', 'Tus armas: ' + mias, [['Seguir', '', seguir], ['Reiniciar', '', () => nueva(j.h)], ['Cambiar de héroe', '', elegirHeroe]]);
}
function terminar(gano) {
  if (j.modo === 'fin') return;
  j.modo = 'fin';
  mostrar(gano ? '¡Victoria!' : 'Caíste', `Nivel ${j.nivel} · ${j.bajas} bajas · ${reloj()}`, [['Otra vez', '', () => nueva(j.h)], ['Cambiar de héroe', '', elegirHeroe]]);
}
const reloj = () => `${Math.floor(j.t / 60)}:${String(Math.floor(j.t % 60)).padStart(2, '0')}`;

// ---------- Dibujo ----------
// Dibuja el héroe actual centrado en (0,0). Cada héroe ocupa 6 filas de 128 px.
function dibujarHeroe() {
  g.drawImage(IMG.heroe, (Math.floor(j.t * 10) % 8) * 128, j.h * 768 + (j.moviendo ? 128 : 0), 128, 128, -32, -38, 64, 64);
}
// Un canvas chiquito con el icono de un arma/objeto, o la cara de un héroe.
function dibujoIcono(id) {
  const c = document.createElement('canvas');
  c.width = c.height = 96; c.className = 'icono';
  const cara = id.startsWith('heroe');
  const img = cara ? IMG.retratos : IMG.iconos, lado = cara ? 128 : 96;
  const n = cara ? +id.slice(5) : Math.max(0, ICONOS.indexOf(id));
  const pintar = () => c.getContext('2d').drawImage(img, n * lado, 0, lado, lado, 0, 0, 96, 96);
  if (img.complete && img.width) pintar(); else img.addEventListener('load', pintar, { once: true });
  return c;
}
// "Azar" que depende solo de la casilla: cada lugar se ve siempre igual sin guardar nada.
const azarFijo = (x, y, k) => { const s = Math.sin(x * 12.9898 + y * 78.233 + k) * 43758.5453; return s - Math.floor(s); };
let patron = null, patronDe = -1;                              // el piso repetido, y de qué mundo es
function suelo(ancho, alto) {
  const x0 = j.x - ancho / 2, y0 = j.y - alto / 2;
  if (patronDe !== j.mundo && IMG.suelos.complete && IMG.suelos.width) { // preparar la baldosa una vez
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const p = c.getContext('2d');
    p.drawImage(IMG.suelos, j.mundo * 256, 0, 256, 256, 0, 0, 256, 256);
    p.fillStyle = '#0b1019a6'; p.fillRect(0, 0, 256, 256);     // oscurecida: que resalten héroe y enemigos
    patron = g.createPattern(c, 'repeat'); patronDe = j.mundo;
  }
  if (patron) { g.fillStyle = patron; g.fillRect(x0 - 2, y0 - 2, ancho + 4, alto + 4); }
  const T = 260;                                               // como mucho un adorno por casilla de 260
  g.globalAlpha = 0.7;                                         // son decorado, no deben llamar la atención
  for (let cx = Math.floor(x0 / T) - 1; cx <= (x0 + ancho) / T; cx++)
    for (let cy = Math.floor(y0 / T) - 1; cy <= (y0 + alto) / T; cy++) {
      if (azarFijo(cx, cy, 1) > 0.45) continue;
      const cual = Math.floor(azarFijo(cx, cy, 2) * 4), lado = 70 + azarFijo(cx, cy, 3) * 30;
      g.drawImage(IMG.adornos, (j.mundo * 4 + cual) * 160, 0, 160, 160,
        cx * T + azarFijo(cx, cy, 4) * 170, cy * T + azarFijo(cx, cy, 5) * 170, lado, lado);
    }
  g.globalAlpha = 1;
}
function dibujar() {
  const W = lienzo.width, H = lienzo.height;
  const z = Math.max(H / ALTO_VISTA, W / 1000);               // zoom: píxeles por unidad de mundo
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#131a24'; g.fillRect(0, 0, W, H);
  if (!j) return;
  g.setTransform(z, 0, 0, z, W / 2 - j.x * z, H / 2 - j.y * z); // la cámara te sigue
  g.imageSmoothingEnabled = false;
  const ancho = W / z, alto = H / z;
  suelo(ancho, alto);                                          // piso y adornos del mundo
  const circulo = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.fill(); };
  for (const z of j.zonas) {                                  // charcos, pozos y minas (transparentes)
    if (z.mina) { circulo(z.x, z.y, 6, z.color); circulo(z.x, z.y, 2, '#fff'); continue; }
    circulo(z.x, z.y, z.r, z.color + '2b');
    g.strokeStyle = z.color + '88'; g.lineWidth = 2; g.beginPath(); g.arc(z.x, z.y, z.r, 0, 6.284); g.stroke();
  }
  for (const q of j.gemas) { g.fillStyle = q.xp > 5 ? '#c9a2ff' : '#7fe3b0'; g.fillRect(q.x - 3, q.y - 3, 6, 6); }
  for (const v of j.avisos) {                                 // lo único rojo de la pantalla
    circulo(v.x, v.y, v.r, '#ff30402e'); circulo(v.x, v.y, v.r * (1 - v.t / 1.3), '#ff304066');
  }
  for (const c of j.cajas) g.drawImage(IMG.cofre, c.x - 18, c.y - 16, 36, 32);
  const cuadro = Math.floor(j.t * 10) % 16;                   // fotograma de la animación enemiga
  for (const e of [...j.enemigos].sort((a, b) => a.y - b.y)) { // los de abajo se dibujan encima
    const lado = e.jefe ? e.r * 3 : e.r * 2.7;
    circulo(e.x, e.y + e.r * 0.8, e.r * 0.7, '#0005');        // sombra
    if (e.flash > 0) g.filter = 'brightness(3)';              // destello al recibir golpe
    if (e.titan) {                                              // el jefe final es un titán grande
      g.save(); g.translate(e.x, e.y); if (j.x < e.x) g.scale(-1, 1); // mira hacia ti
      g.drawImage(IMG.titanes, j.mundo * 300, 0, 300, 300, -lado / 2, -lado / 2 - 10, lado, lado); g.restore();
    } else g.drawImage(IMG['rivales' + j.mundo], cuadro * 80, e.fila * 80, 80, 80, e.x - lado / 2, e.y - lado / 2, lado, lado);
    g.filter = 'none';
    if (e.jefe) { g.fillStyle = '#000a'; g.fillRect(e.x - 30, e.y - lado / 2, 60, 5); g.fillStyle = '#ff5566'; g.fillRect(e.x - 30, e.y - lado / 2, 60 * Math.max(0, e.vida / e.max), 5); }
  }
  g.globalAlpha = 0.75;                                       // tus ataques van algo transparentes
  for (const f of j.fx) {
    if (f.estallido) { g.strokeStyle = f.color; g.lineWidth = 5; g.beginPath(); g.arc(f.x, f.y, f.estallido, 0, 6.284); g.stroke(); }
    else if (f.arco) { g.strokeStyle = f.color; g.lineWidth = 12; g.beginPath(); g.arc(j.x, j.y, f.arco * 0.8, f.base - f.ang, f.base + f.ang); g.stroke(); }
    else if (f.cruz) { g.fillStyle = '#ffd9a0'; g.fillRect(j.x - 400, j.y - 20, 800, 40); g.fillRect(j.x - 20, j.y - 400, 40, 800); }
    else if (f.anillo) { g.strokeStyle = '#6ee7ff'; g.lineWidth = 3; g.beginPath(); g.arc(j.x, j.y, f.anillo, 0, 6.284); g.stroke(); }
    else if (f.caida) { g.fillStyle = '#bff4ff'; g.fillRect(f.x - 3, f.y - 120, 6, 120); circulo(f.x, f.y, 22, '#6ee7ff66'); }
    else { g.fillStyle = '#fff2b0'; g.fillRect(f.x - 2, f.y - 2, 4, 4); }
  }
  for (const a of Object.values(j.armas)) for (const p of a.puntos || []) { circulo(p.x, p.y, 9, '#6ee7ff'); circulo(p.x, p.y, 4, '#fff'); }
  for (const b of j.balas) {
    if (b.tipo === 'disco') { circulo(b.x, b.y, b.grande, '#e0a05a'); circulo(b.x, b.y, b.grande / 2, '#7a4a20'); continue; }
    g.strokeStyle = { rayo: '#9ff0ff', nota: '#ff88bf', lanza: '#fff0b0', aspid: '#4af3b2', flecha: '#b9c8ff' }[b.tipo] || '#ffe86b'; g.lineWidth = b.tipo === 'lanza' ? 9 : 4;
    g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * (b.tipo === 'lanza' ? 0.1 : 0.04), b.y - b.vy * (b.tipo === 'lanza' ? 0.1 : 0.04)); g.stroke();
  }
  g.globalAlpha = 1;
  circulo(j.x, j.y + 14, 14, '#6ee7ff55');                    // halo: siempre sabes dónde estás
  g.strokeStyle = '#ffffffdd'; g.lineWidth = 2;               // aro claro: te encuentras aun entre cientos
  g.beginPath(); g.arc(j.x, j.y, 25, 0, 6.284); g.stroke();
  if (!(j.inv > 0 && Math.floor(j.inv * 12) % 2)) {           // parpadeas al ser golpeado
    g.save(); g.translate(j.x, j.y); if (j.vx < 0) g.scale(-1, 1); // mira a izquierda o derecha
    dibujarHeroe();
    g.restore();
  }
  if (j.clones > 0) {                                          // los clones se ven semitransparentes
    g.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) { const a = j.t * 3 + i * 2.094; g.save(); g.translate(j.x + Math.cos(a) * 80, j.y + Math.sin(a) * 80); dibujarHeroe(); g.restore(); }
    g.globalAlpha = 1;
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
  $('#especial').textContent = j.carga >= 100 ? HEROES[j.h].especial : Math.floor(j.carga) + '%';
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
function elegirHeroe(h = j?.h ?? 0) {                         // pantalla para escoger mapa y héroe
  if (j) j.modo = 'menu';
  panel.style.backgroundImage = `url("${RUTAS['fondo' + mundo]}")`; // paisaje del mapa elegido
  mostrar('PRO HordaBonk · prototipo', 'WASD, flechas o dedo para moverte. Las armas disparan solas. Espacio: especial. Shift: fija la mira. Aguanta 10 minutos y derrota al titán.', []);
  const fila = (clase, botones) => {                          // crea una fila o cuadrícula de botones
    const d = document.createElement('div'); d.className = clase; d.append(...botones); caja.append(d);
  };
  const boton = (texto, elegido, alClic) => {
    const b = document.createElement('button'); b.textContent = texto; b.onclick = alClic;
    if (elegido) b.className = 'elegido';
    return b;
  };
  fila('fila', MUNDOS.map((m, i) => boton(m.n, i === mundo, () => { mundo = i; elegirHeroe(h); })));
  fila('rejilla', HEROES.map((x, i) => {
    const b = boton(x.nombre, i === h, () => elegirHeroe(i));
    b.prepend(dibujoIcono('heroe' + i));
    b.firstChild.className = '';
    return b;
  }));
  const x = HEROES[h], ficha = document.createElement('p');
  ficha.textContent = `${x.nombre}: ${ARMAS[x.arma].n}. ${ARMAS[x.arma].t} Especial: ${x.especial}. ${x.vida} de vida.`;
  const jugar = boton('Jugar', false, () => { panel.style.backgroundImage = ''; nueva(h); });
  jugar.className = 'carta';
  caja.append(ficha, jugar);
}
elegirHeroe();
