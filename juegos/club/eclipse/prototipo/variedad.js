// VARIEDAD: todo lo que evita que la partida sea "matar lo mismo una y otra vez".
// QUÉ HACE: (1) enemigos que se comportan distinto y obligan a moverse de otra forma,
// (2) encargos con objetivo y premio cada ~45 s, (3) reliquias que cambian cómo juegas,
// (4) el mapa cambia cada vez que cae un titán.
// POR QUÉ ASÍ: el aburrimiento viene de que nada te pide decidir. Cada pieza de aquí
// te hace elegir algo: a quién matar primero, si arriesgarte por el premio o qué reliquia.
'use strict';

// ---------- 1) Enemigos con truco ----------
// desde = segundo en que aparece por primera vez; fila = tipo base del que hereda dibujo y vida.
const CLASES = {
  embestidor: { desde: 35,  base: 3, color: '#ff5d5d', n: 'Embestidor', pista: 'Se detiene y sale disparado: hazte a un lado' },
  tirador:    { desde: 75,  base: 1, color: '#ff9cf5', n: 'Tirador',    pista: 'Dispara de lejos: ve por él' },
  bomba:      { desde: 120, base: 0, color: '#ffa033', n: 'Kamikaze',   pista: 'Explota... y se lleva a los suyos' },
  partidor:   { desde: 175, base: 2, color: '#6dffb0', n: 'Partidor',   pista: 'Al morir se divide' },
  chaman:     { desde: 240, base: 2, color: '#7ab8ff', n: 'Chamán',     pista: 'Cura a los demás: mátalo primero' },
};
// Le pone el truco a un enemigo recién creado.
function especializar(e, clase) {
  const c = CLASES[clase];
  Object.assign(e, { clase, color: c.color, reloj: 1 + Math.random() * 2 });
  if (clase === 'embestidor') Object.assign(e, { r: e.r * 1.15 });
  if (clase === 'partidor') Object.assign(e, { r: e.r * 1.35, vida: e.vida * 1.6, max: e.max * 1.6 });
  if (clase === 'chaman') Object.assign(e, { r: e.r * 1.25, vida: e.vida * 2, max: e.max * 2, xp: e.xp * 4 });
  return e;
}
const unoDe = (clase, ang, dist) => especializar(crearEnemigo(CLASES[clase].base, ang, dist), clase);

// Cómo se mueve cada clase. Devuelve cuánto multiplicar su velocidad normal.
function conducta(e, dt) {
  const dx = j.x - e.x, dy = j.y - e.y, d = Math.hypot(dx, dy) || 1;
  e.reloj -= dt;
  if (e.clase === 'embestidor') {
    if (e.salto > 0) { e.salto -= dt; e.x += e.sx * 340 * dt; e.y += e.sy * 340 * dt; return 0; }
    if (e.carga_ > 0) { e.carga_ -= dt; if (e.carga_ <= 0) e.salto = 0.55; return 0; } // quieto, apuntando
    if (d < 210 && e.reloj <= 0) { e.sx = dx / d; e.sy = dy / d; e.carga_ = 0.65; e.reloj = 3.2; return 0; }
    return 1;
  }
  if (e.clase === 'tirador') {
    if (e.reloj <= 0 && d < 330) { e.reloj = 2.4; disparoEnemigo(e.x, e.y, Math.atan2(dy, dx), 125); }
    return d > 210 ? 1 : d < 150 ? -0.7 : 0;                    // mantiene la distancia
  }
  if (e.clase === 'bomba') {
    if (e.mecha > 0) { e.mecha -= dt; if (e.mecha <= 0) { e.vida = 0; estallar(e, true); } return 0; }
    if (d < 62) { e.mecha = 0.8; j.avisos.push({ x: e.x, y: e.y, r: 70, t: 0.8, total: 0.8, daño: 0 }); }
    return 1.9;
  }
  if (e.clase === 'chaman') {
    if (e.reloj <= 0) {                                         // cura a sus vecinos cada 2 s
      e.reloj = 2;
      for (const o of cercanos(e.x, e.y, 120)) if (o !== e && !o.jefe) o.vida = Math.min(o.max, o.vida + o.max * 0.35);
      j.fx.push({ estallido: 120, x: e.x, y: e.y, t: 0.3, color: '#7ab8ff' });
    }
    return d < 230 ? -0.5 : 1;
  }
  return 1;
}
// Explosión de kamikaze: daña a los enemigos cercanos y, si "teDaña", también a ti.
function estallar(e, teDaña) {
  fuente = 'explosion';
  j.fx.push({ estallido: 70, x: e.x, y: e.y, t: 0.25, color: '#ffa033' });
  FX.toca('estallido');
  for (const o of cercanos(e.x, e.y, 70)) if (o !== e) herir(o, o.jefe ? 60 : e.max * 3, 160, 'explosion');
  if (teDaña && j.inv <= 0 && Math.hypot(j.x - e.x, j.y - e.y) < 70) dañar(golpeEnemigo(16));
}
// Lo que pasa al morir un enemigo con truco.
function alMorirClase(e) {
  if (e.clase === 'bomba') estallar(e, false);                  // matarlo a tiempo = arma tuya
  if (e.clase === 'partidor')
    for (let i = 0; i < 3; i++) {
      const o = crearEnemigo(1, 0, 0);
      Object.assign(o, { x: e.x + Math.cos(i * 2.1) * 22, y: e.y + Math.sin(i * 2.1) * 22, vel: 70, r: 9, color: '#6dffb0' });
    }
}
// Proyectiles enemigos: lentos y grandes, para que se puedan esquivar.
function disparoEnemigo(x, y, ang, vel) {
  j.tiros.push({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, t: 4 });
}
function moverTiros(dt) {
  for (const b of j.tiros) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt;
    if (j.inv <= 0 && Math.hypot(b.x - j.x, b.y - j.y) < 13) { b.t = 0; dañar(golpeEnemigo(9)); }
  }
  j.tiros = j.tiros.filter((b) => b.t > 0);
}
// Cada cuánto entra una clase, cuándo se estrena y qué tan seguido sale.
function llegadaClases(dt) {
  const vistas = Object.keys(CLASES).filter((k) => j.t >= CLASES[k].desde);
  const nueva_ = vistas.find((k) => !j.vistas.has(k));
  if (nueva_) {                                                 // estreno: un grupo y su explicación
    j.vistas.add(nueva_);
    const a = Math.random() * 6.283;
    for (let i = 0; i < (nueva_ === 'chaman' ? 2 : 4); i++) unoDe(nueva_, a + i * 0.25, 360);
    anunciar('Nuevo: ' + CLASES[nueva_].n, CLASES[nueva_].pista, 2.4);
  }
  if (!vistas.length || (j.proxClase -= dt) > 0) return;
  j.proxClase = Math.max(1.4, 5 - j.t / 110);
  // "Tema" del minuto: una clase manda durante 50 s, así cada tramo se juega distinto.
  const tema = vistas[Math.floor(j.t / 50) % vistas.length];
  const clase = Math.random() < 0.65 ? tema : vistas[Math.floor(Math.random() * vistas.length)];
  if (j.enemigos.length < 240) unoDe(clase, Math.random() * 6.283, 380);
}

// ---------- 2) Encargos ----------
const ENCARGOS = {
  santuario: { n: 'Santuario', pista: 'Quédate dentro del círculo', dura: 25 },
  ladron:    { n: 'Ladrón dorado', pista: '¡Atrápalo antes de que escape!', dura: 18 },
  frenesi:   { n: 'Frenesí', pista: 'Mata rápido', dura: 20 },
  luna:      { n: 'Luna roja', pista: 'Sobrevive: el doble de horda, el doble de gemas', dura: 25 },
};
function empezarEncargo() {
  if (!j.bolsaEncargos.length) j.bolsaEncargos = Object.keys(ENCARGOS).sort(() => Math.random() - 0.5);
  const id = j.bolsaEncargos.pop(), info = ENCARGOS[id], q = { id, t: info.dura, avance: 0 };
  const a = Math.random() * 6.283;
  if (id === 'santuario') Object.assign(q, { x: j.x + Math.cos(a) * 230, y: j.y + Math.sin(a) * 230, r: 62, meta: 6 });
  if (id === 'ladron') {
    const v = 260 * aguante();
    q.presa = crearEnemigo(3, a, 210, { vida: v, max: v, r: 17, vel: 72, daño: 0, xp: 60, dorado: true, elite: true, color: '#ffd54a' });
  }
  if (id === 'frenesi') Object.assign(q, { meta: 60 + Math.floor(j.t / 2), desde: j.bajas });
  j.encargo = q;
  anunciar('Encargo: ' + info.n, info.pista + ' · premio: RELIQUIA', 2.6);
  suena('racha');
}
function seguirEncargo(dt) {
  const q = j.encargo;
  if (!q) { if (j.t >= j.proxEncargo) empezarEncargo(); return; }
  q.t -= dt;
  let listo = false, perdido = false;
  if (q.id === 'santuario') {
    if (Math.hypot(j.x - q.x, j.y - q.y) < q.r) q.avance += dt;
    listo = q.avance >= q.meta; perdido = q.t <= 0;
  } else if (q.id === 'ladron') {
    listo = q.presa.vida <= 0; perdido = q.t <= 0 && !listo;
    if (perdido) q.presa.vida = 0;
  } else if (q.id === 'frenesi') {
    q.avance = j.bajas - q.desde; listo = q.avance >= q.meta; perdido = q.t <= 0;
  } else {                                                      // luna roja: llegan extra
    if ((q.pulso = (q.pulso || 0) - dt) <= 0) {
      q.pulso = 1;
      const a = Math.random() * 6.283;
      for (let i = 0; i < 6; i++) crearEnemigo(Math.floor(Math.random() * 2), a + i * 0.12, 400);
    }
    listo = q.t <= 0;
  }
  if (!listo && !perdido) return;
  j.encargo = null; j.proxEncargo = j.t + 35;
  if (listo) { j.hechos++; j.premioPendiente++; FX.toca('cofre'); anunciar('¡Encargo cumplido!', '', 1.2); }
  else anunciar('Encargo perdido', 'Habrá otro', 1.4);
}

// ---------- 3) Reliquias: no suman números, cambian cómo juegas ----------
const RELIQUIAS = {
  cadena:  { i: 'minas',   n: 'Pólvora de fénix', t: '1 de cada 8 bajas explota y arrastra a los vecinos.' },
  eco:     { i: 'dinamo',  n: 'Campana del eco', t: 'Tus armas a veces disparan dos veces seguidas.' },
  vampiro: { i: 'corazon', n: 'Colmillo carmesí', t: 'Matando recuperas 6% de vida (cada 5 s como mucho).' },
  estela:  { i: 'botas',   n: 'Sandalias de brasa', t: 'Al moverte dejas un rastro de fuego.' },
  escudo:  { i: 'campo',   n: 'Espejo sagrado', t: 'Bloquea un golpe cada 12 segundos.' },
  hielo:   { i: 'lente',   n: 'Aliento de yuki', t: 'Tus golpes frenan a los enemigos.' },
  espiritu:{ i: 'chispas', n: 'Dos espíritus', t: 'Dos luces te siguen y disparan solas.' },
  pacto:   { i: 'volcan',  n: 'Pacto oni', t: '+45% de daño, pero -25% de vida máxima.' },
  reloj:   { i: 'bateria', n: 'Reloj de arena', t: 'Tu especial se carga el doble de rápido.' },
};
const tiene = (id) => j.reliquias.has(id);
function elegirReliquia() {
  const libres = Object.keys(RELIQUIAS).filter((k) => !tiene(k)).sort(() => Math.random() - 0.5).slice(0, 3);
  if (!libres.length) { j.vida = vidaMax(); return; }
  j.modo = 'elegir'; window.SON?.detener();
  FX.toca('cofre');
  mostrar('✦ Elige una reliquia', 'Te acompaña el resto de la partida.', libres.map((id, i) =>
    [`${i + 1}. ${RELIQUIAS[id].n}`, RELIQUIAS[id].t, () => {
      j.reliquias.add(id);
      if (id === 'pacto') j.vida = Math.min(j.vida, vidaMax());
      FX.toca('elegir'); seguir();
    }, RELIQUIAS[id].i, 'mejora evolucion']));
}
// Efectos de las reliquias que actúan solos en cada paso.
function reliquiasEnMarcha(dt) {
  if (tiene('estela') && j.moviendo && (j.relojEstela -= dt) <= 0) {
    j.relojEstela = 0.22; fuente = 'estela';
    zona(j.x, j.y + 10, 20 * area(), 1.4, 6 + j.t / 12, { color: '#ff8a3c' });
  }
  if (tiene('escudo')) j.escudo -= dt;
  if (tiene('espiritu') && (j.relojEspiritu -= dt) <= 0) {
    j.relojEspiritu = 0.55; fuente = 'espiritu';
    for (const lado of [-1, 1]) {
      const x = j.x + lado * 34, y = j.y - 22, o = masCercano(x, y);
      if (o) bala(x, y, Math.atan2(o.y - y, o.x - x), 380, { tipo: 'flecha', daño: 9 + j.nivel, t: 0.8 });
    }
  }
}
// Lo que hacen las reliquias cuando algo muere.
function reliquiasAlMatar(e) {
  if (tiene('vampiro') && j.bajas % 40 === 0 && j.t >= j.sed) { j.sed = j.t + 5; j.vida = Math.min(vidaMax(), j.vida + vidaMax() * 0.06); } // máx. cada 5 s
  if (tiene('cadena') && !e.jefe && Math.random() < 0.125) j.luego.push({ t: 0.05, f: () => estallar({ x: e.x, y: e.y, max: e.max }, false) });
}

// ---------- 4) Cambio de mapa al caer el titán ----------
function viajar() {
  j.mundo = (j.mundo + 1) % MUNDOS.length;
  for (const e of j.enemigos) if (!e.jefe) e.vida = 0;          // se limpia la pantalla (sin contar bajas)
  j.tiros = []; j.avisos = []; j.zonas = [];
  j.fx.push({ destello: true, t: 0.5 });
  anunciar(MUNDOS[j.mundo].n, 'Nuevas tierras, horda más brutal', 2.6);
  ponerMusica();
  j.premioPendiente++;                                          // derrotar al titán también da reliquia
}

// Un paso de todo lo anterior (lo llama juego.js).
function variedad(dt) {
  llegadaClases(dt);
  seguirEncargo(dt);
  moverTiros(dt);
  reliquiasEnMarcha(dt);
}
// El estado que estas piezas necesitan al empezar una partida.
const variedadNueva = () => ({ tiros: [], vistas: new Set(), proxClase: 3, encargo: null, proxEncargo: 50, bolsaEncargos: [],
  hechos: 0, premioPendiente: 0, reliquias: new Set(), sed: 0, escudo: 0, relojEstela: 0, relojEspiritu: 0 });
