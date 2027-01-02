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
let fuente = 'rayo';                             // qué arma está haciendo daño ahora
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
    enemigos: [], balas: [], gemas: [], textos: [], fx: [], avisos: [], cajas: [], premios: [],
    sacude: 0, herida: 0, cartel: null, evento: 0, elite: 40, daños: {}, despierta: false, subida: 0,
    nacer: 0, jefes: 0, reroll: 2, quitar: 2, vetados: new Set(), modo: 'juego', moviendo: false,
  };
  panel.hidden = true; panel.style.backgroundImage = ''; // esconde el menú y arranca
  ponerMusica();
  anunciar(MUNDOS[mundo].n, 'Sobrevive 10 minutos');
}
function anunciar(titulo, sub = '', t = 2.6) { j.cartel = { titulo, sub, t, total: t }; } // letrero grande en pantalla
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

// ---------- Sonido ----------
let volumen = 0.7, mudo = false;                                           // volumen general y silencio
const suena = (nombre, h = j?.h ?? 0, pan = 0) => window.SON?.sonido(nombre, h, pan); // un efecto
const mezcla = () => { window.SON?.mezclar(0, mudo ? 0 : volumen * 0.75); window.SON?.mezclar(1, mudo ? 0 : volumen); }; // música y efectos
const ponerMusica = () => { window.SON?.iniciar(j.mundo); mezcla(); };     // música del mundo elegido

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
    anunciar(final ? '¡EL TITÁN!' : '¡Jefe!', final ? 'Derrótalo para ganar' : 'Suelta un cofre');
    j.sacude = 0.5;
    suena(final ? 'guardian' : 'mini');
  }
  if (j.t >= j.elite) {                                       // cada 45 s llega un enemigo dorado
    j.elite += 45;
    const tipo = Math.min(4, Math.floor(j.t / 110)), t = TIPOS[tipo], v = t.vida * (1 + j.t / 150) * 7;
    crearEnemigo(tipo, Math.random() * 6.283, 420, { elite: true, vida: v, max: v, r: t.r * 1.5, xp: t.xp * 10 });
  }
  const ev = EVENTOS[j.evento];
  if (ev && j.t >= ev[0]) {                                   // oleadas especiales anunciadas
    j.evento++;
    anunciar(ev[1] === 'cerco' ? '¡Te rodean!' : '¡Estampida!', ev[1] === 'cerco' ? 'Abre un hueco' : 'Hazte a un lado', 2);
    suena('alarma');
    const lado = Math.random() * 6.283;
    for (let i = 0; i < ev[2]; i++) {
      if (ev[1] === 'cerco') crearEnemigo(0, (i / ev[2]) * 6.283, 300, { vel: 26 });
      else {                                                   // estampida: cruzan en línea recta y se van
        const e = crearEnemigo(1, lado + (Math.random() - 0.5) * 0.5, 450 + Math.random() * 160, { vida: 12, max: 12, recto: 7 });
        const a = Math.atan2(j.y - e.y, j.x - e.x);
        e.rx = Math.cos(a) * 150; e.ry = Math.sin(a) * 150;
      }
    }
  }
}

// ---------- Daño ----------
function herir(e, base, empuje = 60, origen = fuente) {       // le quita vida a un enemigo
  if (e.vida <= 0) return;                                    // ya estaba muerto
  const critico = Math.random() < 0.05 + suma('critico');
  const n = Math.round(base * daño() * (critico ? 2 : 1) * (j.despierta && origen === HEROES[j.h].arma ? 1.7 : 1));
  j.daños[origen] = (j.daños[origen] || 0) + Math.min(n, e.vida); // para el resumen final
  e.vida -= n; e.flash = 0.08;                                // parpadea en blanco
  const a = Math.atan2(e.y - j.y, e.x - j.x);                 // dirección "lejos de ti"
  const f = e.jefe ? 0 : empuje * (1 + suma('empuje')); // los jefes no retroceden
  e.ex = Math.cos(a) * f; e.ey = Math.sin(a) * f;             // empujón
  if (n > 0 && j.textos.length < 30) j.textos.push({ x: e.x, y: e.y - e.r, txt: n, t: 0.5, critico });
  if (e.vida <= 0) morir(e);
}
function morir(e) {                                           // premio por matar
  j.bajas++;
  if (j.fx.length < 220) j.fx.push({ muerte: e.fila, titan: e.titan, x: e.x, y: e.y, lado: e.r * 2.7, t: 0.22 }); // "pop"
  for (let i = 0; i < (e.jefe || e.elite ? 26 : 3) && j.fx.length < 300; i++)   // chispitas de explosión
    j.fx.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, t: 0.35 });
  // Si dos gemas caen juntas se vuelven una sola (y con muchas en el suelo, desde más lejos).
  const junta = j.gemas.find((q) => (q.x - e.x) ** 2 + (q.y - e.y) ** 2 < (j.gemas.length > 150 ? 45 ** 2 : 14 ** 2));
  if (junta) junta.xp += e.xp; else j.gemas.push({ x: e.x, y: e.y, xp: e.xp, atraida: false });
  const azar = Math.random();                                 // premios sueltos en el suelo
  if (e.elite || azar < 0.0025)
    j.premios.push({ x: e.x, y: e.y, clase: e.elite ? (azar < 0.5 ? 'onigiri' : azar < 0.8 ? 'iman' : 'bomba') : azar < 0.0012 ? 'onigiri' : azar < 0.0019 ? 'iman' : 'bomba' });
  if (e.jefe) { j.cajas.push({ x: e.x, y: e.y }); j.sacude = 0.6; suena('legendaria'); } // los jefes sueltan cofre
  if (e.final) terminar(true);                                // matar al último = ganar
  suena('baja', j.h, (e.x - j.x) / 260);
}
function tomarPremio(p) {                                     // qué hace cada premio del suelo
  if (p.clase === 'onigiri') { j.vida = Math.min(vidaMax(), j.vida + vidaMax() * 0.3); anunciar('Onigiri', '+30% de vida', 1.2); }
  if (p.clase === 'iman') { for (const q of j.gemas) q.atraida = true; anunciar('¡Imán!', 'Todas las gemas vienen', 1.2); }
  if (p.clase === 'bomba') { for (const e of cercanos(j.x, j.y, 420)) herir(e, e.jefe ? 250 : 500, 200, 'bomba'); j.fx.push({ destello: true, t: 0.35 }); j.sacude = 0.4; }
  suena('listo');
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
  j.balas.push({ fuente, x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, t: 1.2, dado: new Set(), ...extra });
}
function disparar(dt) {                                       // cada arma revisa si ya le toca
  const rapidez = 1 + suma('cadencia');
  for (const [id, a] of Object.entries(j.armas)) {
    const n = a.nivel;
    a.espera -= dt * rapidez;                                 // cuenta regresiva del arma
    a.giro = (a.giro || 0) + dt;                              // ángulo para las que giran
    fuente = id;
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
    fuente = id;                                              // para saber quién hizo el daño
    if (a.espera > 0) continue;                               // todavía no le toca
    if (id === HEROES[j.h].arma) suena('ataque');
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
      herir(e, b.daño * (b.lejos ? 1 + Math.min(1, Math.hypot(e.x - j.x, e.y - j.y) / 250) : 1), 60, b.fuente);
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
  fuente = 'especial';
  ESPECIAL[j.h]();
  j.sacude = 0.45; j.fx.push({ destello: true, t: 0.25 });
  anunciar(HEROES[j.h].especial, '', 1);
  suena('poder');
}

// ---------- Un paso de la partida (dt = segundos desde el anterior) ----------
function paso(dt) {
  j.sacude = Math.max(0, j.sacude - dt); j.herida -= dt; j.subida -= dt;
  if (j.cartel && (j.cartel.t -= dt) <= 0) j.cartel = null;
  const lleno = j.carga >= 100;
  j.t += dt; j.inv -= dt; j.carga = Math.min(100, j.carga + dt * 2.2);
  if (!lleno && j.carga >= 100) suena('listo');
  window.SON?.musica({ t: Math.round(j.t * 30), monolito: 0, racha: j.enemigos.length > 130 ? 99 : 0 }, j.enemigos.some((e) => e.jefe), false);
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
    if (e.recto > 0) {                                        // los de la estampida no te persiguen
      e.recto -= dt; e.x += (e.rx + e.ex) * dt; e.y += (e.ry + e.ey) * dt;
      if (e.recto <= 0) e.vida = 0;                           // se van sin dar premio
    } else { e.x += (Math.cos(a) * vel + e.ex) * dt; e.y += (Math.sin(a) * vel + e.ey) * dt; }
    // El que quedó muy atrás reaparece por delante: huir en línea recta no vacía el mapa.
    if (!e.recto && Math.hypot(e.x - j.x, e.y - j.y) > 620) { e.x = j.x + j.vx * 480 + (Math.random() - 0.5) * 300; e.y = j.y + j.vy * 480 + (Math.random() - 0.5) * 300; }
    e.ex *= 0.86; e.ey *= 0.86;                               // el empujón se va frenando
    if (j.inv <= 0 && (e.x - j.x) ** 2 + (e.y - j.y) ** 2 < (e.r + 9) ** 2) {
      dañar(e.daño);
    }
    if (e.jefe && (e.ataque -= dt) <= 0) {                    // solo el jefe avisa un golpe en el suelo
      j.avisos.push({ x: j.x, y: j.y, r: 70, t: 1.3, daño: e.daño });
      suena('alarma');
      e.ataque = e.final ? 2.5 : 4;
    }
  }
  separar();
  for (const v of j.avisos) {                                 // cuando el aviso llega a cero, golpea
    v.t -= dt;
    if (v.t <= 0) { j.sacude = Math.max(j.sacude, 0.2); if (j.inv <= 0 && Math.hypot(j.x - v.x, j.y - v.y) < v.r) dañar(v.daño); }
  }
  j.avisos = j.avisos.filter((v) => v.t > 0);
  j.enemigos = j.enemigos.filter((e) => e.vida > 0);
  // 3) Gemas: si están cerca vuelan hacia ti.
  const iman = 55 * (1 + suma('iman'));
  for (const q of j.gemas) {
    const d = Math.hypot(j.x - q.x, j.y - q.y);
    if (d < iman) q.atraida = true;
    if (q.atraida) { const p = Math.min(1, (380 * dt) / (d || 1)); q.x += (j.x - q.x) * p; q.y += (j.y - q.y) * p; }
    if (d < 14) { j.xp += q.xp * (1 + suma('xp')); q.tomada = true; suena('cristal'); }
  }
  j.gemas = j.gemas.filter((q) => !q.tomada);
  for (const p of j.premios) if (Math.hypot(p.x - j.x, p.y - j.y) < 22) { p.tomado = true; tomarPremio(p); }
  j.premios = j.premios.filter((p) => !p.tomado);
  // Efectos visuales y números que se desvanecen.
  for (const f of j.fx) { f.t -= dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; } }
  for (const f of j.textos) { f.t -= dt; f.y -= 30 * dt; }
  j.fx = j.fx.filter((f) => f.t > 0); j.textos = j.textos.filter((f) => f.t > 0);
  // 4) Cofres, niveles y derrota.
  const cofre = j.cajas.findIndex((c) => Math.hypot(c.x - j.x, c.y - j.y) < 26);
  if (j.vida <= 0) terminar(false);
  else if (j.modo !== 'juego') return;
  else if (cofre >= 0) { j.cajas.splice(cofre, 1); abrirCofre(); }
  else if (j.xp >= metaXp()) {                                // subir de nivel: primero el fogonazo, luego las cartas
    j.xp -= metaXp(); j.nivel++; j.subida = 0.6;
    subirNivel();
  }
}
function dañar(n) {                                           // te pegan
  j.vida -= n; j.inv = 0.7; j.herida = 0.35; j.sacude = Math.max(j.sacude, 0.25);
  suena('herida');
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
  suena('evolucion');
  mostrar(`Nivel ${j.nivel}: elige una`, '', [
    ...cartas.map((c, i) => [`${i + 1}. ${c.titulo}`, c.nota, () => { c.dar(); seguir(); }, c.icono]),
    ...(j.reroll ? [[`Cambiar cartas (${j.reroll})`, '', () => { j.reroll--; subirNivel(); }]] : []),
    ...(j.quitar && cartas[0].id ? [[`Quitar «${cartas[0].titulo}» para siempre (${j.quitar})`, '', () => { j.quitar--; j.vetados.add(cartas[0].id); subirNivel(); }]] : []),
  ]);
}
function abrirCofre() {                                       // cofre de jefe: fusión, despertar o mejoras
  j.modo = 'elegir';
  window.SON?.partituraEscena('cofre', j.mundo, 2); mezcla();
  const a = j.armas, propia = HEROES[j.h].arma;
  const continuar = () => { seguir(); ponerMusica(); };
  for (const [id, info] of Object.entries(ARMAS)) {           // 1) ¿se puede fusionar algo?
    if (!info.fusion || !info.fusion.every((x) => a[x]?.nivel === NIVEL_ARMA)) continue;
    for (const x of info.fusion) delete a[x];
    a[id] = { nivel: 1, espera: 0 };
    return mostrar('¡FUSIÓN!', info.t, [[info.n, 'Arma nueva y mucho más fuerte', continuar, id]]);
  }
  if (!j.despierta && a[propia]?.nivel === NIVEL_ARMA) {      // 2) ¿tu arma propia puede despertar?
    j.despierta = true;
    return mostrar('¡DESPERTAR!', 'Tu arma propia llega a su forma final.', [[ARMAS[propia].n + ' despertada', '+70% de daño', continuar, propia]]);
  }
  const mejorables = Object.entries(a).filter(([id, x]) => !ARMAS[id].fusion && x.nivel < NIVEL_ARMA);
  const dados = mejorables.sort(() => Math.random() - 0.5).slice(0, 3); // 3) sube hasta 3 armas
  for (const [, x] of dados) x.nivel++;
  j.vida = vidaMax();
  mostrar('Cofre del jefe', 'Vida completa.', [
    ...dados.map(([id, x]) => [ARMAS[id].n, `Sube a nivel ${x.nivel}`, continuar, id]),
    ...(dados.length ? [] : [['Seguir', '', continuar]]),
  ]);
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
function seguir() { j.modo = 'juego'; panel.hidden = true; teclas.clear(); palanca = null; window.SON?.reactivar(); }
function pausar() {
  if (!j || (j.modo !== 'juego' && j.modo !== 'pausa')) return;
  if (j.modo === 'pausa') return seguir();
  j.modo = 'pausa';
  window.SON?.detener();
  const armas = Object.entries(j.armas).map(([id, a]) => [ARMAS[id].n, `Nivel ${a.nivel}${j.despierta && id === HEROES[j.h].arma ? ' · despertada' : ''}. ${ARMAS[id].t}`, () => {}, id]);
  const objetos = Object.entries(j.objetos).map(([id, n]) => [OBJETOS[id][0], `${n}/${OBJETOS[id][2]}. ${OBJETOS[id][1]}`, () => {}, id]);
  mostrar('Pausa', 'Sube dos armas al 7 y abre un cofre para fusionarlas: Bobinas+Campo, Chispas+Tormenta, Disco+Minas.',
    [['Seguir', '', seguir], ...armas, ...objetos, ['Reiniciar', '', () => nueva(j.h)], ['Cambiar de héroe', '', () => elegirHeroe()]]);
}
function terminar(gano) {
  if (j.modo === 'fin') return;
  j.modo = 'fin';
  window.SON?.partituraEscena(gano ? 'hallazgo' : 'fin', j.mundo, 4, j.h); mezcla();
  let record = 0;                                              // mejor tiempo guardado en este navegador
  try {
    record = +localStorage.getItem('hordabonk-proto-' + j.h) || 0;
    localStorage.setItem('hordabonk-proto-' + j.h, Math.max(record, Math.floor(j.t)));
  } catch { /* sin almacenamiento: no pasa nada */ }
  const total = Object.values(j.daños).reduce((a, b) => a + b, 0) || 1;
  const filas = Object.entries(j.daños).sort((a, b) => b[1] - a[1]).map(([id, n]) =>
    [ARMAS[id]?.n || (id === 'bomba' ? 'Bombas' : 'Especial'), `${Math.round(n).toLocaleString('es-CL')} de daño · ${Math.round((100 * n) / total)}%`, () => {}, ARMAS[id] ? id : 'heroe' + j.h]);
  mostrar(gano ? '¡Victoria!' : 'Caíste', `${HEROES[j.h].nombre} · ${reloj()} · Nivel ${j.nivel} · ${j.bajas} bajas` + (j.t > record ? ' · ¡Récord!' : ''),
    [['Otra vez', '', () => nueva(j.h)], ['Cambiar de héroe', '', () => elegirHeroe()], ...filas]);
}
const reloj = () => `${Math.floor(j.t / 60)}:${String(Math.floor(j.t % 60)).padStart(2, '0')}`;
