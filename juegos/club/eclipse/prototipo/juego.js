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

const CICLO = 300;             // cada 5 minutos llega un titán; la partida no termina nunca
const MAX_ENEMIGOS = 150;      // tope al empezar (sube con los minutos hasta 230)
const MAX_ARMAS = 5;           // cuántas armas puedes llevar a la vez
const MAX_OBJETOS = 6;         // cuántos objetos puedes llevar a la vez
const NIVEL_ARMA = 5;          // nivel máximo de cada arma (bajo, para que la fusión llegue a tiempo)
const ALTO_VISTA = 460;        // cuántas unidades de mundo se ven de alto

// ---------- Estado de la partida ----------
let j = null;                                    // aquí vive toda la partida actual
let fuente = 'rayo';                             // qué arma está haciendo daño ahora
const teclas = new Set();                        // teclas apretadas ahora mismo
let palanca = null;                              // joystick táctil: dónde empezó el dedo y cuánto se movió

function nueva(h = 0) {                          // crea una partida con el héroe número h
  const heroe = HEROES[h];
  j = {
    h, mundo, zonas: [], cosas: [], luego: [], clones: 0, t: 0, x: 0, y: 0, vida: heroe.vida, vx: 1, vy: 0, mx: 1, my: 0, lado: 1,   // reloj, posición, vida y hacia dónde miras
    nivel: 1, xp: 0, bajas: 0, carga: 0, inv: 0, // progreso, barra del especial e invulnerabilidad
    armas: { [heroe.arma]: { nivel: 1, espera: 0 } },    // empiezas con tu arma propia
    objetos: {}, hab: {}, extraDaño: 0,          // objetos, pasivas y mejoras de daño
    enemigos: [], balas: [], gemas: [], textos: [], fx: [], avisos: [], cajas: [], premios: [],
    ...variedadNueva(), ...mapaNuevo(), ...eventoNuevo(), brasas: [], proxJefe: 70, proxEvento: 28, meta: 500, racha: 0, rachaT: 0, sacude: 0, congela: 0, herida: 0, atacando: 0, gesto: -1, lanzando: 0, brasero: 15, quitando: false, cartel: null, evento: 0, elite: 24, daños: {}, despierta: false, subida: 0,
    nacer: 0, jefes: 0, reroll: 2, quitar: 2, vetados: new Set(), modo: 'juego', moviendo: false,
  };
  panel.hidden = true; panel.style.backgroundImage = ''; // esconde el menú y arranca
  j.record = leerRecord(j.mundo);                             // la marca a batir en este mapa
  j.curva = [];                                              // bajas cada 15 s de esta partida
  j.fantasma = leerMarca(j.mundo).curva || [];
  j.tabla = leerTabla(j.mundo);                               // rivales a pasar en este mapa
  ponerMusica();
  anunciar(MUNDOS[mundo].n, j.record ? `Récord a batir: ${j.record} bajas` : 'Mata todo lo que puedas');
}
// El récord (más bajas) de cada héroe se guarda en este navegador.
const leerMarca = (m) => { try { return JSON.parse(localStorage.getItem('hordabonk-mapa-' + m)) || { n: 0 }; } catch { return { n: 0 }; } };
const leerRecord = (m) => leerMarca(m).n;                     // más bajas en ese mapa
const guardarRecord = (m, n, h, curva) => { try { localStorage.setItem('hordabonk-mapa-' + m, JSON.stringify({ n, h, curva })); } catch { /* sin almacenamiento */ } };
// Medallas por mapa: son solo honor (no dan poder, para que el marcador sea justo).
const medalla = (n) => n >= 60000 ? '👑' : n >= 25000 ? '💎' : n >= 8000 ? '🥇' : n >= 4000 ? '🥈' : n >= 1500 ? '🥉' : '';
function anunciar(titulo, sub = '', dur = 2, urgente = false) {
  // Si hay un letrero recién puesto, el nuevo espera su turno (se descarta si no es importante).
  if (!urgente && j.cartel && j.cartel.total - j.cartel.t < 1.4) return;
  j.cartel = { titulo, sub, t: dur, total: dur };
}
// Suma lo que dan objetos y habilidades para una estadística (daño, vel, área...).
function suma(que) {
  let total = 0;
  for (const [id, n] of Object.entries(j.objetos)) if (OBJETOS[id][3] === que) total += OBJETOS[id][4] * n;
  HEROES[j.h].hab.forEach((h, i) => { if (h[2] === que) total += h[3] * (j.hab[i] || 0); });
  return total;
}
const vidaMax = () => (HEROES[j.h].vida + suma('vida')) * (j.reliquias.has('pacto') ? 0.75 : 1);                                   // vida máxima actual
const metaXp = () => Math.round(6 + j.nivel * 9.5 + j.nivel ** 1.95 + Math.max(0, j.nivel - 20) ** 2.3); // tarde se sube menos: menos interrupciones                      // xp para el próximo nivel
const area = () => 1 + suma('area');                                                     // multiplicador de tamaño
const daño = () => (1 + j.extraDaño + suma('daño')) * (j.reliquias.has('pacto') ? 1.45 : 1);                                       // multiplicador de daño

// ---------- Sonido ----------
let volumen = 0.8, musicaVol = 0.5, mudo = false;                          // efectos, música y silencio
// Los avisos del juego se traducen a una grabación.
const suena = (n) => FX.toca({ baja: 'muerte', cristal: 'gema', evolucion: 'nivel', legendaria: 'record', mini: 'jefe', guardian: 'titan' }[n] || n);
const mezcla = () => { window.SON?.mezclar(0, mudo ? 0 : musicaVol * 0.8); window.SON?.mezclar(1, mudo ? 0 : volumen); FX.volumen(mudo ? 0 : volumen); MUSICA.volumen(mudo ? 0 : musicaVol * 0.75); };
const ponerMusica = () => { window.SON?.detener(); MUSICA.pon(j.mundo); MUSICA.sigue(); mezcla(); }; // música propia del mapa

// ---------- Enemigos ----------
// Cada tipo: fila en la hoja de dibujos, vida, velocidad, daño, tamaño, xp.
const TIPOS = [
  { fila: 17, vida: 10,  vel: 38, daño: 6,  r: 11, xp: 1 },   // fuego fatuo: débil
  { fila: 11, vida: 18,  vel: 46, daño: 8,  r: 12, xp: 1 },   // conejo: rápido
  { fila: 15, vida: 45,  vel: 30, daño: 10, r: 14, xp: 3 },   // daruma: aguanta
  { fila: 10, vida: 60,  vel: 55, daño: 12, r: 14, xp: 3 },   // zorro: corredor
  { fila: 43, vida: 160, vel: 28, daño: 16, r: 18, xp: 8 },   // león de piedra: tanque
];
// Cuánta vida extra tienen los enemigos. Crece cada vez más rápido y no tiene tope:
// por eso ninguna partida es eterna y el marcador (bajas) siempre se puede superar.
// Desde el minuto 6,5 se multiplica además un 30% por minuto: ninguna combinación de poderes lo aguanta siempre.
const frenesiFinal = (ritmo) => ritmo ** Math.max(0, j.t / 60 - 6.5);
const aguante = () => (1 + j.t / 75 + (j.t / 210) ** 2.4) * frenesiFinal(1.22);
// Ningún golpe quita más de un tercio de la vida: siempre hay tiempo de reaccionar.
const golpeEnemigo = (d) => Math.round(Math.min(vidaMax() * 0.34, d * (0.82 + j.t / 260) * frenesiFinal(1.08)));  // y pegan cada vez más fuerte
function crearEnemigo(tipo, ang, dist, extra = {}) {          // pone un enemigo en un círculo a tu alrededor
  const t = { ...TIPOS[tipo], fila: MUNDOS[j.mundo].filas[tipo] }, m = aguante();                   // con los minutos tienen más vida
  const e = { ...t, vel: t.vel * [1, 1.16, 0.85][j.mundo], vida: t.vida * m * j.dureza, max: t.vida * m * j.dureza, x: j.x + Math.cos(ang) * dist,
    y: j.y + Math.sin(ang) * dist, ex: 0, ey: 0, flash: 0, golpes: {}, jefe: false, nacido: j.t, ...extra };
  if (!e.jefe && !e.farol) especializar(e, extra.especie || porTipo(tipo)); // criatura propia de este mapa
  j.enemigos.push(e);
  return e;
}
function aparecer(dt) {                                       // decide cuándo llegan enemigos
  j.nacer -= dt;
  if (j.nacer <= 0 && j.enemigos.length < Math.min(230, MAX_ENEMIGOS + j.t / 5)) {
    const min = j.t / 60;                                     // minutos jugados
    const grupo = Math.round((5 + Math.floor(min * 2)) * (1 + j.codicia));                     // los grupos crecen sin parar
    const lado = Math.random() * 6.283;                       // vienen juntos desde un mismo lado
    const especie = deRelleno();                                // el grupo es casi todo de la misma criatura
    for (let i = 0; i < grupo; i++)
      unoDe(i % 4 === 3 ? deRelleno() : especie, lado + Math.random() - 0.5, (j.t < 20 ? 330 : 430) + Math.random() * 60);
    j.nacer = Math.max(0.35, 0.9 - min * 0.09);               // cada vez más seguido
  }
  if (j.jefes % 3 === 2 && j.avisado !== j.jefes && j.t >= j.proxJefe - 6) { // aviso previo del titán
    j.avisado = j.jefes; anunciar('Se acerca el titán…', 'Prepárate y guarda tu especial', 2.6, true); suena('titan');
  }
  if (j.t >= j.proxJefe) {                                    // un jefe cada 100 s; cada tercero es el titán
    const numero = ++j.jefes, titan = numero % 3 === 0;
    const vida = (titan ? (numero === 3 ? 1500 : 4200) : numero === 1 ? 500 : 900) * aguante() ** 0.85; // el primero, más blando: enseña
    const filas = MUNDOS[j.mundo].jefes;
    crearEnemigo(4, Math.random() * 6.283, 380, { jefe: true, titan, fila: filas[(numero - 1) % 3],
      vida, max: vida, r: titan ? 46 : 34, vel: numero === 3 ? 26 : 30 + numero * 2, daño: numero === 1 ? 14 : numero === 3 ? 12 : 20, xp: 40 + numero * 5, ataque: 3 });
    j.proxJefe += numero === 2 ? 130 : CICLO / 3;               // 70 s, 170 s y el titán justo al minuto 5
    if (titan) {                                              // su entrada empuja y limpia lo que tenías encima
      for (const o of j.enemigos) if (!o.jefe && Math.hypot(o.x - j.x, o.y - j.y) < 240) o.vida = 0;
      j.fx.push({ destello: true, t: 0.3 });
    }
    anunciar(titan ? '¡EL TITÁN!' : '¡Jefe!', titan ? 'Vuelve cada 5 minutos, más fuerte' : 'Suelta un cofre');
    j.sacude = 0.5;
    suena(titan ? 'guardian' : 'mini');
  }
  if (j.t >= j.brasero) {                                     // cada 25 s aparece un farol rompible
    j.brasero += 25;
    const a = Math.random() * 6.283;
    crearEnemigo(0, a, 250, { farol: true, vida: 30, max: 30, vel: 0, daño: 0, xp: 2, r: 15, recto: 40, rx: 0, ry: 0 });
  }
  if (j.t >= j.elite) {                                       // cada 45 s llega un enemigo dorado
    j.elite += j.codicia ? 22 : 45;
    FX.toca('aviso');
    const tipo = Math.min(4, Math.floor(j.t / 90)), t = TIPOS[tipo], v = t.vida * aguante() * 7;
    crearEnemigo(tipo, Math.random() * 6.283, 420, { elite: true, vida: v, max: v, r: t.r * 1.5, xp: t.xp * 10 });
  }
  if (j.t >= j.proxEvento) {                                  // oleadas especiales, cada vez más grandes y seguidas
    const n = j.evento++, cerco = n % 2 === 0, cuantos = 16 + n * 6;
    j.proxEvento += Math.max(22, 48 - n * 3);
    anunciar(cerco ? '¡Te rodean!' : '¡Estampida!', cerco ? 'Abre un hueco' : 'Hazte a un lado', 2);
    suena('alarma');
    const lado = Math.random() * 6.283;
    for (let i = 0; i < Math.min(cuantos, 80); i++) {
      if (cerco) crearEnemigo(n > 4 ? 1 : 0, (i / Math.min(cuantos, 80)) * 6.283, 290, { vel: 30 + n * 2 });
      else {                                                   // estampida: cruzan en línea recta y se van
        const e = crearEnemigo(1, lado + (Math.random() - 0.5) * 0.5, 450 + Math.random() * 160, { vida: 12 * aguante(), max: 12 * aguante(), recto: 7 });
        const a = Math.atan2(j.y - e.y, j.x - e.x);
        e.rx = Math.cos(a) * 165; e.ry = Math.sin(a) * 165;
      }
    }
  }
}

// ---------- Daño ----------
function herir(e, base, empuje = 60, origen = fuente) {       // le quita vida a un enemigo
  if (e.vida <= 0 || e.humo) return;                          // muerto, o un espectro hecho humo
  if (e.clase === 'tortuga') base *= 0.6;
  const critico = Math.random() < 0.05 + suma('critico');
  const n = Math.round(base * poderMapa() * daño() * (1 + 0.25 * (j.armas[origen]?.roto || 0)) * (critico ? 2 : 1) * (j.despierta && origen === HEROES[j.h].arma ? 1.7 : 1) * pasivaDaño(e));
  if (critico && (e.jefe || e.elite)) FX.toca('critico');      // solo suenan los críticos a los grandes
  if (critico && (e.elite || e.jefe)) j.congela = Math.max(j.congela, 0.04); // golpe seco
  j.daños[origen] = (j.daños[origen] || 0) + Math.min(n, e.vida); // para el resumen final
  if (tiene('hielo')) e.lento = 1.2;
  e.vida -= n; e.flash = 0.09;                                // parpadea en blanco
  const a = Math.atan2(e.y - j.y, e.x - j.x);                 // dirección "lejos de ti"
  const f = e.jefe ? 0 : empuje * (1 + suma('empuje')); // los jefes no retroceden
  e.ex = Math.cos(a) * f; e.ey = Math.sin(a) * f;             // empujón
  if (j.fx.length < 240 && (critico || Math.random() < 0.5)) j.fx.push({ golpe: true, critico, x: e.x + (Math.random() - 0.5) * e.r, y: e.y - Math.random() * e.r, t: 0.14, giro: Math.random() * 6 });
  // Los números cercanos se suman en uno solo: menos ruido.
  const junto = j.textos.find((t) => t.t > 0.25 && Math.abs(t.x - e.x) < 34 && Math.abs(t.y - (e.y - e.r)) < 30);
  if (junto) { junto.txt += n; junto.critico ||= critico; }
  else if (n > 0 && j.textos.length < (critico ? 12 : 8)) j.textos.push({ x: e.x, y: e.y - e.r, txt: n, t: 0.5, critico });
  pasivaGolpe(e, critico);
  if (e.vida <= 0 && !e.muerto) { e.muerto = true; morir(e); }
}
function morir(e) {                                           // premio por matar
  j.bajas++;
  j.racha++; j.rachaT = 1.4;                                  // racha: matar seguido sin pausas
  if ([100, 300, 600].includes(j.racha) || (j.racha >= 1000 && j.racha % 1000 === 0)) { j.carga = Math.min(100, j.carga + 35); suena('racha'); j.fx.push({ estallido: 60, x: j.x, y: j.y, t: 0.3, color: '#ffb347' }); } // avisos de racha cada vez más espaciados
  if (j.bajas >= j.meta) {                                    // cada cierta cantidad de bajas, un regalo
    anunciar(`¡${j.meta} bajas!`, 'Regalo: recógelo', 1.8); FX.toca('cofre');
    j.premios.push({ x: j.x + 60, y: j.y, clase: j.meta % 1000 === 0 ? 'bomba' : 'iman' });
    j.meta += 500;
  }
  if (j.record && j.bajas === j.record + 1) { anunciar('¡NUEVO RÉCORD!', 'Cada baja cuenta', 2.4); suena('legendaria'); }
  j.carga = Math.min(100, j.carga + (e.elite || e.jefe ? 20 : 0.12));
  if (j.fx.length < 220) j.fx.push({ muerte: e.fila, titan: e.titan, x: e.x, y: e.y, lado: e.r * 2.7, anim: e.clase && CLASES[e.clase].anim, color: e.color, t: 0.16 }); // "pop"
  if (j.fx.length < 260) j.fx.push({ alma: true, x: e.x, y: e.y, t: 0.5, color: e.color || '#8fd8ff' });
  for (let i = 0; i < (e.jefe || e.elite ? 26 : 3) && j.fx.length < 300; i++)   // chispitas de explosión
    j.fx.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, t: 0.35 });
  // Si dos gemas caen juntas se vuelven una sola (y con muchas en el suelo, desde más lejos).
  const junta = j.gemas.find((q) => (q.x - e.x) ** 2 + (q.y - e.y) ** 2 < (j.gemas.length > 150 ? 45 ** 2 : 14 ** 2));
  if (junta) junta.xp += e.xp; else j.gemas.push({ x: e.x, y: e.y, xp: e.xp, atraida: false });
  if (e.farol) j.premios.push({ x: e.x, y: e.y, clase: ['onigiri', 'iman', 'bomba'][Math.floor(Math.random() * 3)] });
  const azar = Math.random();                                 // premios sueltos en el suelo
  if (e.elite || azar < 0.0025)
    j.premios.push({ x: e.x, y: e.y, clase: e.elite ? (azar < 0.5 ? 'onigiri' : azar < 0.8 ? 'iman' : 'bomba') : azar < 0.0012 ? 'onigiri' : azar < 0.0019 ? 'iman' : 'bomba' });
  if (e.jefe) { j.cajas.push({ x: e.x, y: e.y }); j.sacude = 0.6; } // los jefes sueltan cofre
  FX.toca(e.jefe ? 'jefeMuerto' : e.elite ? 'muerteG' : 'muerte');
  reliquiasAlMatar(e);
  alMorirClase(e);
  
  pasivaMorir(e);
  if (e.titan) j.luego.push({ t: 1.2, f: titanCaido });          // cae el titán: mapa nuevo
  if (e.jefe) { j.congela = 0.14; j.fx.push({ destello: true, t: 0.2 }); }
}
function tomarPremio(p) {                                     // qué hace cada premio del suelo
  if (p.clase === 'onigiri') { j.vida = Math.min(vidaMax(), j.vida + vidaMax() * 0.25); anunciar('Onigiri', '+25% de vida', 1.2); FX.toca('comer'); }
  if (p.clase === 'iman') { for (const q of j.gemas) q.atraida = true; anunciar('¡Imán!', 'Todas las gemas vienen', 1.2); FX.toca('iman'); }
  if (p.clase === 'bomba') { for (const e of cercanos(j.x, j.y, 420)) herir(e, e.jefe ? 250 : 500, 200, 'bomba'); j.fx.push({ destello: true, t: 0.35 }); j.sacude = 0.4; FX.toca('bomba'); }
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
    a.espera -= dt * rapidez * (1 + 0.15 * Math.floor((a.roto || 0) / 3));                                 // cuenta regresiva del arma
    a.giro = (a.giro || 0) + dt;                              // ángulo para las que giran
    fuente = id;
    fuente = id;                                              // para saber quién hizo el daño
    if (a.espera > 0) continue;                               // todavía no le toca
    if (id === HEROES[j.h].arma) { j.atacando = 0.26; if (!(j.gesto > -0.3)) j.gesto = DURA_GESTO; } // anima al héroe, con una pausa entre gestos
    if (id === HEROES[j.h].arma || ARMAS[id].fusion) FX.toca(id); // suenan tu arma y las fusiones
    a.espera = DISPARO[id](n, a);                             // cada arma sabe disparar (poderes.js y arsenal.js)
    if (tiene('eco') && a.espera > 0.3 && !a.eco && Math.random() < 0.18 + 0.1 * nivelR('eco')) { a.espera = 0.14; a.eco = true; } else a.eco = false;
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
    if (b.tipo === 'disco' || b.vuelve) {                     // el disco frena y regresa a ti
      const a = Math.atan2(j.y - b.y, j.x - b.x);
      b.vx += Math.cos(a) * 520 * dt; b.vy += Math.sin(a) * 520 * dt;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    for (const e of cercanos(b.x, b.y, b.grande || 6)) {
      if (b.dado.has(e)) continue;                            // no golpea dos veces al mismo
      b.dado.add(e);
      if (b.veneno) { e.veneno = 3; e.dosis = b.veneno; e.venenoDe = b.fuente; }     // deja envenenado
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
  j.lanzando = 0.7;                                           // pose de invocación
  ESPECIAL[j.h]();
  j.sacude = 0.45; j.fx.push({ destello: true, t: 0.25 });
  anunciar(HEROES[j.h].especial, '', 1);
  suena('poder');
}

// ---------- Un paso de la partida (dt = segundos desde el anterior) ----------
function paso(dt) {
  if ((j.rachaT -= dt) <= 0) j.racha = 0;
  j.sacude = Math.max(0, j.sacude - dt); j.herida -= dt; j.atacando -= dt; j.gesto -= dt; j.lanzando -= dt; j.subida -= dt;
  if (j.cartel && (j.cartel.t -= dt) <= 0) j.cartel = null;
  if (j.vida < vidaMax() * 0.3) FX.toca('latido');           // aviso de vida baja
  const lleno = j.carga >= 100;
  j.t += dt; j.inv -= dt;
  if (j.t >= (j.curva.length + 1) * 15) j.curva.push(j.bajas);   // anota la marca para la próxima vez
  j.carga = Math.min(100, j.carga + dt * 1.6 * (1 + (j.nivelReliquia.reloj || 0)));
  if (!lleno && j.carga >= 100) suena('listo');
  MUSICA.intensa(j.enemigos.length > 130 || j.enemigos.some((e) => e.jefe) || !!j.evento_); // tambores si hay peligro
  // 1) Moverte: teclado o joystick táctil.
  let dx = (teclas.has('d') || teclas.has('arrowright')) - (teclas.has('a') || teclas.has('arrowleft'));
  let dy = (teclas.has('s') || teclas.has('arrowdown')) - (teclas.has('w') || teclas.has('arrowup'));
  if (palanca) { dx = palanca.dx; dy = palanca.dy; }
  const largo = Math.hypot(dx, dy);
  j.moviendo = largo > 0.15;
  if (j.moviendo) {
    const vel = HEROES[j.h].vel * (1 + suma('vel') + (j.t - (j.tocado || 0) > 4 ? 0.12 * pas('paso') : 0)) * velTerreno(j.x, j.y);
    j.x += (dx / largo) * vel * dt; j.y += (dy / largo) * vel * dt;
    chocar(j, 9);                                             // las rocas no se atraviesan
    j.mx = dx / largo; j.my = dy / largo;                   // hacia dónde caminas
  }
  const blanco = masCercano(j.x, j.y);                        // las armas apuntan solas al más cercano
  if (blanco) { const a = Math.atan2(blanco.y - j.y, blanco.x - j.x); j.vx = Math.cos(a); j.vy = Math.sin(a); }
  const haciaX = blanco ? j.vx : j.mx;                       // el cuerpo mira a su blanco…
  if (Math.abs(haciaX) > 0.25) j.lado = Math.sign(haciaX);    // …y solo cambia de lado si es claro
  // 2) Enemigos: llegan, caminan hacia ti y dañan al tocarte.
  aparecer(dt);
  variedad(dt);                                               // clases, encargos, proyectiles y reliquias
  mapaPaso(dt);                                               // la regla propia del mapa
  eventoPaso(dt);                                             // el evento de este mapa
  brasasPaso(dt);
  disparar(dt);
  moverBalas(dt);
  moverCosas(dt);
  pasivasPaso(dt);
  moverZonas(dt);
  j.vida = Math.min(vidaMax(), j.vida + suma('regen') * dt);  // regeneración
  for (const l of j.luego) { l.t -= dt; if (l.t <= 0) l.f(); } // efectos programados para después
  j.luego = j.luego.filter((l) => l.t > 0);
  if (j.clones > 0) {                                          // clones de Wukong girando
    j.clones -= dt;
    for (let i = 0; i < 3; i++) {
      const a = j.t * 3 + i * 2.094;
      for (const e of cercanos(j.x + Math.cos(a) * 80, j.y + Math.sin(a) * 80, 24))
        if (!(e.golpes.clon > j.t)) { e.golpes.clon = j.t + 0.3; herir(e, 45, 120, 'especial'); }
    }
  }
  for (const e of j.enemigos) {
    e.flash -= dt;
    if (e.veneno > 0) {                                        // el veneno quita vida dos veces por segundo
      e.veneno -= dt;
      if ((e.pulso = (e.pulso || 0) - dt) <= 0) { e.pulso = 0.5; herir(e, e.dosis * (1 + 0.4 * pas('veneno')), 0, e.venenoDe); }
    }
    const a = Math.atan2(j.y - e.y, j.x - e.x);
    // Cada minuto corren un 11% más, sin tope: tarde o temprano te alcanzan.
    e.lento -= dt;
    e.quieto -= dt;
    let vel = e.farol ? 0 : e.vel * (1.08 + (0.11 * j.t) / 60);
    if (e.clase) vel *= conducta(e, dt);                       // cada clase decide cómo moverse
    if (e.dorado) vel = Math.hypot(j.x - e.x, j.y - e.y) < 260 ? -e.vel * 1.45 : 0; // el ladrón huye
    if (e.lento > 0) vel *= 0.72 - 0.12 * nivelR('hielo');
    if (e.frenado) { vel *= 1 - e.frenado; e.frenado = 0; }
    if (e.quieto > 0) vel = 0;
    vel *= (1 + j.prisa) * (e.jefe ? 1 : velTerreno(e.x, e.y));
    if (e.recto > 0) {                                        // los de la estampida no te persiguen
      e.recto -= dt; e.x += (e.rx + e.ex) * dt; e.y += (e.ry + e.ey) * dt;
      if (e.recto <= 0) e.vida = 0;                           // se van sin dar premio
    } else { e.x += (Math.cos(a) * vel + e.ex) * dt; e.y += (Math.sin(a) * vel + e.ey) * dt; }
    // El que quedó muy atrás reaparece por delante: huir en línea recta no vacía el mapa.
    if (!e.recto && !e.dorado && Math.hypot(e.x - j.x, e.y - j.y) > 620) { e.x = j.x + j.mx * 480 + (Math.random() - 0.5) * 300; e.y = j.y + j.my * 480 + (Math.random() - 0.5) * 300; }
    if (!e.jefe && !e.recto) chocar(e, e.r * 0.7);
    e.ex *= 0.86; e.ey *= 0.86;                               // el empujón se va frenando
    if (e.daño && j.inv <= 0 && (e.x - j.x) ** 2 + (e.y - j.y) ** 2 < (e.r + 9) ** 2) {
      j.asesino = e.jefe ? (e.titan ? 'el titán' : 'un jefe') : e.clase ? CLASES[e.clase].n : e.elite ? 'un dorado' : 'la horda';
      dañar(golpeEnemigo(e.daño) * (e.jefe ? 0.8 : 1));
      if (e.jefe) {                                           // el jefe te lanza lejos y tienes un respiro
        const u = Math.hypot(j.x - e.x, j.y - e.y) || 1;
        j.x += ((j.x - e.x) / u) * 70; j.y += ((j.y - e.y) / u) * 70; j.inv = 1.2;
      }
    }
    if (e.jefe && (e.ataque -= dt) <= 0) atacarJefe(e);
    if (e.carga > 0) {                                        // embestida: avisa y sale disparado
      e.carga -= dt;
      if (e.carga < 0.6) { e.x += e.cx * 330 * dt; e.y += e.cy * 330 * dt; }
    }
  }
  separar();
  for (const v of j.avisos) {                                 // cuando el aviso llega a cero, golpea
    v.t -= dt;
    if (v.t <= 0) { FX.toca('estallido'); j.sacude = Math.max(j.sacude, 0.2); if (v.daño && j.inv <= 0 && Math.hypot(j.x - v.x, j.y - v.y) < v.r) { j.asesino = 'un golpe avisado en el suelo'; dañar(golpeEnemigo(v.daño * 0.75)); } }
  }
  j.avisos = j.avisos.filter((v) => v.t > 0);
  j.enemigos = j.enemigos.filter((e) => e.vida > 0);
  // 3) Gemas: si están cerca vuelan hacia ti.
  const iman = (HEROES[j.h].arma === 'aspides' ? 120 : 60) * (1 + suma('iman') + 0.3 * pas('tributo')); // Cleopatra mata lejos: atrae más
  for (const q of j.gemas) {
    const d = Math.hypot(j.x - q.x, j.y - q.y);
    if (d < iman) q.atraida = true;
    if (q.atraida) { const p = Math.min(1, (380 * dt) / (d || 1)); q.x += (j.x - q.x) * p; q.y += (j.y - q.y) * p; }
    if (d < 14) { j.xp += q.xp * (1 + suma('xp')); q.tomada = true; FX.toca('gema'); }
  }
  j.gemas = j.gemas.filter((q) => !q.tomada);
  if (j.premios.length > 6) j.premios.splice(0, j.premios.length - 6); // máximo 6 premios a la vez
  if (j.gemas.length > 70) for (let i = 0; i < j.gemas.length - 70; i++) j.gemas[i].atraida = true; // las más viejas vuelan a ti
  for (const p of j.premios) if (Math.hypot(p.x - j.x, p.y - j.y) < 22) { p.tomado = true; tomarPremio(p); }
  j.premios = j.premios.filter((p) => !p.tomado);
  // Efectos visuales y números que se desvanecen.
  for (const f of j.fx) { f.t -= dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; } }
  for (const f of j.textos) { f.t -= dt; f.y -= 30 * dt; }
  j.fx = j.fx.filter((f) => f.t > 0); j.textos = j.textos.filter((f) => f.t > 0);
  // 4) Cofres, niveles y derrota.
  const cofre = j.cajas.findIndex((c) => Math.hypot(c.x - j.x, c.y - j.y) < 26);
  if (j.vida <= 0) {                                           // cae antes de mostrar el resumen
    j.modo = 'cayendo'; j.caida = 0; j.herida = 0.35; j.sacude = 0.6; FX.toca('derrota');
    for (let i = 0; i < 40; i++) j.fx.push({ x: j.x, y: j.y, vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.7) * 300, t: 0.9, color: HEROES[j.h].color });
  }
  else if (j.modo !== 'juego') return;
  else if (cofre >= 0) { j.cajas.splice(cofre, 1); abrirCofre(); }
  else if (j.premioPendiente) { j.premioPendiente--; elegirReliquia(); }
  else if (j.xp >= metaXp()) {                                // subir de nivel: primero el fogonazo, luego las cartas
    j.xp -= metaXp(); j.nivel++; j.subida = 0.6;
    subirNivel();
  }
}
// Cada jefe alterna ataques, y todos se anuncian en rojo antes de pegar.
function atacarJefe(e) {
  const clase = MAPAS[j.mundo].jefe[(e.turno = (e.turno || 0) + 1) % 4], aviso = (x, y, r, t) => j.avisos.push({ x, y, r, t, total: t, daño: e.daño });
  if (clase === 0) {                                          // 1) golpe donde estás y dos a los lados
    aviso(j.x, j.y, 60, 1.2); aviso(j.x + 110, j.y, 45, 1.5); aviso(j.x - 110, j.y, 45, 1.5);
  } else if (clase === 1) {                                   // 2) embestida en línea
    const a = Math.atan2(j.y - e.y, j.x - e.x);
    e.cx = Math.cos(a); e.cy = Math.sin(a); e.carga = 1.3;
    for (let i = 1; i <= 5; i++) aviso(e.x + e.cx * i * 45, e.y + e.cy * i * 45, 28, 0.6 + i * 0.09);
  } else if (clase === 3) {                                   // 4) anillo de proyectiles con un hueco
    const hueco = Math.floor(Math.random() * 16);
    for (let i = 0; i < 18; i++) if ((i - hueco + 18) % 18 > 2) disparoEnemigo(e.x, e.y, (i / 18) * 6.283, 105);
  } else {                                                    // 3) invoca ayudantes
    for (let i = 0; i < 8; i++) crearEnemigo(1, i * 0.785, 260);
    aviso(j.x, j.y, 60, 1.4);
  }
  e.ataque = e.final ? 2.6 : 3.8;
  suena('alarma');
}
function dañar(n) {                                           // te pegan
  if (tiene('escudo') && j.escudo <= 0) {                    // el espejo se come el golpe
    j.escudo = 15 - 3 * nivelR('escudo'); j.inv = 0.8; j.fx.push({ estallido: 40, x: j.x, y: j.y, t: 0.3, color: '#9fe8ff' }); FX.toca('iman'); return;
  }
  n = pasivaGolpeado(n);                                      // habilidades defensivas del héroe
  if (n <= 0) { j.inv = 0.8; return; }
  j.golpeFinal = [Math.round(n), Math.max(1, Math.round(j.vida))];
  j.vida -= n; j.inv = 0.55; j.herida = 0.35; j.congela = Math.max(j.congela, 0.07); j.sacude = Math.max(j.sacude, 0.25);
  if (j.vida <= 0 && revivir()) return;
  suena('herida');
  if (!mudo) navigator.vibrate?.(40);                        // el celular tiembla un poco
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
// ¿Qué fusión o despertar está listo ahora mismo? Devuelve cartas especiales.
function evoluciones() {
  const a = j.armas, propia = HEROES[j.h].arma, lista = [];
  for (const [id, info] of Object.entries(ARMAS))
    if (info.fusion && info.de === j.h && info.fusion.every((x) => a[x]?.nivel === NIVEL_ARMA))
      lista.push({ id, icono: id, titulo: '★ FUSIÓN: ' + info.n, nota: info.t + ' Mucho más fuerte y libera un espacio.',
        dar: () => { for (const x of info.fusion) delete a[x]; a[id] = { nivel: 1, espera: 0 }; anunciar('¡FUSIÓN!', info.n); suena('legendaria'); } });
  if (!j.despierta && a[propia]?.nivel === NIVEL_ARMA)
    lista.push({ id: 'despertar', icono: propia, titulo: '★ DESPERTAR: ' + ARMAS[propia].n, nota: 'Tu arma propia llega a su forma final: +70% de daño.',
      dar: () => { j.despierta = true; anunciar('¡DESPERTAR!', ARMAS[propia].n); suena('legendaria'); } });
  return lista;
}
// Dice con qué se fusiona un arma, para planear.
function pareja(id) {
  for (const info of Object.values(ARMAS)) if (info.fusion?.includes(id)) return ` Fusiona con ${ARMAS[info.fusion.find((x) => x !== id)].n}.`;
  return ARMAS[id].propia ? ` Al nivel ${NIVEL_ARMA} puede despertar.` : '';
}
function opciones() {                                         // todo lo que se podría ofrecer ahora
  const lista = [], nArmas = Object.keys(j.armas).length, nObj = Object.keys(j.objetos).length;
  for (const [id, info] of Object.entries(ARMAS)) {
    const a = j.armas[id];
    if (info.fusion || info.de !== j.h) continue;                       // fusiones y armas ajenas no salen
    if (!a && Object.keys(j.armas).some((f) => ARMAS[f].fusion?.includes(id))) continue; // ya fusionada
    if (a ? a.nivel < NIVEL_ARMA : nArmas < MAX_ARMAS)
      lista.push({ id, icono: id, titulo: info.n, nota: (a ? `Arma nivel ${a.nivel} → ${a.nivel + 1}.` : 'Arma nueva. ' + info.t) + pareja(id),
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
// De qué clase es una carta (para pintarla de su color).
const tipoCarta = (c) => c.titulo.startsWith('★') ? 'evolucion' : ARMAS[c.id] ? 'arma' : OBJETOS[c.id] ? 'objeto' : 'habilidad';
function subirNivel(repetir) {
  j.modo = 'elegir';
  const bolsa = opciones();
  while (bolsa.length < 4)                                    // si ya no queda nada, se ofrecen extras
    bolsa.push(bolsa.length % 2 ? { titulo: 'Onigiri', nota: 'Recupera 30 de vida', dar: () => (j.vida = Math.min(vidaMax(), j.vida + 30)) }
      : { titulo: 'Más voltaje', nota: '+6% de daño', dar: () => (j.extraDaño += 0.06) });
  // Arma al tope = "límite roto": sin fin, y cada tercera vez dispara más seguido.
  for (const [id, a] of Object.entries(j.armas))
    if (a.nivel >= NIVEL_ARMA || ARMAS[id].fusion) {
      const v = (a.roto || 0) + 1;
      bolsa.push({ id, icono: id, titulo: `✸ ${ARMAS[id].n} +${v}`, nota: v % 3 === 0 ? 'Límite roto: +25% daño y dispara 15% más seguido.' : 'Límite roto: +25% de daño.', dar: () => { a.roto = v; } });
    }
  bolsa.sort(() => Math.random() - 0.5);
  const especiales = evoluciones();                           // primero fusiones/despertar
  const arma = bolsa.find((o) => ARMAS[o.id]);                // siempre al menos un arma
  const cartas = [...especiales, ...(arma ? [arma] : []), ...bolsa.filter((o) => o !== arma)].slice(0, 4);
  if (!repetir) suena('evolucion');
  mostrar(`Nivel ${j.nivel}: elige una`, j.quitando ? 'Toca la carta que quieres quitar para siempre.' : '', [
    ...cartas.map((c, i) => [`${i + 1}. ${c.titulo}`, c.nota, () => {
      if (j.quitando && c.id && !c.titulo.startsWith('★')) { j.quitando = false; j.quitar--; j.vetados.add(c.id); return subirNivel(true); }
      FX.toca('elegir'); c.dar(); j.quitando = false; seguir(); }, c.icono, 'mejora ' + tipoCarta(c)]),
    ...(j.reroll ? [[`Cambiar cartas (${j.reroll})`, '', () => { j.reroll--; subirNivel(true); }]] : []),
    ...(j.quitar ? [[j.quitando ? 'Cancelar' : `Quitar una carta para siempre (${j.quitar})`, '', () => { j.quitando = !j.quitando; subirNivel(true); }]] : []),
  ]);
}
function abrirCofre() {                                       // cofre de jefe: fusión, despertar o mejoras
  j.modo = 'elegir';
  MUSICA.pausa(); window.SON?.partituraEscena('cofre', j.mundo, 2); mezcla(); // fanfarria
  const a = j.armas;
  const continuar = () => { FX.toca('elegir'); seguir(); ponerMusica(); };
  const [evo] = evoluciones();                                // 1) fusión o despertar, si hay
  if (evo) return mostrar('★ ¡Cofre especial!', '', [[evo.titulo, evo.nota, () => { evo.dar(); continuar(); }, evo.icono]]);
  const mejorables = Object.entries(a).filter(([id, x]) => !ARMAS[id].fusion && x.nivel < NIVEL_ARMA);
  const dados = mejorables.sort(() => Math.random() - 0.5).slice(0, 3); // 3) sube hasta 3 armas
  for (const [, x] of dados) x.nivel++;
  j.vida = Math.min(vidaMax(), j.vida + vidaMax() * 0.4);
  setTimeout(() => {                                          // adorno: el cofre tiembla y estalla en luz
    const cofre_ = document.createElement('div'); cofre_.className = 'cofre-abre';
    cofre_.style.backgroundImage = `url("${IMG.cofre.src}")`; caja.querySelector('h2').before(cofre_);
  });
  mostrar('Cofre del jefe', 'Recuperas 40% de vida.', [
    ...dados.map(([id, x]) => [ARMAS[id].n, `Subió a nivel ${x.nivel}`, null, id]), // solo se muestran
    ['Seguir', '', continuar],
  ]);
}

// ---------- Menús ----------
function mostrar(titulo, texto, botones) {                    // llena la ventana central
  cajaTabla.hidden = true;                                    // la tabla solo la encienden menú y final
  caja.innerHTML = `<h2></h2><p></p>`;
  caja.querySelector('h2').textContent = titulo;
  caja.querySelector('p').textContent = texto;
  for (const [nombre, nota, alClic, icono, clase, parte] of botones) {
    const b = document.createElement(alClic ? 'button' : 'div'), n = document.createElement('b'), s = document.createElement('small');
    b.className = alClic ? 'carta' : 'premio';
    if (clase) b.classList.add(...clase.split(' '));
    if (parte !== undefined) b.style.setProperty('--parte', parte + '%'); // largo de la barra de daño
    n.textContent = nombre; s.textContent = nota;
    if (icono) b.append(dibujoIcono(icono));                 // dibujito a la izquierda
    b.append(n, s); b.onclick = alClic; caja.append(b);
  }
  panel.hidden = false;
}
function seguir() { j.modo = 'juego'; panel.hidden = true; teclas.clear(); palanca = null; window.SON?.detener(); MUSICA.sigue(); }
function pausar() {
  if (!j || (j.modo !== 'juego' && j.modo !== 'pausa')) return;
  if (j.modo === 'pausa') return seguir();
  j.modo = 'pausa';
  window.SON?.detener(); MUSICA.pausa();
  const armas = Object.entries(j.armas).map(([id, a]) => [ARMAS[id].n, `Nivel ${a.nivel}${j.despierta && id === HEROES[j.h].arma ? ' · despertada' : ''}. ${ARMAS[id].t}`, null, id]);
  const objetos = Object.entries(j.objetos).map(([id, n]) => [OBJETOS[id][0], `${n}/${OBJETOS[id][2]}. ${OBJETOS[id][1]}`, null, id]);
  const fus = Object.values(ARMAS).find((a) => a.fusion && a.de === j.h); // la fusión de ESTE héroe
  mostrar('Pausa', `Sube ${fus.fusion.map((id) => ARMAS[id].n).join(' y ')} a nivel ${NIVEL_ARMA} para fusionarlas en ${fus.n}.`,
    [['Seguir', '', seguir], ...armas, ...objetos,
     ...[...j.reliquias].map((id) => [RELIQUIAS[id].n, RELIQUIAS[id].t, null, RELIQUIAS[id].i]), ['Reiniciar', '', () => nueva(j.h)], ['Cambiar de héroe', '', () => elegirHeroe()]]);
}
function caer(dt) {                                            // el mundo casi se detiene mientras caes
  j.caida += dt; j.sacude = Math.max(0, j.sacude - dt);
  for (const f of j.fx) { f.t -= dt * 0.4; if (f.vx) { f.x += f.vx * dt * 0.4; f.y += f.vy * dt * 0.4; } }
  j.fx = j.fx.filter((f) => f.t > 0);
  if (j.caida >= 1.4) terminar();
}
function terminar() {
  if (j.modo === 'fin') return;
  j.modo = 'fin';
  MUSICA.parar(); window.SON?.partituraEscena('fin', j.mundo, 4, j.h); mezcla();
  const record = leerRecord(j.mundo), nuevo = j.bajas > record;
  const puesto = anotar(j.mundo, { n: j.bajas, h: j.h, nombre: miNombre(), s: Math.floor(j.t) });
  if (nuevo) guardarRecord(j.mundo, j.bajas, j.h, j.curva);
  const siguiente = [1500, 4000, 8000, 25000, 60000].find((m) => m > Math.max(record, j.bajas));
  const pica = nuevo ? `¡NUEVO RÉCORD de ${MUNDOS[j.mundo].n}!` : `Te faltaron ${record - j.bajas + 1} bajas para el récord de ${MUNDOS[j.mundo].n}.`;
  const total = Object.values(j.daños).reduce((a, b) => a + b, 0) || 1;
  const filas = Object.entries(j.daños).sort((a, b) => b[1] - a[1]).map(([id, n]) =>
    [ARMAS[id]?.n || { bomba: 'Bombas', explosion: 'Explosiones', estela: 'Rastro de fuego', espiritu: 'Espíritus', geiser: 'Géiseres y estrellas', especial: 'Especial' }[id] || id, `${Math.round(n).toLocaleString('es-CL')} de daño · ${Math.round((100 * n) / total)}%`, null, ARMAS[id] ? id : 'heroe' + j.h, 'barra', Math.round((100 * n) / total)]);
  mostrar(`☠ ${j.bajas.toLocaleString('es-CL')} bajas`, `${puesto ? `Quedaste en el puesto #${puesto}. ` : ''}${pica} Te tumbó ${j.asesino || 'la horda'} (golpe de ${j.golpeFinal?.[0] ?? '?'} con ${j.golpeFinal?.[1] ?? '?'} de vida). ${HEROES[j.h].nombre} · ${reloj()} · Nivel ${j.nivel}.` + (siguiente ? ` Próxima medalla a las ${siguiente}.` : ''),
    [[conDedo ? 'Otra vez' : 'Otra vez (Enter)', '', () => nueva(j.h), null, 'jugar'], ['Cambiar de héroe', '', () => elegirHeroe()], ...filas]);
  pintarTabla(j.mundo, puesto);
}
const reloj = () => `${Math.floor(j.t / 60)}:${String(Math.floor(j.t % 60)).padStart(2, '0')}`;
