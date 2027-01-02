// BESTIARIO: cada mapa tiene sus PROPIAS criaturas. Ninguna especie se repite entre mapas.
//
// RESUMEN: una "especie" es un dibujo + una forma de moverse + un ataque + una forma de animarse y morir.
//   · Santuario lunar (espíritus): ruedan, vuelan en círculos, lanzan pétalos, tocan campanas, te aparecen detrás.
//   · Jardín de jade (selva): saltan, sacan la lengua, tiran cocos, muerden desde el suelo, rebotan.
//   · Mar de ceniza (volcán): parpadean, explotan, dejan fuego, escupen bolas de fuego, golpean el suelo.
// POR QUÉ ASÍ: si dos mapas usan el mismo truco con otro dibujo, se siente como "el mismo juego pintado".
//
// Campos: fila = dibujo en la hoja del mapa · base = de qué tipo hereda vida y daño · desde = segundo en que llega
//   peso = cuánto sale en los grupos (los de relleno) · tope = máximo vivos a la vez (los que atacan)
//   anim = cómo se mueve el dibujo · mover(e, dt, hacia) = su conducta; devuelve cuánto multiplicar la velocidad.
'use strict';

// ---------- Ataques que usan varias especies (siempre avisan antes) ----------
const circuloAviso = (x, y, r, t, daño = 8) => j.avisos.push({ x, y, r, t, total: t, daño });   // círculo rojo que luego golpea
function tiro(x, y, ang, vel, forma, t = 4) { j.tiros.push({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, t, forma }); }
// Embestida: se queda quieto marcando una línea y sale disparado por ella.
function embestir(e, dt, h, { alcance = 210, espera = 0.65, dura = 0.55, vel = 340, cada = 3.2, rastro = false }) {
  if (e.salto > 0) {                                            // corriendo
    e.salto -= dt; e.x += e.sx * vel * dt; e.y += e.sy * vel * dt;
    if (rastro && (e.huella = (e.huella || 0) - dt) <= 0) { e.huella = 0.07; j.brasas.push({ x: e.x, y: e.y, t: 1.6 }); }
    return 0;
  }
  if (e.carga_ > 0) { e.carga_ -= dt; if (e.carga_ <= 0) e.salto = dura; return 0; } // quieto, apuntando
  if (h.d < alcance && e.reloj <= 0) { e.sx = h.ux; e.sy = h.uy; e.carga_ = espera; e.largo = vel * dura; e.reloj = cada; return 0; }
  return 1;
}
// Saltos: se agacha un momento y brinca. "e.aire" (0 a 1) le dice al dibujo cuánto está en el aire.
function saltar(e, dt, quieto, vuelo, fuerza) {
  e.fase = ((e.fase ?? Math.random()) + dt / (quieto + vuelo)) % 1;
  const parte = quieto / (quieto + vuelo);
  e.aire = e.fase < parte ? 0 : Math.sin(((e.fase - parte) / (1 - parte)) * Math.PI);
  return e.fase < parte ? 0 : fuerza;
}
const lado_ = (e, h, fuerza, dt) => { e.x += -h.uy * fuerza * dt; e.y += h.ux * fuerza * dt; };       // moverse de costado

const BESTIARIO = [
  { // ---------- SANTUARIO LUNAR ----------
    fuego:    { n: 'un fuego fatuo', fila: 17, base: 0, desde: 0, peso: 10, anim: 'flota', color: '#8fc8ff',
      mover(e, dt, h) { lado_(e, h, Math.sin(j.t * 3 + e.nacido * 9) * 45, dt); return 1; } },
    conejo:   { n: 'un conejo lunar', fila: 11, base: 1, desde: 80, peso: 4, anim: 'salta', color: '#ffc4dc',
      mover(e, dt) { return saltar(e, dt, 0.32, 0.4, 1.75); } },
    daruma:   { n: 'un daruma', fila: 15, base: 3, desde: 55, tope: 7, anim: 'rueda', color: '#ff6a5a', nombre: 'Daruma', pista: 'Marca una línea y sale rodando: hazte a un lado',
      mover(e, dt, h) { return embestir(e, dt, h, {}); } },
    grulla:   { n: 'una grulla de papel', fila: 12, base: 1, desde: 100, peso: 3, anim: 'aletea', color: '#fff0f0', nombre: 'Grulla de papel', pista: 'Vuela en círculos y cae en picada',
      mover(e, dt, h) {
        if (e.reloj <= 0) { e.reloj = 3; e.picada = 0.7; }
        if ((e.picada -= dt) > 0) return 2.2;
        if (h.d < 170) { lado_(e, h, 90, dt); return 0; }
        return 1.2;
      } },
    espectro: { n: 'un espectro', fila: 32, base: 2, desde: 130, peso: 2, anim: 'flota', color: '#6ff0e0', nombre: 'Espectro', pista: 'De lejos es humo: solo se le pega de cerca o en la luz',
      mover(e, dt, h) { e.humo = h.d > 120 && !j.luces.some((l) => Math.hypot(e.x - l.x, e.y - l.y) < l.r); return 0.95; } },
    kasa:     { n: 'un paraguas kasa', fila: 8, base: 2, desde: 150, tope: 5, anim: 'gira', color: '#c9a6ff', nombre: 'Kasa', pista: 'Gira y suelta un anillo de pétalos: pasa entre dos',
      mover(e, dt, h) {
        if (e.reloj <= 0.6 && h.d < 330) e.gesto = 0.6;          // gira rápido antes de soltar
        if (e.reloj <= 0) { e.reloj = 3.6; if (h.d < 330) for (let i = 0; i < 7; i++) tiro(e.x, e.y, i * 0.898 + e.nacido, 85, 'petalo', 2.6); }
        return h.d > 170 ? 1 : 0.2;
      } },
    arquero:  { n: 'un arquero fantasma', fila: 19, base: 2, desde: 190, tope: 4, anim: 'pesado', color: '#b8a2c8', nombre: 'Arquero fantasma', pista: 'Apunta con una línea y dispara muy rápido',
      mover(e, dt, h) {
        if (e.apunta > 0) { e.apunta -= dt; if (e.apunta <= 0) tiro(e.x, e.y, Math.atan2(e.sy, e.sx), 330, 'flecha', 1.6); return 0; }
        if (e.reloj <= 0 && h.d < 350) { e.reloj = 3.4; e.apunta = 0.8; e.sx = h.ux; e.sy = h.uy; }
        return h.d > 250 ? 1 : h.d < 160 ? -0.6 : 0;
      } },
    campana:  { n: 'una campana maldita', fila: 27, base: 4, desde: 190, tope: 3, anim: 'pendulo', color: '#ffd56b', nombre: 'Campana maldita', pista: 'Su tañido golpea alrededor: sal del círculo',
      mover(e, dt, h) {
        if (e.tan > 0) { if ((e.tan -= dt) <= 0) j.fx.push({ estallido: 95, x: e.x, y: e.y, t: 0.3, color: '#ffd56b' }); return 0; }
        if (e.reloj <= 0 && h.d < 150) { e.reloj = 3.8; e.tan = 0.9; e.gesto = 0.9; circuloAviso(e.x, e.y, 95, 0.9); return 0; }
        return 1;
      } },
    shinobi:  { n: 'un shinobi', fila: 23, base: 1, desde: 230, tope: 4, anim: 'corre', color: '#d36ad8', nombre: 'Shinobi', pista: 'Desaparece y te sale por la espalda',
      mover(e, dt, h) {
        if (e.oculto > 0) {
          e.humo = true;
          if ((e.oculto -= dt) <= 0) { e.humo = false; e.x = j.x - j.mx * 62; e.y = j.y - j.my * 62; e.gesto = 0.6; circuloAviso(e.x, e.y, 44, 0.65); e.quieto = 0.65; }
          return 0;
        }
        if (e.reloj <= 0 && h.d < 300 && h.d > 110) { e.reloj = 4.2; e.oculto = 0.55; }
        return 1.25;
      } },
  },
  { // ---------- JARDÍN DE JADE ----------
    brote:    { n: 'un brote gelatinoso', fila: 28, base: 0, desde: 0, peso: 10, anim: 'salta', color: '#9ee65a',
      mover(e, dt) { return saltar(e, dt, 0.45, 0.35, 2.2); },
      muere(e) { if (!e.cria && j.t > 45 && j.enemigos.length < 200 && Math.random() < 0.35) for (const s of [-1, 1]) { const o = unoDe('brote', 0, 0); Object.assign(o, { x: e.x + s * 16, y: e.y, r: e.r * 0.65, cria: true, xp: 0 }); } } },
    hormiga:  { n: 'una hormiga roja', fila: 23, base: 1, desde: 80, peso: 4, anim: 'corre', color: '#ff6a4a',
      mover(e, dt) { e.fase = (e.fase ?? Math.random()) + dt * 1.6; return e.fase % 1 < 0.6 ? 1.3 : 0.15; } }, // corre a tirones
    rana:     { n: 'una rana lengüetona', fila: 25, base: 3, desde: 70, tope: 6, anim: 'salta', color: '#5fe58c', nombre: 'Rana lengüetona', pista: 'Su lengua te arrastra: sal de la línea',
      mover(e, dt, h) {
        if (e.lengua > 0) {
          if ((e.lengua -= dt) <= 0) {                           // ¡latigazo! ¿estás en la línea?
            e.latigo = 0.18;
            const px = j.x - e.x, py = j.y - e.y, a = px * e.sx + py * e.sy, lejos = Math.abs(px * e.sy - py * e.sx);
            if (a > 0 && a < 165 && lejos < 16 && j.inv <= 0) { j.asesino = 'la lengua de una rana'; dañar(golpeEnemigo(10)); j.x -= e.sx * 55; j.y -= e.sy * 55; }
          }
          return 0;
        }
        if (e.latigo > 0) { e.latigo -= dt; return 0; }
        if (e.reloj <= 0 && h.d < 160) { e.reloj = 3; e.lengua = 0.75; e.sx = h.ux; e.sy = h.uy; return 0; }
        return saltar(e, dt, 0.5, 0.4, 2.2);
      } },
    avispa:   { n: 'una avispa', fila: 5, base: 1, desde: 110, peso: 3, anim: 'aletea', color: '#ffe15a', nombre: 'Avispa', pista: 'Zigzaguea y es muy rápida',
      mover(e, dt, h) { lado_(e, h, Math.sin(j.t * 9 + e.nacido * 7) * 110, dt); return 1.25; } },
    mono:     { n: 'un mono coquero', fila: 10, base: 2, desde: 110, tope: 5, anim: 'corre', color: '#d9a066', nombre: 'Mono coquero', pista: 'Tira cocos donde estás: no te quedes quieto',
      mover(e, dt, h) {
        if (e.reloj <= 0 && h.d < 340) {
          e.reloj = 3.2; e.gesto = 0.5;
          const x = j.x + j.mx * (j.moviendo ? 55 : 0), y = j.y + j.my * (j.moviendo ? 55 : 0);
          circuloAviso(x, y, 38, 1.1); j.fx.push({ coco: true, x0: e.x, y0: e.y, x1: x, y1: y, t: 1.1 });
        }
        return h.d > 220 ? 1 : h.d < 150 ? -0.8 : 0;
      } },
    hongo:    { n: 'un hongo venenoso', fila: 8, base: 2, desde: 110, peso: 2, anim: 'inflar', color: '#c58bff', nombre: 'Hongo venenoso', pista: 'Al morir deja esporas: no las pises',
      mover() { return 0.75; },
      muere(e) { j.brasas.push({ x: e.x, y: e.y, t: 3.5, r: 30, espora: true }); } },
    planta:   { n: 'una planta carnívora', fila: 17, base: 4, desde: 160, tope: 4, anim: 'inflar', color: '#ff5d7a', nombre: 'Planta carnívora', pista: 'Se planta y muerde a su alrededor',
      mover(e, dt, h) {
        if (e.boca > 0) { e.boca -= dt; return 0; }
        if (e.reloj <= 0 && h.d < 120) { e.reloj = 2.8; e.boca = 0.8; e.gesto = 0.8; circuloAviso(e.x, e.y, 72, 0.8, 13); return 0; }
        return h.d < 90 ? 0 : 0.9;
      } },
    pangolin: { n: 'un pangolín', fila: 47, base: 3, desde: 190, tope: 5, anim: 'rueda', color: '#6fd3d0', nombre: 'Pangolín', pista: 'Hecho bola, rebota dos veces hacia ti',
      mover(e, dt, h) {
        const antes = e.salto > 0, m = embestir(e, dt, h, { vel: 250, dura: 0.5, espera: 0.6, cada: 3.6 });
        if (antes && e.salto <= 0 && (e.rebote = (e.rebote || 0) + 1) < 2) { e.sx = h.ux; e.sy = h.uy; e.salto = 0.45; } else if (e.carga_ > 0) e.rebote = 0;
        return m;
      } },
    rino:     { n: 'un rinoceronte de jade', fila: 31, base: 4, desde: 250, tope: 3, anim: 'pesado', color: '#b7c9a0', nombre: 'Rinoceronte de jade', pista: 'Su carga es larga: sal de la línea a tiempo',
      mover(e, dt, h) { return embestir(e, dt, h, { alcance: 330, espera: 0.95, dura: 0.95, vel: 320, cada: 5 }); } },
  },
  { // ---------- MAR DE CENIZA ----------
    llama:    { n: 'una llamita', fila: 35, base: 0, desde: 0, peso: 10, anim: 'parpadea', color: '#ffb347',
      mover(e, dt, h) { lado_(e, h, Math.sin(j.t * 13 + e.nacido * 5) * 70, dt); return 1.05; } },
    rata:     { n: 'una rata de brasa', fila: 26, base: 1, desde: 75, peso: 4, anim: 'corre', color: '#ff8a4a',
      mover(e, dt, h) { if (e.reloj <= 0) { e.reloj = 0.5 + Math.random() * 0.6; e.zig = (Math.random() - 0.5) * 2.2; } lado_(e, h, (e.zig || 0) * 60, dt); return 0.95; } },
    bomba:    { n: 'una bomba viviente', fila: 8, base: 0, desde: 100, tope: 7, anim: 'inflar', color: '#ffa033', nombre: 'Bomba viviente', pista: 'Explota... y se lleva a los suyos',
      mover(e, dt, h) {
        if (e.mecha > 0) { e.mecha -= dt; if (e.mecha <= 0) { e.vida = 0; estallar(e, true); } return 0; }
        if (h.d < 62) { e.mecha = 0.8; e.gesto = 0.8; circuloAviso(e.x, e.y, 70, 0.8, 0); }
        return 1.65;
      },
      muere(e) { estallar(e, false); } },
    escorpion:{ n: 'un escorpión', fila: 9, base: 3, desde: 110, peso: 2, anim: 'repta', color: '#ff7b4a', nombre: 'Escorpión', pista: 'Deja fuego por donde pasa',
      mover(e) { if (e.reloj <= 0) { e.reloj = 0.7; j.brasas.push({ x: e.x, y: e.y, t: 2.5 }); } return 1.1; } },
    diablillo:{ n: 'un diablillo arquero', fila: 18, base: 2, desde: 115, tope: 5, anim: 'aletea', color: '#ff5d5d', nombre: 'Diablillo', pista: 'Dispara tres bolas de fuego abiertas',
      mover(e, dt, h) {
        if (e.reloj <= 0.5 && h.d < 330) e.gesto = e.reloj;
        if (e.reloj <= 0) { e.reloj = 3; if (h.d < 330) for (const s of [-0.32, 0, 0.32]) tiro(e.x, e.y, Math.atan2(h.dy, h.dx) + s, 130, 'fuego', 3); }
        return h.d > 220 ? 1 : h.d < 150 ? -0.7 : 0;
      } },
    tortuga:  { n: 'una tortuga de magma', fila: 6, base: 4, desde: 150, peso: 1, anim: 'pesado', color: '#ffb07a', nombre: 'Tortuga de magma', pista: 'Su caparazón aguanta: pega fuerte o apártate',
      mover() { return 0.7; } },
    toro:     { n: 'un toro ardiente', fila: 4, base: 3, desde: 180, tope: 4, anim: 'pesado', color: '#ffcf4d', nombre: 'Toro ardiente', pista: 'Embiste y deja el suelo en llamas',
      mover(e, dt, h) { return embestir(e, dt, h, { alcance: 260, espera: 0.8, dura: 0.65, vel: 370, cada: 4, rastro: true }); } },
    medusa:   { n: 'una medusa ígnea', fila: 43, base: 2, desde: 180, tope: 5, anim: 'flota', color: '#ff9a4a', nombre: 'Medusa ígnea', pista: 'Flota y gotea fuego: no la sigas',
      mover(e, dt, h) { if (e.reloj <= 0) { e.reloj = 1.5; j.brasas.push({ x: e.x, y: e.y + 10, t: 3.5, r: 20 }); } lado_(e, h, 55, dt); return 0.8; } },
    golem:    { n: 'un gólem de lava', fila: 13, base: 4, desde: 240, tope: 3, anim: 'pesado', color: '#ff7a2e', nombre: 'Gólem de lava', pista: 'Golpea el suelo: aléjate del círculo',
      mover(e, dt, h) {
        if (e.golpea > 0) { if ((e.golpea -= dt) <= 0) { j.sacude = 0.25; j.fx.push({ estallido: 110, x: e.x, y: e.y, t: 0.3, color: '#ff7a2e' }); for (let i = 0; i < 6; i++) j.brasas.push({ x: e.x + Math.cos(i) * 80, y: e.y + Math.sin(i) * 80, t: 2 }); } return 0; }
        if (e.reloj <= 0 && h.d < 160) { e.reloj = 4.5; e.golpea = 1.1; e.gesto = 1.1; circuloAviso(e.x, e.y, 110, 1.1, 15); return 0; }
        return 0.8;
      } },
  },
];
// Lo que no se mezcla entre mapas: quién hace de guardián, de ladrón, de estampida y de cerco.
const ROLES = [
  { guardia: 'daruma',   ladron: 41, estampida: 'conejo',  cerco: 'fuego' },
  { guardia: 'pangolin', ladron: 13, estampida: 'hormiga', cerco: 'brote' },
  { guardia: 'toro',     ladron: 47, estampida: 'rata',    cerco: 'llama' },
];
// Todas las especies juntas, cada una sabiendo de qué mapa es (las claves no se repiten).
const CLASES = Object.fromEntries(BESTIARIO.flatMap((grupo, mapa) => Object.entries(grupo).map(([k, c]) => [k, { ...c, mapa }])));

const propias_ = () => Object.entries(BESTIARIO[j.mundo]).filter(([, c]) => j.t >= c.desde);
// Una especie de relleno al azar (las que pesan más salen más).
function deRelleno() {
  const lista = propias_().filter(([, c]) => c.peso), total = lista.reduce((s, [, c]) => s + c.peso, 0);
  let azar = Math.random() * total;
  for (const [k, c] of lista) if ((azar -= c.peso) <= 0) return k;
  return lista[0][0];
}
// Si alguien pide un enemigo "del tipo N" (dorados, cercos...), se le da una especie de este mapa.
const porTipo = (tipo) => (tipo === 0 ? ROLES[j.mundo].cerco : tipo === 1 ? ROLES[j.mundo].estampida : deRelleno());
function especializar(e, clase) {
  const c = CLASES[clase];
  Object.assign(e, { clase, color: c.color, fila: c.fila, reloj: 1 + Math.random() * 2 });
  return e;
}
const unoDe = (clase, ang, dist, extra = {}) => crearEnemigo(CLASES[clase].base, ang, dist, { ...extra, especie: clase });
// Cada cuadro: la especie decide cómo moverse.
function conducta(e, dt) {
  const dx = j.x - e.x, dy = j.y - e.y, d = Math.hypot(dx, dy) || 1;
  e.reloj -= dt; if (e.gesto > 0) e.gesto -= dt;
  if (e.recto > 0) return 1;                                     // los de la estampida solo corren
  return CLASES[e.clase].mover(e, dt, { dx, dy, d, ux: dx / d, uy: dy / d });
}
const alMorirClase = (e) => { if (e.clase) CLASES[e.clase].muere?.(e); };
// Los que atacan entran de a uno, con su presentación la primera vez.
function llegadaClases(dt) {
  const vistas = propias_().filter(([, c]) => c.nombre);
  const nueva_ = vistas.find(([k]) => !j.vistas.has(k));
  if (nueva_) {
    const [k, c] = nueva_, a = Math.random() * 6.283;
    j.vistas.add(k);
    for (let i = 0; i < (c.tope ? 1 : 3); i++) unoDe(k, a + i * 0.25, 360);
    anunciar('Nuevo: ' + c.nombre, c.pista, 2.4);
  }
  const atacan = vistas.filter(([, c]) => c.tope);
  if (!atacan.length || (j.proxClase -= dt) > 0) return;
  j.proxClase = Math.max(1.4, 5 - j.t / 110);
  // "Tema" del minuto: una especie manda durante 50 s, así cada tramo se juega distinto.
  const tema = atacan[Math.floor(j.t / 50) % atacan.length];
  const [k, c] = Math.random() < 0.65 ? tema : atacan[Math.floor(Math.random() * atacan.length)];
  if (j.enemigos.length < 240 && j.enemigos.filter((e) => e.clase === k).length < Math.min(c.tope, 1 + Math.floor((j.t - c.desde) / 45))) unoDe(k, Math.random() * 6.283, 380);
}
// ---------- Cómo se anima el dibujo de cada especie (se aplica antes de pintarlo) ----------
function animarEspecie(e) {
  const t = j.t + e.nacido * 7, anim = e.clase ? CLASES[e.clase].anim : 'pesado', r = e.r;
  if (anim === 'flota') { g.translate(0, Math.sin(t * 3) * 5 - 5); g.scale(1 + Math.sin(t * 6) * 0.04, 1 - Math.sin(t * 6) * 0.04); }
  else if (anim === 'salta') { const a = e.aire || 0; g.translate(0, -a * r * 1.7); g.scale(1 - a * 0.14 + (a ? 0 : 0.16), 1 + a * 0.18 - (a ? 0 : 0.14)); }
  else if (anim === 'rueda') { if (e.salto > 0) g.rotate(j.t * 18 * Math.sign(e.sx || 1)); else if (e.carga_ > 0) g.rotate(Math.sin(j.t * 40) * 0.25); else g.rotate(Math.sin(t * 7) * 0.3); }
  else if (anim === 'aletea') { g.translate(0, Math.sin(t * 5) * 4 - r * 0.7); g.scale(1 + Math.sin(t * 22) * 0.16, 1 - Math.sin(t * 22) * 0.1); }
  else if (anim === 'gira') { const rapido = e.gesto > 0; g.translate(0, Math.sin(t * 2.5) * 3); g.scale(Math.cos(t * (rapido ? 24 : 3)) * (rapido ? 1 : 0.15) + (rapido ? 0 : 0.88), 1); }
  else if (anim === 'pendulo') { g.translate(0, -r); g.rotate(Math.sin(t * (e.gesto > 0 ? 22 : 4)) * (e.gesto > 0 ? 0.45 : 0.22)); g.translate(0, r); }
  else if (anim === 'corre') { const p = Math.abs(Math.sin(t * 15)); g.translate(0, -p * r * 0.3); g.rotate(0.16 * (j.x < e.x ? -1 : 1) + Math.sin(t * 15) * 0.07); }
  else if (anim === 'repta') { g.scale(1 + Math.sin(t * 11) * 0.14, 1 - Math.sin(t * 11) * 0.08); }
  else if (anim === 'parpadea') { const f = 1 + Math.sin(t * 19) * 0.1 + Math.sin(t * 31) * 0.06; g.translate(0, -r * 0.3); g.scale(2 - f, f); }
  else if (anim === 'inflar') { const k = e.gesto > 0 ? 1.15 + Math.sin(j.t * 30) * 0.1 : 1 + Math.sin(t * 3.4) * 0.07; g.translate(0, r); g.scale(k, k); g.translate(0, -r); }
  else { const paso_ = t * 6, golpe = Math.abs(Math.sin(paso_)); g.translate(0, -golpe * r * 0.18); g.rotate(Math.sin(paso_) * 0.08); g.scale(1 + (1 - golpe) * 0.07, 1 - (1 - golpe) * 0.07); }
  if (e.gesto > 0 && anim !== 'inflar' && anim !== 'gira' && anim !== 'pendulo') g.scale(1.18, 0.86); // toma impulso para atacar
}
// Avisos propios de la especie, pegados al suelo: líneas de carga, de flecha y la lengua.
function marcasEspecie(e) {
  const linea = (l, ancho, color) => { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'round'; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.sx * l, e.y + e.sy * l); g.stroke(); };
  if (e.carga_ > 0) linea(e.largo || 180, e.r * 1.2, '#ff445540');
  if (e.apunta > 0) linea(420, 2 + (0.8 - e.apunta) * 4, '#ff8a9acc');
  if (e.lengua > 0) linea(165, 14, '#ff445540');
  if (e.latigo > 0) { linea(165, 8, '#ff6a9a'); circulo(e.x + e.sx * 165, e.y + e.sy * 165, 8, '#ff3d7a'); }
}
// Proyectiles enemigos: cada uno con su forma.
function dibujarTiro(b) {
  const a = Math.atan2(b.vy, b.vx);
  g.save(); g.translate(b.x, b.y);
  if (b.forma === 'petalo') { g.rotate(j.t * 8); g.fillStyle = '#ff8fc4'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, 6.284); g.fill(); g.stroke(); }
  else if (b.forma === 'flecha') { g.rotate(a); g.fillStyle = '#fff'; g.fillRect(-16, -1.5, 26, 3); g.fillStyle = '#ff4466'; g.beginPath(); g.moveTo(17, 0); g.lineTo(7, -6); g.lineTo(7, 6); g.fill(); }
  else if (b.forma === 'fuego') { g.rotate(a); brillo(-8, 0, 13, '#ff6a2e', 0.9); circulo(0, 0, 7, '#ff7a2e'); circulo(2, 0, 3.5, '#ffe9a0'); aro(0, 0, 8, '#fff', 1); }
  else { brillo(0, 0, 14, '#ff3d7a', 0.8); circulo(0, 0, 6, '#ff5d8a'); circulo(0, 0, 3, '#fff'); }
  g.restore();
}
