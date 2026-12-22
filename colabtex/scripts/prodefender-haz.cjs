#!/usr/bin/env node
/* PRO DEFENDER — un jugador que busca: mide si un reino se puede ganar.

   Nació de mirar las partidas de las personas (dic 2026): ganan con POCAS torres muy
   mejoradas (3 a la ronda 10, 6–12 a la 50), guardan oro para el nivel 4, prueban una
   ronda, la recargan y cambian de plan. `prodefender-bot.cjs` llena el mapa de torres
   baratas y muere antes de la 15 en los reinos 11–20, así que ahí no mide nada.

   Búsqueda en haz: guarda las `--haz` mejores partidas. Antes de cada ronda, cada una
   prueba `--planes` maneras de gastar (al azar, con esas costumbres) y juega de verdad la
   ronda; después enfrenta esa defensa a una ronda de más adelante (`--mira`), con vidas de
   sobra, y mide hasta dónde llegan los enemigos. Se quedan las que pierden menos vidas y
   frenan antes. El oro es el del juego y las vidas también: si gana, el reino se puede ganar.
   Conoce el futuro y no se equivoca al apuntar, así que juega mejor que casi todos: sirve
   para comparar reinos entre sí y con los que ya ganó alguien, no como «lo hará cualquiera».

   Uso: node scripts/prodefender-haz.cjs --reino 15 [--semilla N] [--haz 4] [--planes 8]
          [--mira 6] [--hasta 100] [--ve N] [--cambia '{"vidaTarde":{"desde":20,"hasta":100,"x":7}}']
          [--hilos N] [--rondas] [--json] [--motor DIR] [--desde foto.json]
   --reino     li (0–24): el índice, no el número que ve la gente.
   --cambia    números del reino (levels.js) encima de los suyos, para probar un balance.
   --guarda    archivo donde dejar la foto de la mejor partida (para seguirla con --desde).
   --rondas    una línea por ronda.
   --sinlimite las vidas no se acaban: cuenta las que se habrían perdido por decena de rondas y qué
               jefes pasan. Con --rapido y la misma foto compara dos balances (el reino que ya ganó
               alguien, el Circo en la 8, pierde de 0 a 12 desde la ronda 50).
   --rapido    sin búsqueda: gasta siempre como quienes ganan (gastaPersona) y no mira más adelante.
               Para el juego tardío, desde la foto de una partida real (--desde), donde cada ronda
               tarda varios segundos: `--rapido --haz 1 --planes 1`. */
'use strict';
const path = require('path');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const MOTOR = path.resolve(opt('motor', path.join(__dirname, '../../juegos/club/prodefender/js')));
for (const f of ['data/enemies.js', 'data/towers.js', 'data/levels.js', 'engine.js', 'prueba.js']) require(path.join(MOTOR, f));
const PD = globalThis.PD, STEP = 1 / 60;
const LI = +opt('reino', 15), VE = +opt('ve', PD.Prueba.VERSION), MIRA = +opt('mira', 6);
const L = PD.nivel(LI, VE);
if (opt('cambia', '')) { Object.assign(L, JSON.parse(opt('cambia'))); delete L._rounds; }
const VENDE = PD.towersFor(LI, VE).filter(t => !PD.TOWERS[t].hero), HEROES = PD.heroesOf ? PD.heroesOf(LI, VE) : [PD.heroOf(LI)];
// Lo que más construyen quienes ganan (Prisma y Campanario muy subidos, Tótem al lado) se
// prueba más; lo que nunca suben, menos. La búsqueda decide igual con lo que mide.
const PESO = { prisma: 2.5, campanario: 2, bumeran: 1.3, balista: 1.3, totem: 0.8, faro: 0.6, huerto: 0.4, escarcha: 0.7, mortero: 0.7, sierra: 0.7 };
const LARGO = { mercenario: 0.6, sangre: 0.15, herrero: 0.3, codicia: -0.1, usura: -0.05, heroe: 0.1, cautela: 0.1 };
const SOPORTE = { totem: 1, faro: 1, huerto: 1 };

// ------------------------------- un hijo: gasta, juega y mide -------------------------------
const caminos = L.paths.map(PD.buildPath), puntos = [];
for (const p of caminos) for (let d = 10; d < p.len; d += 12) { const q = PD.posAt(p, d, {}); if (q.x > 0 && q.x < PD.W && q.y > 0 && q.y < PD.H) puntos.push([q.x, q.y, d / p.len, caminos.indexOf(p)]); }
const cubre = (x, y, R) => { let n = 0; for (const [a, b, k] of puntos) if ((a - x) ** 2 + (b - y) ** 2 < R * R) n += k > 0.85 ? 0.3 : 1; return n; };

// El foco: quienes ganan amontonan TODO en un solo sitio, donde se ve el mayor tramo de todos los
// caminos a la vez (cerca de donde se juntan), para que un tótem sirva a toda la defensa.
const porCamino = (x, y, R) => { const c = caminos.map(() => 0); for (const [a, b, k, p] of puntos) if ((a - x) ** 2 + (b - y) ** 2 < R * R) c[p] += k > 0.93 ? 0.4 : 1; return c; };
const FOCO = (() => {
  let m = null, mv = -1;
  for (let x = 60; x < PD.W - 40; x += 20) for (let y = 60; y < PD.H - 40; y += 20) { const c = porCamino(x, y, 170), v = 3 * Math.min(...c) + c.reduce((a, b) => a + b, 0); if (v > mv) { mv = v; m = [x, y]; } }
  return m;
})();
const SUELTOS = caminos.length > 1 && Math.min(...porCamino(FOCO[0], FOCO[1], 170)) < 20;
if (args.includes('--foco')) { console.log(L.short, 'foco', FOCO, porCamino(FOCO[0], FOCO[1], 170), 'sueltos', SUELTOS); process.exit(); }
function foco(g) {
  let sx = 0, sy = 0, s = 0;
  for (const t of g.towers) if (!SOPORTE[t.type] && t.spent > 1500) { const w = t.spent; sx += t.x * w; sy += t.y * w; s += w; }
  return s ? [(sx + FOCO[0] * 4000) / (s + 4000), (sy + FOCO[1] * 4000) / (s + 4000)] : FOCO;
}
function sitio(g, type, rnd) {
  const def = PD.TOWERS[type], R = Math.min(def.base.range || 120, 260), F = foco(g), ancho = (SUELTOS ? 420 : 150) + 6 * g.towers.length;
  // con caminos que no se juntan (Tiempo), un solo montón deja caminos sin defender: pesa más
  // el camino en el que menos se ha gastado, y el foco aprieta menos
  const peso = caminos.map(() => 1);
  if (SUELTOS && g.towers.length) {
    const g0 = caminos.map(() => 0);
    for (const t of g.towers) if (!SOPORTE[t.type]) porCamino(t.x, t.y, Math.min(t.s.range || 120, 260)).forEach((n, k) => { g0[k] += (t.spent + 300) * Math.min(1, n / 20); });
    const m = g0.reduce((a, b) => a + b, 0) / g0.length || 1;
    g0.forEach((n, k) => { peso[k] = 1 / (0.25 + n / m) ** 1.5; });
  }
  let mejor = null, mv = -1;
  for (let i = 0, ok = 0; i < 600 && ok < 40; i++) {
    // dos de cada tres intentos, alrededor del foco
    const c = i % 3, x = Math.round(c ? F[0] + (rnd() - 0.5) * 2 * ancho : 24 + rnd() * (PD.W - 48)), y = Math.round(c ? F[1] + (rnd() - 0.5) * 2 * ancho : 24 + rnd() * (PD.H - 48));
    if (!g.canPlace(type, x, y)) continue;
    const pc = porCamino(x, y, R); let v = pc.reduce((a, b, k) => a + b * peso[k], 0) + pc.length * Math.min(...pc);
    if (!v && !SOPORTE[type]) continue;
    ok++;
    if (type === 'totem' || type === 'faro') { v = 0; for (const t of g.towers) if (!SOPORTE[t.type] && Math.hypot(t.x - x, t.y - y) < R - 6) { const ya = type === 'totem' && g.towers.some(o => o.type === 'totem' && Math.hypot(t.x - o.x, t.y - o.y) < o.s.range); v += t.spent * (ya ? 0.4 : 1); } }
    else if (type === 'huerto') v = 100 - cubre(x, y, 140);
    else {
      if (type === 'pilon') { const o = g.towers.filter(t => t.type === 'pilon').map(t => Math.hypot(t.x - x, t.y - y)); if (o.length && !o.some(d => d > 70 && d < 220)) v *= 0.2; }
      for (const t of g.towers) if (t.type === 'totem' && Math.hypot(t.x - x, t.y - y) < t.s.range) v *= 1.4;   // dentro del alcance de un tótem que ya está
      v *= Math.exp(-(((x - F[0]) ** 2 + (y - F[1]) ** 2) / (2 * (SUELTOS ? 420 : 190) ** 2)));
    }
    v *= 0.85 + 0.3 * rnd();
    if (v > mv) { mv = v; mejor = [x, y]; }
  }
  return mejor;
}

// Los camuflados: qué torres los ven (y con qué niveles) y cuántos vienen en las rondas que siguen.
const VE_CAMO = {};
for (const t of VENDE) for (const n of [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3]]) {
  const s = PD.Game.prototype.baseStats({ def: PD.TOWERS[t], tiers: n });
  if ((s.camo || t === 'faro') && !VE_CAMO[t]) VE_CAMO[t] = n;
}
const camoEn = r => { const R = PD.buildRounds(LI, L)[r - 1]; let a = 0, b = 0; if (R) for (const x of R.groups) { const d = PD.ENEMIES[x.type], v = (d._leak || 1) * x.n; b += v; if (d.camo || x.mod === 'camo') a += v; } return b ? a / b : 0; };
const ojos = g => g.towers.filter(t => t.s.camo || t.type === 'faro').length;
function detecta(g, metas, rnd, hizo) {
  // subir una que ya está (hasta dos pasos) o poner la más barata que los vea
  const c = g.towers.map((t, i) => [t, i]).filter(([t]) => VE_CAMO[t.type] && !t.s.camo);
  if (c.length && rnd() < 0.6) {
    const [t, i] = c[Math.floor(rnd() * c.length)], n = VE_CAMO[t.type], p = n[1] ? 1 : 0;
    while (t.tiers[p] < n[p] && g.canUpgrade(t, p) && g.upgradeCost(t, p) <= g.money) { g.upgrade(t, p); hizo.push(['u', i, p]); }
    return;
  }
  const tipos = Object.keys(VE_CAMO), type = tipos[Math.floor(rnd() * tipos.length)];
  if (!type || g.towerCost(type) > g.money) return;
  const s = sitio(g, type, rnd), n = VE_CAMO[type];
  if (!s) return;
  const t = g.place(type, s[0], s[1]); if (!t) return;
  metas.push(n[1] ? 1 : 0); hizo.push(['p', type, s[0], s[1]]);
  for (const p of [0, 1]) while (t.tiers[p] < n[p] && g.upgradeCost(t, p) <= g.money && g.upgrade(t, p)) hizo.push(['u', g.towers.length - 1, p]);
}

// Un plan de gasto al azar con las costumbres de las personas: pocas torres, cada una con su
// camino principal hasta el 4 y el otro hasta el 2, y a veces guardar para lo caro.
function gasta(g, metas, rnd, primero) {
  const hizo = [];
  if (g.pactoPendiente()) {
    const i = primero ? 3 : Math.floor(rnd() * 4);
    hizo.push(['k', i < 3 ? g.ofertasPacto()[i].id : null]); g.elegirPacto(i);
  }
  const pesoTipo = {};
  for (const t of VENDE) pesoTipo[t] = PESO[t] || 1;
  const valor = t => (t.dealt + 50) / Math.sqrt(t.spent);
  // vender lo que menos rinde para juntar un nivel 4
  if (!primero && g.towers.length > 3 && g.round > 12 && rnd() < 0.12) {
    const c = g.towers.map((t, i) => [i, valor(t)]).filter(([i]) => !SOPORTE[g.towers[i].type]).sort((a, b) => a[1] - b[1]);
    if (c.length) { const i = c[0][0]; hizo.push(['v', i, g.towers[i].type]); g.sell(g.towers[i]); metas.splice(i, 1); }
  }
  if (!primero && ojos(g) < 1 + g.round / 15) { let c = 0; for (let q = 1; q <= MIRA; q++) c = Math.max(c, camoEn(g.round + q)); if (rnd() < c * 1.5) detecta(g, metas, rnd, hizo); }
  const ahorra = rnd();   // cuánto insiste en lo caro
  for (let n = 0, falla = 0; n < 10 && falla < 5;) {
    const T = g.towers, dan = T.filter(t => !SOPORTE[t.type]).length;
    const quiere = 2 + g.round / 9;
    const nueva = !T.length || rnd() < Math.max(0.08, Math.min(0.85, 0.35 + 0.18 * (quiere - dan)));
    if (nueva) {
      let type;
      if (HEROES[0] && !g.hasHero() && g.round >= 14 && g.money > 5200 && rnd() < 0.25) type = HEROES[Math.floor(rnd() * HEROES.length)];
      else { let s = 0; const c = VENDE.filter(t => !(t === 'totem' && (dan < 3 || T.filter(o => o.type === 'totem').length >= 2)) && !(t === 'faro' && dan < 4) && !(t === 'huerto' && (g.round > 30 || T.filter(o => o.type === 'huerto').length >= 2)));
        for (const t of c) s += pesoTipo[t]; let x = rnd() * s; type = c.find(t => (x -= pesoTipo[t]) <= 0) || c[0]; }
      // repetir lo que ya rinde: la mitad de las veces, otra del tipo que más daño hizo por oro
      if (dan >= 2 && rnd() < 0.35) { const b = T.filter(t => !SOPORTE[t.type] && !t.def.hero).sort((a, c) => valor(c) - valor(a))[0]; if (b) type = b.type; }
      if (g.towerCost(type) > g.money) { falla++; if (rnd() < ahorra * 0.7) break; continue; }
      const s = sitio(g, type, rnd);
      if (!s || !g.place(type, s[0], s[1])) { falla++; continue; }
      metas.push(rnd() < 0.5 ? 0 : 1); hizo.push(['p', type, s[0], s[1]]); n++;
    } else {
      let s = 0; const w = T.map(t => { const v = (SOPORTE[t.type] ? 0.5 : 0.3) + valor(t) / 50; s += v; return v; });
      let x = rnd() * s, i = w.findIndex(v => (x -= v) <= 0); if (i < 0) i = 0;
      if (rnd() < 0.4) i = Math.floor(rnd() * T.length);
      const t = T[i], m = metas[i], o = 1 - m;
      let p = t.def.hero ? (rnd() < 0.5 ? 0 : 1) : t.tiers[o] < 2 && (t.tiers[m] >= 4 || rnd() < 0.45) ? o : m;
      if (!g.canUpgrade(t, p)) p = 1 - p;
      if (!g.canUpgrade(t, p)) { falla++; continue; }
      if (g.upgradeCost(t, p) > g.money) { falla++; if (rnd() < ahorra) break; continue; }
      g.upgrade(t, p); hizo.push(['u', i, p]); n++;
    }
  }
  return hizo;
}

// Gastar como quienes ganan, sin azar en el orden: primero subir lo que hay (4 en un camino y 2
// en el otro, el Prisma delante), después otra torre de las suyas junto a un tótem; un tótem
// cada seis torres de daño y el héroe cuando ya hay varias al máximo.
const SUYAS = ['prisma', 'campanario', 'prisma', 'obelisco', 'balista', 'yunque', 'acido', 'bumeran', 'jade', 'grimorio'].filter(t => VENDE.includes(t));
// el tipo que más daño lleva hecho por oro: quienes ganan repiten lo que les funciona
const rinde = dan => { const c = {}; for (const t of dan) { const x = c[t.type] = c[t.type] || [0, 0]; x[0] += t.dealt; x[1] += t.spent; } return Object.keys(c).filter(k => VENDE.includes(k)).sort((a, b) => c[b][0] / c[b][1] - c[a][0] / c[a][1])[0] || SUYAS[0]; };
function gastaPersona(g, metas, rnd) {
  const hizo = [];
  if (g.pactoPendiente()) {
    const o = g.ofertasPacto(), v = ['cristal', 'furia', 'codicia', 'cuervo', 'usura'];
    const i = g.pactos.filter(p => p.id).length >= 5 ? -1 : o.map((p, k) => [v.indexOf(p.id), k]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1])[0];
    const k = i === undefined || i < 0 ? 3 : i; hizo.push(['k', k < 3 ? o[k].id : null]); g.elegirPacto(k);
  }
  for (let n = 0; n < 40; n++) {
    const T = g.towers, dan = T.filter(t => !SOPORTE[t.type] && !t.def.hero);
    let c = null;
    T.forEach((t, i) => {
      if (t.def.hero) return;
      const m = t.type === 'totem' ? 1 : metas[i], o = 1 - m;
      const p = t.tiers[o] < 2 && t.tiers[m] >= 2 ? o : t.tiers[m] < 4 ? m : t.tiers[o] < 2 ? o : -1;
      if (p < 0 || !g.canUpgrade(t, p)) return;
      const cost = g.upgradeCost(t, p), v = Math.sqrt(cost) / ((PESO[t.type] || 1) * (1 + t.tiers[0] + t.tiers[1]));   // antes un 4 en lo bueno que un 3 en todo
      if (!c || v < c.v) c = { v, i, p, cost };
    });
    if (c) { if (c.cost > g.money) break; g.upgrade(T[c.i], c.p); hizo.push(['u', c.i, c.p]); continue; }
    const h = T.find(t => t.def.hero);
    if (h && dan.length >= 14) { const p = h.tiers[1] < 5 && g.canUpgrade(h, 1) ? 1 : 0; if (g.canUpgrade(h, p) && g.upgradeCost(h, p) < g.money * 0.8) { g.upgrade(h, p); hizo.push(['u', T.indexOf(h), p]); continue; } }
    const type = HEROES[0] && !h && dan.length >= 6 ? (HEROES.includes('heroetiempo') ? 'heroetiempo' : HEROES[0])
      : VENDE.includes('totem') && T.filter(t => t.type === 'totem').length < Math.floor(dan.length / 6) ? 'totem' : rnd() < 0.5 && dan.length > 4 ? rinde(dan) : SUYAS[T.length % SUYAS.length];
    if (g.towerCost(type) > g.money) break;
    let s = null; for (let k = 0; k < 4 && !s; k++) s = sitio(g, type, rnd);
    if (!s || !g.place(type, s[0], s[1])) break;
    metas.push(0); hizo.push(['p', type, s[0], s[1]]);
  }
  return hizo;
}
const RAPIDO = args.includes('--rapido'), SINLIMITE = args.includes('--sinlimite');

function poder(g) {
  if (!g.poderListo()) return;
  let b = null, bv = 0;
  for (const e of g.enemies) if (!e.dead && !e.burrowed) { const v = e.hp * (0.2 + e.dist / g.paths[e.path].len) * (e.d.boss ? 0.5 : 1); if (v > bv) { bv = v; b = e; } }
  if (b && b.dist / g.paths[b.path].len > 0.25) g.lanzarPoder(Math.round(b.x), Math.round(b.y));
}
// Juega la ronda que toca. Devuelve hasta dónde llegaron los enemigos (0–1,6; escaparse = 1,6),
// pesado por las vidas que cuestan (el jefe pesa como todos los demás juntos).
function juega(g, tope) {
  if (g.pactoPendiente()) g.elegirPacto(3);
  if (!g.startRound()) return 9;
  const vistos = new Set(), fin = g.queue.length ? g.queue[g.queue.length - 1].t + tope : tope;
  let total = 0, fuera = 0;
  for (const q of g.queue) total += PD.ENEMIES[q.type]._leak || 1;
  for (let k = 0; g.active && !g.over && g.rt < fin; k++) {
    g.update(STEP);
    if (k % 6 === 0) for (const e of g.enemies) { e._p = e.dist / g.paths[e.path].len; vistos.add(e); }
    if (k % 30 === 0) { poder(g); if (tope < 1000) { fuera = 0; for (const e of vistos) if (e.leaked) fuera += e.d._leak || 1; if (fuera > total * 0.7) break; } }
    if (g.events.length > 500) g.events.length = 0;
  }
  let s = 0, w = 0, bs = 0, bn = 0;
  for (const e of vistos) {
    const v = e.leaked ? 1.6 : e.dead ? e._p : Math.min(1.5, e._p + 0.4);
    if (e.d.boss) { bs += v; bn++; } else { const k = Math.sqrt(e.maxHp); s += v * k; w += k; }
  }
  g.fugas = {}; for (const e of vistos) if (e.leaked) g.fugas[e.type] = (g.fugas[e.type] || 0) + 1;
  const m = w ? s / w : 0;
  const falta = g.queue.length ? 1 - Math.min(1, g.qi / g.queue.length) : 0;   // se cortó por goleada
  return (bn ? (m + bs / bn) / 2 : m) + falta;
}
const copia = o => JSON.parse(JSON.stringify(o));
function tarea(t) {
  const rnd = PD.rng(t.azar >>> 0);
  const g = new PD.Game(LI, copia(t.snap), t.azar ^ 0x5bd1e995, VE);
  if (SINLIMITE) g.lives = 1e7;
  const metas = t.metas.slice();
  const hizo = t.nada && !g.pactoPendiente() ? [] : t.persona ? gastaPersona(g, metas, rnd) : gasta(g, metas, rnd, t.nada);
  const r = g.round + 1, vidasTras = g.lives;
  const av = juega(g, 2400);
  const o = { padre: t.padre, hizo, metas, azar: t.azar, perdidas: vidasTras - g.lives, fugas: g.fugas, murio: g.over || g.active, av };
  if (o.murio) { o.nota = -100 - av; return o; }
  o.snap = g.snapshot(); o.vidas = g.lives;
  let D = av;
  if (r < PD.MAX_ROUND && !RAPIDO) {
    // contra dos rondas de más adelante (cerca de un jefe, una es la del jefe)
    const jefe = Math.ceil((r + 1) / 25) * 25, prueba = q => {
      const f = copia(o.snap); f.round = q - 1; f.lives = 1e9;
      if (f.pactos && (q - 1) % 10 === 0) f.pactos.push({ r: q - 1, id: null });
      return juega(new PD.Game(LI, f, t.azar ^ 0x1234567, VE), 40 + (q % 25 ? 0 : 900));
    };
    const cerca = Math.min(PD.MAX_ROUND, r + 2), lejos = jefe - r <= MIRA ? jefe : Math.min(PD.MAX_ROUND, r + MIRA);
    D = cerca === lejos ? prueba(lejos) : (prueba(cerca) + prueba(lejos)) / 2;
  }
  const inv = g.towers.reduce((a, x) => a + x.spent, 0);
  o.D = D; o.inv = Math.round(inv);
  // el oro guardado vale casi lo que valdría gastado: el freno mejora con el log de lo invertido
  o.nota = -D + 0.22 * Math.log(1 + g.money / (inv + 200)) - 2.5 * (1 - g.lives / L.lives);
  // lo que un pacto cobra a la larga y esas dos rondas no ven
  for (const p of o.snap.pactos || []) o.nota -= LARGO[p.id] || 0;
  return o;
}

if (process.send && process.env.PD_HAZ) { process.on('message', t => process.send({ i: t.i, o: tarea(t) })); return; }

// ------------------------------------ el padre: el haz ------------------------------------
async function main() {
  const HAZ = +opt('haz', 4), PLANES = +opt('planes', 8), HASTA = +opt('hasta', 100), sem = +opt('semilla', 1);
  const n = +opt('hilos', require('os').cpus().length), { fork } = require('child_process');
  const hijos = [...Array(n)].map(() => fork(__filename, args, { env: { ...process.env, PD_HAZ: '1' } }));
  const reparte = tareas => new Promise(ok => {
    const res = new Array(tareas.length); let sig = 0, hechas = 0;
    if (!tareas.length) return ok(res);
    for (const h of hijos) {
      const da = () => { if (sig < tareas.length) { const i = sig++; h.send({ ...tareas[i], i }); } };
      h.removeAllListeners('message');
      h.on('message', m => { res[m.i] = m.o; if (++hechas === tareas.length) ok(res); else da(); });
      da();
    }
  });
  const rnd = PD.rng(sem * 7919 + LI), g0 = new PD.Game(LI, null, sem, VE);
  let haz = [{ snap: opt('desde', '') ? JSON.parse(require('fs').readFileSync(opt('desde'), 'utf8')) : g0.snapshot(), metas: [], linea: [] }];
  haz[0].metas = haz[0].snap.towers.map(() => 0);
  const filas = [], t0 = Date.now();
  let r = haz[0].snap.round;
  for (; r < HASTA; r++) {
    let hijosR = [];
    // si nadie pasa, se insiste con más planes (una persona recarga y prueba otra cosa)
    for (let vuelta = 0; vuelta < 4 && !hijosR.some(x => !x.murio); vuelta++) {
      const tareas = [], K = vuelta && RAPIDO ? 8 : vuelta ? PLANES * 2 : r < 3 ? PLANES * 3 : PLANES;
      haz.forEach((h, padre) => { for (let k = 0; k < Math.ceil(K * (haz.length < HAZ && r < 3 ? HAZ : 1)); k++) tareas.push({ padre, snap: h.snap, metas: h.metas, nada: k === 0 && !vuelta && !RAPIDO && h.snap.towers.length > 0, persona: RAPIDO ? !vuelta || k < 2 : (k === 1 && h.snap.towers.length > 2), azar: Math.floor(rnd() * 4294967296) }); });
      hijosR = hijosR.concat(await reparte(tareas));
    }
    const vivos = hijosR.filter(x => !x.murio).sort((a, b) => b.nota - a.nota);
    if (!vivos.length) { if (args.includes('--rondas')) console.log(`r${r + 1} no pasa nadie (${hijosR.length} intentos): ${hijosR.slice(0, 3).map(x => JSON.stringify(x.fugas)).join(' ')}`); break; }
    const cuenta = {}, sale = [];
    for (const x of vivos) { if ((cuenta[x.padre] = (cuenta[x.padre] || 0) + 1) > Math.max(2, HAZ / 2) && r > 2) continue; sale.push(x); if (sale.length >= HAZ) break; }
    const ant = haz;
    haz = sale.map(x => ({ snap: x.snap, metas: x.metas, linea: ant[x.padre].linea.concat([[r + 1, x.azar, x.hizo]]), x }));
    const b = haz[0].x, f = { r: r + 1, vidas: b.vidas, perdidas: b.perdidas, av: +b.av.toFixed(2), D: +b.D.toFixed(2), oro: Math.round(b.snap.money), inv: b.inv, pasan: vivos.length + '/' + hijosR.length, torres: b.snap.towers.map(t => t.type + t.tiers.join('')).join(' ') };
    filas.push(f);
    if (args.includes('--rondas')) console.log(`r${f.r} vidas ${f.vidas} (−${f.perdidas}) avance ${f.av} futuro ${f.D} oro ${f.oro} inv ${f.inv} pasan ${f.pasan} ${Math.round((Date.now() - t0) / 1000)}s ${Object.keys(b.fugas).length ? 'escapan ' + JSON.stringify(b.fugas) : ''} ${f.r % 5 ? '' : f.torres}`);
  }
  for (const h of hijos) h.kill();
  if (opt('guarda', '')) require('fs').writeFileSync(opt('guarda'), JSON.stringify(haz[0].snap));
  const u = filas[filas.length - 1] || { vidas: 0 }, m = haz[0].snap;
  const res = { reino: L.short, semilla: sem, ronda: r, gano: r >= 100, vidas: u.vidas, de: L.lives, pactos: (m.pactos || []).map(p => p.id || '—'), torres: m.towers.map(t => t.type + t.tiers.join('')), seg: Math.round((Date.now() - t0) / 1000), filas, linea: haz[0].linea };
  if (SINLIMITE) {   // vidas que habría perdido, por decena (los jefes que se escapan, aparte: cada uno es el fin)
    const dec = Array(10).fill(0), jefes = [];
    for (const f of filas) { const d = Math.min(9, Math.floor((f.r - 1) / 10)); if (f.perdidas > 9000) { jefes.push(f.r); dec[d] += f.perdidas % 9999; } else dec[d] += f.perdidas; }
    res.decenas = dec; res.jefes = jefes;
    console.log(`${res.reino} s${sem}: ronda ${r}, vidas perdidas por decena [${dec.join(' ')}] total ${dec.reduce((a, b) => a + b, 0)} de ${L.lives}; jefes que pasan: ${jefes.join(',') || 'ninguno'} · ${res.seg} s`);
  } else if (args.includes('--json')) console.log(JSON.stringify(res));
  else console.log(`${res.reino} s${sem}: llega a la ronda ${res.ronda}${res.gano ? ' (GANA)' : ''} con ${res.vidas}/${res.de} vidas · pactos ${res.pactos.join(',')} · ${res.torres.join(' ')} · ${res.seg} s`);
}
main();
