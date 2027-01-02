/* Mundos Partidos: las reglas de la pelea, sin pantalla.
   Un paso = 1/60 s. Entran dos máscaras de botones y sale el estado nuevo;
   nada de Math.random ni de reloj, para que la misma semilla y los mismos
   botones den siempre la misma pelea (pruebas hoy, salas en línea mañana).
   La pantalla (colabtex/src/duelo/) solo lee `est` y los sucesos `est.ev`. */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else raiz.DueloMotor = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const B = { IZQ: 1, DER: 2, ARR: 4, ABA: 8, GOLPE: 16, FUERTE: 32, KI: 64, PODER: 128, DASH: 256, GUARDIA: 512, DEFIN: 1024, DESP: 2048 };
  const ANCHO = 13, TECHO = 9, VIDA = 1000, KI = 300, GANA = 2, TIEMPO = 99 * 60;
  const DT = 1 / 60;

  /* Un golpe: ini = pasos antes de pegar, act = pasos pegando, rec = recuperación.
     alc/alto/rad = el círculo que pega. kx/ky = con qué velocidad sale el otro.
     tipo: 'leve' lo deja parado aturdido; 'lanza' lo manda a volar. */
  const comunes = {
    roce: { ini: 1, act: 4, rec: 9, dano: 30, alc: .7, alto: 1.1, rad: .9, kx: 2, ky: 1.5, stun: 26, hs: 7, tipo: 'leve' }
  };
  const LUCHADORES = {
    crupier: {
      id: 'crupier', nombre: 'El Crupier', alto: 1.8, vel: 5.6, vuelo: 7, golpes: Object.assign({
        g1: { ini: 5, act: 3, rec: 9, dano: 26, alc: .85, alto: 1.35, rad: .55, kx: 1.6, ky: 0, stun: 19, hs: 5, tipo: 'leve', sig: 'g2', lim: 3.2 },
        g2: { ini: 5, act: 3, rec: 10, dano: 28, alc: .9, alto: 1.25, rad: .55, kx: 1.8, ky: 0, stun: 20, hs: 5, tipo: 'leve', sig: 'g3', lim: 3 },
        g3: { ini: 7, act: 4, rec: 12, dano: 36, alc: 1.05, alto: 1.15, rad: .65, kx: 2.4, ky: 0, stun: 24, hs: 7, tipo: 'leve', sig: 'g4', lim: 3 },
        g4: { ini: 9, act: 4, rec: 20, dano: 48, alc: 1.05, alto: 1.5, rad: .85, kx: 3, ky: 13.5, stun: 46, hs: 11, tipo: 'lanza', lim: 3, arco: 1 },
        f: { ini: 15, act: 4, rec: 22, dano: 84, alc: 1.1, alto: 1.2, rad: .75, kx: 21, ky: 4.5, stun: 52, hs: 15, tipo: 'lanza', lim: 3.6, arco: 1, romp: 42 },
        fArr: { ini: 11, act: 5, rec: 24, dano: 76, alc: .8, alto: 1.7, rad: .85, kx: 2.5, ky: 18, stun: 56, hs: 14, tipo: 'lanza', lim: 2.6, arco: 1, romp: 36 },
        fAba: { ini: 13, act: 5, rec: 22, dano: 80, alc: .8, alto: .9, rad: .9, kx: 6, ky: -24, stun: 60, hs: 15, tipo: 'lanza', lim: 2.6, arco: 1, romp: 36 },
        barrida: { ini: 9, act: 4, rec: 19, dano: 58, alc: 1.15, alto: .3, rad: .6, kx: 5, ky: 7.5, stun: 40, hs: 10, tipo: 'lanza', lim: 2.4, romp: 24 }
      }, comunes),
      ki: { vel: 19, dano: 17, rad: .28, vida: 70, cada: 9, gira: 0 },
      rayo: 'Rayo del Siete', abajo: 'Castillo de Naipes', arriba: 'Giro de Ruleta', definitivo: 'Siete de la Suerte', despertar: 'Mano Dorada'
    },
    payaso: {
      id: 'payaso', nombre: 'El Payaso', alto: 2.15, vel: 5, vuelo: 6.6, golpes: Object.assign({
        g1: { ini: 6, act: 3, rec: 9, dano: 29, alc: 1.25, alto: 1.5, rad: .55, kx: 1.6, ky: 0, stun: 21, hs: 5, tipo: 'leve', sig: 'g2', lim: 3.6 },
        g2: { ini: 6, act: 3, rec: 10, dano: 30, alc: 1.3, alto: 1.4, rad: .55, kx: 1.8, ky: 0, stun: 21, hs: 5, tipo: 'leve', sig: 'g3', lim: 3.4 },
        g3: { ini: 8, act: 4, rec: 13, dano: 40, alc: 1.25, alto: 1.1, rad: .7, kx: 2.4, ky: 0, stun: 25, hs: 7, tipo: 'leve', sig: 'g4', lim: 3.4 },
        g4: { ini: 11, act: 5, rec: 20, dano: 50, alc: 1.2, alto: 1.8, rad: .95, kx: 3, ky: 13.5, stun: 46, hs: 11, tipo: 'lanza', lim: 3.4, arco: 1 },
        f: { ini: 17, act: 4, rec: 23, dano: 92, alc: 1.7, alto: 1.4, rad: .75, kx: 21, ky: 4.5, stun: 52, hs: 16, tipo: 'lanza', lim: 4.2, arco: 1, romp: 46 },
        fArr: { ini: 13, act: 5, rec: 24, dano: 80, alc: 1, alto: 2, rad: 1, kx: 2.5, ky: 18, stun: 56, hs: 14, tipo: 'lanza', lim: 3, arco: 1, romp: 38 },
        fAba: { ini: 15, act: 5, rec: 23, dano: 86, alc: 1, alto: 1, rad: 1, kx: 6, ky: -24, stun: 60, hs: 15, tipo: 'lanza', lim: 3, arco: 1, romp: 38 },
        barrida: { ini: 11, act: 4, rec: 20, dano: 62, alc: 1.5, alto: .3, rad: .65, kx: 5, ky: 7.5, stun: 40, hs: 10, tipo: 'lanza', lim: 2.8, romp: 26 }
      }, comunes),
      ki: { vel: 11.5, dano: 22, rad: .42, vida: 100, cada: 12, gira: 2.6 },
      rayo: 'Aliento de Fiesta', abajo: 'Globo Sorpresa', arriba: 'Brazos Locos', definitivo: 'La Última Risa', despertar: 'Función Final'
    }
  };
  const ORDEN = ['crupier', 'payaso'];
  /* Poderes: cargan `ini`, duran `act` y recuperan `rec`. */
  const PODERES = {
    rayo: { ini: 36, act: 52, rec: 20, costo: 100 },
    abajo: { ini: 24, act: 16, rec: 24, costo: 100 },
    arriba: { ini: 9, act: 44, rec: 20, costo: 100 },
    defin: { ini: 40, act: 26, rec: 34, costo: 300 },
    desp: { ini: 58, act: 1, rec: 14, costo: 0 }
  };
  const CINE = 270;     // pasos que dura el Definitivo cuando conecta
  const DUELO = 250;    // tope del choque de rayos
  const RAFAGA = 84;    // choque de golpes

  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const mezcla = (a, b, t) => a + (b - a) * t;
  const acerca = (v, a, d) => v < a ? Math.min(a, v + d) : Math.max(a, v - d);
  function azar(est) { let t = est.sem = (est.sem + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  function luchador(id, lado, ki) {
    return { id, x: lado ? 3.2 : -3.2, y: 0, vx: 0, vy: 0, mira: lado ? -1 : 1, vida: VIDA, roja: VIDA, ki: ki == null ? 100 : ki, guarda: 100,
      e: 'libre', t: 0, ata: null, toco: 0, aturd: 0, inv: 0, combo: 0, dano: 0, rebotes: 0, desp: 0, usoDesp: 0,
      buf: {}, ant: 0, roces: 0, tira: 0, mano: 0, cargaT: 0, tx: 0, ty: 0, ang: 0, largo: 0, aire: 0, dashes: 0, pegado: 0, aire4: 0 };
  }
  function nueva(op) {
    op = op || {};
    const q = op.quien || ['crupier', 'payaso'];
    return { t: 0, tf: 0, sem: (op.semilla || 1) | 0, fase: 'entrada', ronda: 1, gan: [0, 0], f: [luchador(q[0], 0), luchador(q[1], 1)], pr: [], hs: 0, lento: 0,
      cine: null, duelo: null, rafaga: null, sinRafaga: 0, reloj: TIEMPO, ev: [], np: 1, ganador: -1, entreno: !!op.entreno, entrada: op.entrada == null ? 150 : op.entrada };
  }
  const suceso = (est, k, d) => est.ev.push(Object.assign({ k }, d));
  const enSuelo = f => f.y <= 0;
  const cfg = f => LUCHADORES[f.id];
  const pon = (f, e) => { f.e = e; f.t = 0; f.toco = 0; if (e !== 'golpe') f.ata = null; };
  const LIBRES = { libre: 1, guardia: 1, carga: 1 };
  const danables = f => !(f.inv > 0 || f.e === 'caido' || f.e === 'ko' || f.e === 'tele' || f.e === 'cine');

  /* ---------- botones ---------- */
  function lee(f, m) {
    const nuevos = m & ~f.ant; f.ant = m; f.m = m;
    for (const k in f.buf) if (--f.buf[k] <= 0) delete f.buf[k];
    for (const k of ['GOLPE', 'FUERTE', 'KI', 'PODER', 'DASH', 'DEFIN', 'DESP']) if (nuevos & B[k]) f.buf[k] = 11;
    return nuevos;
  }
  const pide = (f, k) => { if (f.buf[k]) { delete f.buf[k]; return true; } return false; };
  const frente = (f, o) => { if (Math.abs(o.x - f.x) > .08) f.mira = o.x > f.x ? 1 : -1; };

  /* ---------- daño ---------- */
  function escala(n) { return n < 3 ? 1 : Math.max(.22, 1 - (n - 2) * .085); }
  function hiere(est, f, o, g, x, y) {          // f le pega a o; devuelve 'bloqueo', 'golpe' o null
    if (!danables(o)) return null;
    const ia = est.f.indexOf(f), fuerza = g.fuerza || (g.tipo === 'lanza' ? 2 : 1);
    const deFrente = o.e === 'guardia' || o.e === 'bloquea';
    if (deFrente && !g.sinGuardia) {
      const chip = g.poder ? g.dano * .14 : 0;
      o.vida = Math.max(1, o.vida - chip); o.roja = Math.max(o.vida, o.roja - chip);
      o.guarda -= (g.romp || g.dano * .28); o.vx = f.mira * (g.multi ? 1.5 : 4.2 + fuerza); o.ki = Math.min(KI, o.ki + 3);
      if (o.guarda <= 0) { o.guarda = 100; pon(o, 'roto'); o.aturd = 74; suceso(est, 'roto', { x: o.x, y: o.y + 1.2, q: 1 - ia }); est.hs = 14; return 'bloqueo'; }
      pon(o, 'bloquea'); o.aturd = g.multi ? 10 : 13 + fuerza * 3;
      if (!g.multi) est.hs = Math.max(est.hs, Math.round((g.hs || 6) * .6));
      suceso(est, 'bloqueo', { x, y, q: 1 - ia, fza: fuerza });
      return 'bloqueo';
    }
    const previo = o.aturd > 0 || o.e === 'vuela' || o.e === 'roto';
    f.combo = previo ? f.combo + 1 : 1; if (!previo) { f.dano = 0; f.roces = 0; }
    // la tercera embestida de un mismo combo lo cierra: sin esto, repetir el botón no lo soltaba nunca
    const cierra = f.ata === 'roce' && !g.poder && !g.multi && ++f.roces >= 3; if (cierra) g = Object.assign({}, g, { tipo: 'lanza', kx: 13, ky: 7, stun: 34, hs: 10 });
    const d = g.dano * escala(f.combo) * (f.desp ? 1.18 : 1) * (o.desp ? .9 : 1);
    o.vida -= d; f.dano += d; f.comboT = 70;
    f.ki = Math.min(KI, f.ki + (g.poder ? d * .05 : d * .24)); o.ki = Math.min(KI, o.ki + d * .17);
    o.mira = f.x > o.x + .05 ? 1 : f.x < o.x - .05 ? -1 : o.mira;
    o.x = lim(o.x, -ANCHO, ANCHO);
    if (g.tipo === 'lanza') {
      const peso = Math.max(.72, 1 - f.combo * .012);
      pon(o, 'vuela'); o.aturd = Math.max(16, g.stun * (f.combo > 14 ? .5 : 1)); o.vx = (g.dir || f.mira) * g.kx * peso; o.vy = g.ky; o.rebotes = 0; o.fuerte = g.kx > 15 || Math.abs(g.ky) > 15;
      if (enSuelo(o) && o.vy > 0) o.y = .02;
    } else {
      const arriba = !enSuelo(o) || o.e === 'vuela';
      pon(o, 'dolor'); o.aturd = Math.max(9, g.stun - Math.max(0, f.combo - 8) * .8); o.vx = (g.dir || f.mira) * g.kx; o.vy = arriba ? Math.max(.6, g.ky) : g.ky;
      o.ramo = (o.ramo || 0) + 1;
    }
    if (cierra) o.inv = 45;
    est.hs = Math.max(est.hs, g.hs || 0);
    suceso(est, 'golpe', { x, y, q: ia, fza: fuerza, dano: d, tipo: g.tipo, dx: o.vx, dy: o.vy, combo: f.combo, nom: g.nom || '', multi: g.multi ? 1 : 0 });
    if (o.vida <= 0) { if (est.entreno) o.vida = VIDA; else muere(est, ia, o, g); }
    else if (est.entreno && o.vida < 200) o.vida = VIDA;
    return 'golpe';
  }
  function muere(est, ia, o, g) {
    o.vida = 0; pon(o, 'vuela'); o.aturd = 999;
    if (Math.abs(o.vx) < 9) o.vx = (g && g.dir || est.f[ia].mira) * 13; if (o.vy < 7 && o.vy > -10) o.vy = 9;
    if (enSuelo(o)) { o.y = .02; o.vy = Math.abs(o.vy); }
    if (est.fase === 'pelea') { est.fase = 'ko'; est.tf = 0; est.ganador = ia; est.gan[ia]++; est.hs = 26; est.lento = 90; suceso(est, 'ko', { q: ia, x: o.x, y: o.y + 1 }); }
  }
  const cuerpo = (o, x, y, r) => { const h = cfg(o).alto, dx = Math.abs(x - o.x), cy = lim(y, o.y + .3, o.y + h - .2), dy = y - cy; return dx < .42 + r && dx * dx + dy * dy < (r + .42) * (r + .42); };

  /* ---------- empezar cosas ---------- */
  function ataca(est, f, o, n) {
    frente(f, o); pon(f, 'golpe'); f.ata = n; f.conecto = 0;
    const g = cfg(f).golpes[n];
    suceso(est, 'tira', { q: est.f.indexOf(f), n });
    f.impX = 0; f.impY = 0;
    const dx = (o.x - f.x) * f.mira, dy = (o.y - f.y), quiero = dx - (g.alc + .15);
    // imán: si el otro está a tiro, el golpe llega hasta él
    if (g.lim && dx > -.2 && dx < g.lim + g.alc && Math.abs(dy) < 2.4) { f.impX = lim(quiero, -.3, g.lim) * f.mira / (g.ini * DT); f.impY = enSuelo(f) && dy < .9 ? 0 : lim(dy, -1.8, 1.8) / (g.ini * DT); }
  }
  function embiste(est, f, o) { frente(f, o); pon(f, 'embiste'); suceso(est, 'embiste', { q: est.f.indexOf(f), x: f.x, y: f.y + 1 }); }
  function teletransporta(est, f, o) { suceso(est, 'tele', { q: est.f.indexOf(f), x: f.x, y: f.y + 1 }); pon(f, 'tele'); f.aturd = 0; f.vx = f.vy = 0; f.inv = 16; o.combo = 0; }
  function poder(est, f, o, k) {
    const P = PODERES[k]; if (f.ki < P.costo) return false;
    f.ki -= P.costo; frente(f, o); pon(f, k); f.pegado = 0; f.largo = 0; f.vx = f.vy = 0;
    suceso(est, 'poder', { q: est.f.indexOf(f), n: k, x: f.x, y: f.y + 1 });
    if (k === 'defin' || k === 'desp') est.pausa = { q: est.f.indexOf(f), t: k === 'desp' ? 58 : 40 };
    return true;
  }
  function decide(est, f, o) {          // desde estado libre, o cancelando un golpe que conectó
    const m = f.m, arr = m & B.ARR, aba = m & B.ABA;
    if (f.buf.DESP && !f.usoDesp && f.vida <= VIDA * .5) { delete f.buf.DESP; f.usoDesp = 1; return poder(est, f, o, 'desp'); }
    if (f.buf.DEFIN && f.ki >= PODERES.defin.costo) { delete f.buf.DEFIN; return poder(est, f, o, 'defin'); }
    if (f.buf.PODER && f.ki >= 100) { delete f.buf.PODER; return poder(est, f, o, arr ? 'arriba' : aba ? 'abajo' : 'rayo'); }
    return false;
  }
  function accion(est, f, o) {
    if (decide(est, f, o)) return true;
    const m = f.m, suelo = enSuelo(f);
    if (pide(f, 'DASH')) {
      const hx = (m & B.DER ? 1 : 0) - (m & B.IZQ ? 1 : 0), vy = (m & B.ARR ? 1 : 0) - (m & B.ABA ? 1 : 0);
      if (hx && hx !== (o.x > f.x ? 1 : -1)) { frente(f, o); pon(f, 'atras'); f.vx = hx * 15; f.vy = suelo ? 0 : vy * 6; f.inv = 9; suceso(est, 'dash', { q: est.f.indexOf(f), x: f.x, y: f.y + 1 }); }
      else embiste(est, f, o);
      return true;
    }
    if (pide(f, 'FUERTE')) { ataca(est, f, o, m & B.ARR ? 'fArr' : m & B.ABA ? (suelo ? 'barrida' : 'fAba') : 'f'); return true; }
    if (pide(f, 'GOLPE')) { ataca(est, f, o, m & B.ABA && suelo ? 'barrida' : 'g1'); return true; }
    if (pide(f, 'KI')) { if (f.ki >= 5) { frente(f, o); pon(f, 'tira'); return true; } }
    return false;
  }

  /* ---------- un paso de un luchador ---------- */
  function mueve(est, f, o, i) {
    const c = cfg(f), m = f.m; f.t++;
    if (f.inv > 0) f.inv--;
    if (f.comboT > 0 && o.aturd <= 0 && o.e !== 'vuela' && --f.comboT <= 40) { f.comboT = 0; f.combo = 0; }
    if (f.e !== 'bloquea' && f.e !== 'guardia') f.guarda = Math.min(100, f.guarda + .22);
    if (f.desp) { f.desp++; f.ki = Math.min(KI, f.ki + .11); }
    let g = 24;                       // gravedad
    const suelo = enSuelo(f), hx = (m & B.DER ? 1 : 0) - (m & B.IZQ ? 1 : 0);
    switch (f.e) {
      case 'libre': case 'guardia': case 'carga': {
        if (est.fase !== 'pelea') { f.vx = acerca(f.vx, 0, 1); if (f.e !== 'libre') pon(f, 'libre'); frente(f, o); break; }
        if (accion(est, f, o)) { g = 0; break; }
        frente(f, o);
        if (m & B.GUARDIA) { if (f.e !== 'guardia') pon(f, 'guardia'); f.vx = acerca(f.vx, 0, .8); if (!suelo) { f.vy = acerca(f.vy, 0, 1.2); g = 0; } break; }
        if (m & B.KI && f.cargaT > 15) {
          if (f.e !== 'carga') { pon(f, 'carga'); suceso(est, 'carga', { q: i, x: f.x, y: f.y }); }
          f.vx = acerca(f.vx, 0, .8); f.vy = suelo ? 0 : acerca(f.vy, 0, 1.2); g = 0; if (f.t > 6) f.ki = Math.min(KI, f.ki + 1.35); break;
        }
        if (f.e !== 'libre') pon(f, 'libre');
        if (suelo) {
          f.vx = acerca(f.vx, hx * c.vel * (m & B.ABA ? .35 : 1), 1.1); f.dashes = 0;
          if (m & B.ARR) { f.vy = 8.5; f.y = .01; suceso(est, 'salto', { q: i, x: f.x, y: 0 }); g = 0; }
        } else {
          f.vx = acerca(f.vx, hx * c.vuelo, .6);
          if (m & B.ARR) { f.vy = acerca(f.vy, c.vuelo * .95, .9); g = 0; }
          else if (m & B.ABA) { f.vy = acerca(f.vy, -14, 1.6); g = 0; }
          else g = f.vy > 0 ? 20 : 11;
        }
        break;
      }
      case 'tira': {                  // cartas o globos
        f.vx = acerca(f.vx, 0, .5); if (!suelo) { f.vy = acerca(f.vy, 0, 1); g = 0; }
        if (f.t === 4) {
          f.ki -= 5; f.mano ^= 1;
          const k = c.ki, x = f.x + f.mira * .8, y = f.y + c.alto * .68, tx = o.x - x, ty = o.y + 1 - y, a = lim(Math.atan2(ty, Math.abs(tx)), -1, 1);
          est.pr.push({ n: est.np++, q: i, x, y, vx: Math.cos(a) * k.vel * f.mira, vy: Math.sin(a) * k.vel, r: k.rad, t: 0, vida: k.vida, dano: k.dano, gira: k.gira, c: est.np % 5 });
          suceso(est, 'tiro', { q: i, x, y });
        }
        if (f.t >= c.ki.cada) {
          if (f.buf.KI && f.ki >= 5) { delete f.buf.KI; f.tira++; if (f.tira < 7) { f.t = 0; frente(f, o); break; } }
          f.tira = 0; if (f.t > c.ki.cada + 5) pon(f, 'libre'); else if (decide(est, f, o) || (f.buf.DASH && accion(est, f, o))) break;
        }
        break;
      }
      case 'golpe': {
        const G = c.golpes[f.ata];
        g = suelo ? 24 : 0;
        if (f.t <= G.ini) { f.vx = f.impX || acerca(f.vx, 0, .6); f.vy = f.impY ? f.impY : suelo ? 0 : acerca(f.vy, 0, 1.5); if (f.impY > 0 && suelo) f.y = .01; if (f.impY) g = 0; }
        else { f.vx = acerca(f.vx, 0, 1.8); if (!suelo) f.vy = acerca(f.vy, 0, 1.6); }
        if (f.t > G.ini && f.t <= G.ini + G.act && !f.toco) {
          const x = f.x + f.mira * G.alc * .75, y = f.y + G.alto;
          if (cuerpo(o, x, y, G.rad)) {
            // dos golpes a la vez: ráfaga
            if (o.e === 'golpe' && o.t > c.golpes[f.ata].ini - 5 && !o.toco && est.sinRafaga <= 0 && f.ata !== 'roce' && o.ata !== 'roce' && est.fase === 'pelea') { empiezaRafaga(est); break; }
            f.toco = 1; const r = hiere(est, f, o, G, (x + o.x) / 2, lim(y, o.y + .4, o.y + cfg(o).alto - .2)); f.conecto = r === 'golpe' ? 2 : r ? 1 : 0;
          }
        }
        if (f.conecto && f.t > G.ini + 1) {             // cancelar lo que conectó
          if (decide(est, f, o)) break;
          if (f.conecto === 2 && G.tipo === 'lanza' && (f.buf.DASH || f.buf.GOLPE) && f.t > G.ini + 4) { delete f.buf.DASH; delete f.buf.GOLPE; f.persigue = 1; embiste(est, f, o); break; }
          if (G.sig && f.buf.FUERTE) { delete f.buf.FUERTE; ataca(est, f, o, m & B.ARR ? 'fArr' : m & B.ABA ? (suelo ? 'barrida' : 'fAba') : 'f'); break; }
          if (G.sig && f.buf.GOLPE) { delete f.buf.GOLPE; let n = G.sig; if (n === 'g4' && !suelo) { if (f.aire4) { n = 'fAba'; f.aire4 = 0; } else f.aire4 = 1; } ataca(est, f, o, n); break; }
          if (f.ata === 'roce' && f.buf.GOLPE) { delete f.buf.GOLPE; ataca(est, f, o, 'g1'); break; }
          if (f.ata === 'roce' && f.buf.FUERTE) { delete f.buf.FUERTE; ataca(est, f, o, m & B.ARR ? 'fArr' : m & B.ABA ? 'fAba' : 'f'); break; }
          if (G.tipo === 'leve' && f.buf.DASH) { delete f.buf.DASH; embiste(est, f, o); break; }
        }
        if (f.t > G.ini + G.act + G.rec) { f.aire4 = 0; pon(f, 'libre'); }
        else if (!f.conecto && G.sig && f.t > G.ini + G.act + 2 && f.buf.GOLPE) { delete f.buf.GOLPE; ataca(est, f, o, G.sig); }
        break;
      }
      case 'embiste': {
        g = 0;
        if (f.t < 7) { f.vx = acerca(f.vx, 0, 2); f.vy = acerca(f.vy, 0, 2); break; }
        const dx = o.x - f.mira * .75 - f.x, dy = o.y + (o.e === 'vuela' ? .1 : 0) - f.y, d = Math.hypot(dx, dy) || 1, v = f.persigue ? 32 : 25;
        f.vx = dx / d * v; f.vy = dy / d * v;
        if (d < v * DT * 1.3 || Math.abs(o.x - f.x) < .95 && Math.abs(dy) < .8) {
          f.vx *= .1; f.vy *= .1;
          if (o.e === 'embiste' && est.sinRafaga <= 0) { empiezaRafaga(est); break; }
          f.persigue = 0; ataca(est, f, o, 'roce'); f.impX = f.impY = 0; break;
        }
        if (f.t > 52) { f.persigue = 0; f.vx *= .3; f.vy *= .3; pon(f, 'libre'); }
        break;
      }
      case 'atras': { g = 0; f.vx *= .93; f.vy *= .9; if (f.t > 17) pon(f, 'libre'); break; }
      case 'tele': {
        g = 0; f.vx = f.vy = 0;
        if (f.t === 8) { const l = o.x - f.x >= 0 ? 1 : -1; f.x = lim(o.x + l * 1.15, -ANCHO, ANCHO); if (Math.abs(f.x - o.x) < .6) f.x = o.x - l * 1.15; f.y = Math.max(0, o.y); frente(f, o); suceso(est, 'llega', { q: i, x: f.x, y: f.y + 1 }); }
        if (f.t >= 11) { ataca(est, f, o, 'f'); f.t = 7; f.inv = 6; }
        break;
      }
      case 'dolor': case 'bloquea': {
        f.vx *= .9; if (!suelo) { f.vy = acerca(f.vy, f.e === 'dolor' ? -1.2 : 0, .5); g = 0; }
        if (f.buf.DASH && f.ki >= 100 && est.fase === 'pelea' && f.t > 3) { delete f.buf.DASH; f.ki -= 100; teletransporta(est, f, o); break; }
        if (--f.aturd <= 0) { f.aturd = 0; pon(f, f.e === 'bloquea' && m & B.GUARDIA ? 'guardia' : 'libre'); if (!enSuelo(f)) f.vy = 0; }
        break;
      }
      case 'roto': { f.vx *= .9; if (--f.aturd <= 0) { f.aturd = 0; pon(f, 'libre'); } break; }
      case 'vuela': {
        g = f.t < 12 ? 6 : 21; f.vx *= .985;
        if (f.buf.DASH && f.ki >= 100 && f.vida > 0 && est.fase === 'pelea' && f.t > 8) { delete f.buf.DASH; f.ki -= 100; teletransporta(est, f, o); break; }
        if (Math.abs(f.x) >= ANCHO && Math.abs(f.vx) > 9 && f.rebotes < 1) { f.rebotes++; suceso(est, 'pared', { q: i, x: f.x, y: f.y + 1, fza: Math.abs(f.vx) }); f.vx *= -.35; f.vy = Math.max(f.vy, 6); est.hs = Math.max(est.hs, 7); }
        if (f.aturd > 0) f.aturd--;
        if (f.y <= 0 && f.t > 2) {
          const v = -f.vy, duro = v > 14;
          suceso(est, 'suelo', { q: i, x: f.x, fza: v });
          if (duro) est.hs = Math.max(est.hs, 6);
          if (v > 9 && f.rebotes < 2) { f.rebotes += duro ? 2 : 1; f.y = .02; f.vy = duro ? 7.5 : 4.5; f.vx *= .55; f.t = 3; }
          else if (f.vida <= 0) { pon(f, 'ko'); f.vx *= .5; } else { pon(f, 'caido'); f.aturd = 0; }
        } else if (f.aturd <= 0 && f.vida > 0 && f.y > .4 && f.t > 20) { pon(f, 'libre'); f.vy = Math.max(f.vy * .2, 1); f.inv = 10; suceso(est, 'recupera', { q: i, x: f.x, y: f.y + 1 }); }
        break;
      }
      case 'caido': { f.vx *= .82; if (f.t > 24) { pon(f, 'libre'); f.inv = 16; } break; }
      case 'ko': { f.vx *= .85; break; }
      case 'rayo': {
        const P = PODERES.rayo; g = 0; f.vx = acerca(f.vx, 0, 1); f.vy = suelo ? 0 : acerca(f.vy, 0, 1);
        if (f.t < P.ini) { frente(f, o); break; }
        const hy = c.alto * .66;
        if (f.t === P.ini) { f.ang = lim(Math.atan2(o.y + 1 - (f.y + hy), Math.abs(o.x - f.x)), -1, 1); if (suelo) f.ang = Math.max(f.ang, -.12); f.largo = 1; suceso(est, 'rayo', { q: i, x: f.x, y: f.y + hy }); }
        if (f.t <= P.ini + P.act) {
          f.largo = Math.min(34, f.largo + 1.1);
          // ¿se encuentran dos rayos?
          if (o.e === 'rayo' && o.t > P.ini - 12 && o.mira === -f.mira && est.fase === 'pelea') { empiezaDuelo(est); break; }
          if ((f.t - P.ini) % 5 === 1) {
            const ox = f.x + f.mira * .8, oy = f.y + hy, dx = Math.cos(f.ang) * f.mira, dy = Math.sin(f.ang), px = o.x - ox, py = o.y + cfg(o).alto * .5 - oy, s = px * dx + py * dy, q = Math.abs(px * dy - py * dx);
            if (s > -.3 && s < f.largo && q < 1.15) {
              const ult = f.t > P.ini + P.act - 6, r = hiere(est, f, o, ult ? { dano: 40, kx: 19, ky: 7, stun: 46, hs: 12, tipo: 'lanza', poder: 1, fuerza: 3, nom: 'rayo' } : { dano: 17, kx: 5, ky: 1.2, stun: 24, hs: 2, tipo: 'leve', poder: 1, multi: 1, nom: 'rayo' }, o.x, o.y + 1.1);
              if (r === 'golpe') f.pegado = 1;
            }
          }
        }
        if (f.t === P.ini + P.act) suceso(est, 'finrayo', { q: i });
        if (f.t > P.ini + P.act + P.rec) pon(f, 'libre');
        break;
      }
      case 'abajo': {
        const P = PODERES.abajo; g = 0; f.vx = acerca(f.vx, 0, 1); f.vy = suelo ? 0 : acerca(f.vy, 0, 1);
        if (f.id === 'crupier') {
          if (f.t === 9) { f.tx = lim(o.x + o.vx * .12, -ANCHO, ANCHO); suceso(est, 'aviso', { q: i, x: f.tx }); }
          if (f.t === P.ini) suceso(est, 'castillo', { q: i, x: f.tx });
          if (f.t >= P.ini && f.t < P.ini + P.act && !f.toco && Math.abs(o.x - f.tx) < 1.35 && o.y < (f.t - P.ini + 2) * .75) { if (hiere(est, f, o, { dano: 128, kx: 1.5, ky: 17, stun: 58, hs: 14, tipo: 'lanza', poder: 1, fuerza: 3, nom: 'castillo' }, o.x, o.y + 1)) { f.toco = 1; f.conecto = 2; } }
        } else {
          if (f.t < P.ini) f.inv = Math.max(f.inv, 1);           // mientras se infla no lo tocan
          if (f.t === P.ini) suceso(est, 'globo', { q: i, x: f.x, y: f.y + 1.1 });
          if (f.t >= P.ini && f.t < P.ini + 7 && !f.toco && Math.hypot(o.x - f.x, o.y + 1 - f.y - 1.1) < 3.1) { if (hiere(est, f, o, { dano: 122, kx: 17, ky: 10, stun: 52, hs: 14, tipo: 'lanza', dir: o.x >= f.x ? 1 : -1, poder: 1, fuerza: 3, nom: 'globo' }, (o.x + f.x) / 2, o.y + 1)) { f.toco = 1; f.conecto = 2; } }
        }
        if (f.toco && f.conecto === 2 && f.t > P.ini + 8 && f.buf.DASH) { delete f.buf.DASH; f.persigue = 1; embiste(est, f, o); break; }
        if (f.t > P.ini + P.act + P.rec) pon(f, 'libre');
        break;
      }
      case 'arriba': {
        const P = PODERES.arriba; g = 0;
        if (f.t === P.ini) { suceso(est, 'giro', { q: i }); }
        if (f.t >= P.ini && f.t <= P.ini + P.act) {
          const d = (o.x - f.x) * f.mira, lejos = f.id === 'crupier' ? .9 : 1.7;
          f.vx = f.mira * (d > lejos ? 11 : d < lejos - .5 ? -2 : 1.5); f.vy = lim((o.y - f.y) * 7, -7, 7);
          if ((f.t - P.ini) % 5 === 3 && cuerpo(o, f.x + f.mira * lejos * .8, f.y + 1.2, .95)) {
            const ult = f.t > P.ini + P.act - 5;
            hiere(est, f, o, ult ? { dano: 46, kx: 17, ky: 8, stun: 50, hs: 14, tipo: 'lanza', poder: 1, fuerza: 3, nom: 'giro' } : { dano: 15, kx: 3, ky: .6, stun: 20, hs: 3, tipo: 'leve', poder: 1, multi: 1, nom: 'giro' }, o.x - f.mira * .3, o.y + .7 + ((f.t * 7) % 9) * .1);
          }
        } else { f.vx *= .85; f.vy = suelo ? 0 : f.vy * .85; }
        if (f.t > P.ini + P.act + P.rec) pon(f, 'libre');
        break;
      }
      case 'desp': {
        const P = PODERES.desp; g = 0; f.vx = 0; f.vy = suelo && f.t < 30 ? 1.6 : 0; f.inv = 4;
        if (f.t === P.ini) {
          f.desp = 1; f.ki = Math.min(KI, f.ki + 120); f.vida = Math.min(VIDA, f.vida + 60);
          suceso(est, 'despierta', { q: i, x: f.x, y: f.y + 1 });
          if (Math.hypot(o.x - f.x, o.y - f.y) < 5.5 && danables(o)) hiere(est, f, o, { dano: 20, kx: 18, ky: 8, stun: 44, hs: 8, tipo: 'lanza', dir: o.x >= f.x ? 1 : -1, sinGuardia: 1, fuerza: 3 }, o.x, o.y + 1);
        }
        if (f.t > P.ini + P.rec) pon(f, 'libre');
        break;
      }
      case 'defin': {
        const P = PODERES.defin; g = 0;
        if (f.t < P.ini) { f.vx = f.vy = 0; f.inv = 3; break; }
        if (f.t === P.ini) { frente(f, o); suceso(est, 'embiste', { q: i, x: f.x, y: f.y + 1, def: 1 }); }
        if (f.t < P.ini + P.act && !f.toco) {
          const dx = o.x - f.mira * .9 - f.x, dy = o.y - f.y, d = Math.hypot(dx, dy) || 1;
          f.vx = dx / d * 30; f.vy = dy / d * 30;
          if (d < .7 || Math.abs(o.x - f.x) < 1.1 && Math.abs(dy) < 1) {
            f.toco = 1; f.vx = f.vy = 0;
            if (o.e === 'guardia' || o.e === 'bloquea') hiere(est, f, o, { dano: 220, kx: 12, ky: 0, stun: 30, hs: 14, tipo: 'lanza', poder: 1, romp: 70, fuerza: 3 }, (o.x + f.x) / 2, o.y + 1.2);
            else if (danables(o)) { empiezaCine(est, i); break; }
          }
        } else { f.vx *= .8; f.vy *= .8; }
        if (f.t > P.ini + P.act + P.rec) pon(f, 'libre');
        break;
      }
    }
    if (f.y > 0) f.vy -= g * DT;
  }
  function integra(f, o) {
    f.x += f.vx * DT; f.y += f.vy * DT;
    if (f.y <= 0) { f.y = 0; if (f.vy < 0 && f.e !== 'vuela') f.vy = 0; }
    if (f.y > TECHO) { f.y = TECHO; if (f.vy > 0) f.vy *= .5; }
    f.x = lim(f.x, -ANCHO, ANCHO);
  }

  /* ---------- choques ---------- */
  function empiezaRafaga(est) {
    const [a, b] = est.f, cx = lim((a.x + b.x) / 2, -ANCHO + 2, ANCHO - 2), cy = Math.max(1.2, (a.y + b.y) / 2);
    est.rafaga = { t: 0, x: cx, y: cy, p: [0, 0] };
    for (const f of est.f) { pon(f, 'rafaga'); f.vx = f.vy = 0; f.aturd = 0; f.buf = {}; }
    suceso(est, 'rafaga', { x: cx, y: cy + 1 });
  }
  function pasoRafaga(est, nuevos) {
    const R = est.rafaga, [a, b] = est.f, iz = a.x <= b.x ? a : b, de = iz === a ? b : a; R.t++;
    const sube = Math.sin(R.t * .11) * .5 + R.t * .012;
    iz.x = mezcla(iz.x, R.x - .78, .3); de.x = mezcla(de.x, R.x + .78, .3); iz.y = de.y = mezcla(iz.y, R.y + sube, .2); iz.mira = 1; de.mira = -1;
    for (let i = 0; i < 2; i++) if (nuevos[i] & (B.GOLPE | B.FUERTE | B.KI | B.PODER)) R.p[i]++;
    if (R.t % 6 === 0) suceso(est, 'cruce', { x: R.x + (azar(est) - .5) * .7, y: iz.y + .8 + azar(est) * .9, n: R.t / 6 });
    if (R.t >= RAFAGA) {
      const d = R.p[0] - R.p[1], g = d ? (d > 0 ? 0 : 1) : (azar(est) < .5 ? 0 : 1), f = est.f[g], o = est.f[1 - g];
      est.rafaga = null; est.sinRafaga = 1080; a.t = b.t = 0; pon(f, 'golpe'); f.ata = 'f'; f.toco = 1; f.conecto = 2; f.t = cfg(f).golpes.f.ini; pon(o, 'libre');
      f.combo = 0; hiere(est, f, o, { dano: 90, kx: 23, ky: 6, stun: 50, hs: 20, tipo: 'lanza', fuerza: 3, sinGuardia: 1 }, R.x, f.y + 1.2);
    }
  }
  function empiezaDuelo(est) {
    const [a, b] = est.f;
    est.duelo = { t: 0, p: .5, v: 0, n: [0, 0] };
    for (const f of est.f) { f.e = 'duelo'; f.t = 0; f.vx = f.vy = 0; f.buf = {}; }
    if (Math.abs(a.x - b.x) < 7) { const c = lim((a.x + b.x) / 2, -ANCHO + 4, ANCHO - 4), s = a.x <= b.x ? 1 : -1; a.tx = c - s * 4; b.tx = c + s * 4; } else { a.tx = a.x; b.tx = b.x; }
    a.ty = b.ty = (a.y + b.y) / 2;
    suceso(est, 'duelo', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 1.3 });
  }
  function pasoDuelo(est, nuevos) {
    const D = est.duelo; D.t++;
    est.f.forEach((f, i) => { f.t++; f.x = mezcla(f.x, f.tx, .12); f.y = mezcla(f.y, f.ty, .12); if (nuevos[i] & (B.GOLPE | B.FUERTE | B.KI | B.PODER)) { D.n[i]++; D.v += (i ? -1 : 1) * (.0042 + (f.desp ? .0009 : 0)); } });
    D.v = D.v * .955 + (azar(est) - .5) * .0011; D.p = lim(D.p + D.v, 0, 1);
    const fuerza = D.t > DUELO ? .02 * (D.p >= .5 ? 1 : -1) : 0; D.p = lim(D.p + fuerza, 0, 1);
    if (D.p <= .04 || D.p >= .96) {
      const g = D.p > .5 ? 0 : 1, f = est.f[g], o = est.f[1 - g]; est.duelo = null;
      pon(f, 'libre'); pon(o, 'libre'); frente(f, o); f.combo = 0;
      suceso(est, 'finduelo', { q: g, x: o.x, y: o.y + 1 });
      hiere(est, f, o, { dano: 250, kx: 22, ky: 10, stun: 60, hs: 22, tipo: 'lanza', fuerza: 4, sinGuardia: 1, poder: 1, nom: 'duelo' }, o.x, o.y + 1);
    }
  }

  /* ---------- Definitivo ----------
     Cuando conecta, los dos salen del juego y actúan una escena: la pantalla
     lee `cine.t`. Aquí solo van las posiciones y los daños. */
  function empiezaCine(est, i) {
    const f = est.f[i], o = est.f[1 - i], x = lim(f.x, -ANCHO + 5, ANCHO - 5);
    est.cine = { q: i, t: 0, id: f.id, x, mira: f.mira, fx: f.x, fy: f.y, ox: o.x, oy: o.y, hecho: 0 };
    pon(f, 'cine'); pon(o, 'cine'); f.combo = 0; f.dano = 0; est.pr = [];
    suceso(est, 'cine', { q: i, id: f.id, x: f.x, y: f.y + 1 });
  }
  const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function pasoCine(est) {
    const C = est.cine, f = est.f[C.q], o = est.f[1 - C.q], t = ++C.t, s = C.mira; f.t++; o.t++; f.vx = f.vy = o.vx = o.vy = 0;
    const pega = (d, x, y, fza, n) => { f.combo++; const v = d * (f.desp ? 1.12 : 1); o.vida = Math.max(0, o.vida - v); f.dano += v; f.comboT = 70; suceso(est, 'cinegolpe', { q: C.q, x, y, fza, dano: v, n }); };
    if (C.id === 'crupier') {          // patada al cielo, rueda de cartas, chasquido, 7-7-7
      f.x = mezcla(C.fx, C.x - s * 1, suave(t / 14)); f.y = mezcla(C.fy, 0, suave(t / 14));
      o.x = mezcla(C.ox, C.x + s * 2.4, suave((t - 20) / 30)); o.y = t < 20 ? mezcla(C.oy, .1, suave(t / 14)) : mezcla(.1, 5, suave((t - 20) / 26));
      if (t === 20) pega(40, o.x, o.y + 1, 2, 0);
      if (t >= 150 && t < 192 && (t - 150) % 7 === 0) pega(12, o.x, o.y + 1, 1, 1 + (t - 150) / 7);
      if (t === 212) pega(215, o.x, o.y + 1, 4, 9);
    } else {                           // lo agarra de lejos, lo lanza al cielo, el globo gigante
      f.x = mezcla(C.fx, C.x - s * 2, suave(t / 26)); f.y = mezcla(C.fy, 0, suave(t / 20));
      o.x = t < 40 ? mezcla(C.ox, C.x + s * 1.1, suave(t / 20)) : mezcla(C.x + s * 1.1, C.x + s * 5, suave((t - 40) / 30));
      o.y = t < 40 ? mezcla(C.oy, .3, suave(t / 20)) : t < 176 ? mezcla(.3, 3.2, suave((t - 40) / 30)) : mezcla(3.2, .3, suave((t - 176) / 30));
      if (t === 40) pega(50, o.x, o.y + 1, 2, 0);
      if (t >= 176 && t < 206 && (t - 176) % 7 === 0) pega(12, o.x, o.y + 1, 1, 1 + (t - 176) / 7);
      if (t === 212) pega(212, o.x, o.y + 1, 4, 9);
    }
    o.mira = -s; f.mira = s;
    if (t >= CINE - 40 && C.id === 'crupier' && !C.hecho || t >= CINE - 52 && C.id === 'payaso' && !C.hecho) {
      C.hecho = 1; est.cine = null; pon(f, 'libre'); pon(o, 'vuela'); o.aturd = 40; o.vx = s * 12; o.vy = C.id === 'crupier' ? -6 : 9; o.y = Math.max(.05, o.y); o.rebotes = 0;
      if (o.vida <= 0) { if (est.entreno) o.vida = VIDA; else { muere(est, C.q, o, { dir: s }); } }
    }
  }

  /* ---------- cartas y globos en el aire ---------- */
  function pasoProyectiles(est) {
    for (const p of est.pr) {
      p.t++; const o = est.f[1 - p.q];
      if (p.gira) { const a = Math.atan2(o.y + 1 - p.y, o.x - p.x), v = Math.hypot(p.vx, p.vy), b = Math.atan2(p.vy, p.vx); let d = a - b; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = b + lim(d, -p.gira * DT, p.gira * DT); p.vx = Math.cos(n) * v; p.vy = Math.sin(n) * v; }
      p.x += p.vx * DT; p.y += p.vy * DT;
      if (p.y < .15) { p.y = .15; if (p.gira) p.vy = Math.abs(p.vy) * .8; else p.fin = 1; }
      if (p.t > p.vida || Math.abs(p.x) > ANCHO + 4) p.fin = 1;
      if (!p.fin && o.e === 'embiste' && cuerpo(o, p.x, p.y, p.r)) { p.fin = 1; suceso(est, 'desvia', { q: 1 - p.q, x: p.x, y: p.y }); }   // la embestida atraviesa los tiros
      else if (!p.fin && danables(o) && cuerpo(o, p.x, p.y, p.r)) { const f = est.f[p.q]; const r = hiere(est, f, o, { dano: p.dano, kx: 3, ky: .5, stun: 17, hs: 2, tipo: 'leve', dir: p.vx > 0 ? 1 : -1, multi: 1, nom: 'ki' }, p.x, p.y); if (r) { p.fin = 1; } }
      for (const q of est.pr) if (!p.fin && !q.fin && q.q !== p.q && Math.hypot(q.x - p.x, q.y - p.y) < q.r + p.r) { p.fin = q.fin = 1; suceso(est, 'desvia', { q: p.q, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }); }
      if (p.fin) suceso(est, 'finki', { q: p.q, x: p.x, y: p.y });
    }
    est.pr = est.pr.filter(p => !p.fin);
  }

  function otraRonda(est) {
    const ki = est.f.map(f => Math.max(100, Math.min(200, f.ki)));
    est.ronda++; est.f = est.f.map((f, i) => luchador(f.id, i, ki[i])); est.pr = []; est.reloj = TIEMPO; est.fase = 'entrada'; est.entrada = 130; est.tf = 0; est.ganador = -1; est.lento = 0; est.sinRafaga = 0; est.pausa = null; est.cine = est.duelo = est.rafaga = null;
    suceso(est, 'ronda', { n: est.ronda });
  }

  function paso(est, m0, m1) {
    est.ev.length = 0; est.t++;
    const ms = [m0 | 0, m1 | 0], nuevos = [lee(est.f[0], ms[0]), lee(est.f[1], ms[1])];
    if (est.hs > 0) { est.hs--; return est; }
    if (est.lento > 0) { est.lento--; if (est.lento % 3) return est; }      // cámara lenta del K. O.
    est.tf++;
    if (est.fase === 'entrada') { if (est.tf >= est.entrada) { est.fase = 'pelea'; est.tf = 0; suceso(est, 'pelea', {}); } }
    else if (est.fase === 'pelea') {
      if (!est.entreno && !est.cine && !est.duelo && !est.rafaga && !est.pausa && --est.reloj <= 0) {
        const [a, b] = est.f, g = a.vida === b.vida ? (azar(est) < .5 ? 0 : 1) : a.vida > b.vida ? 0 : 1;
        est.fase = 'ko'; est.tf = 0; est.ganador = g; est.gan[g]++; est.f[1 - g].e = 'ko'; est.f[1 - g].t = 0; suceso(est, 'tiempo', { q: g });
      }
    } else if (est.fase === 'ko' && est.tf > 210) {
      if (est.gan[est.ganador] >= GANA) { est.fase = 'fin'; est.tf = 0; suceso(est, 'fin', { q: est.ganador }); } else otraRonda(est);
    }
    if (est.sinRafaga > 0) est.sinRafaga--;
    for (const f of est.f) f.cargaT = ms[est.f.indexOf(f)] & B.KI ? f.cargaT + 1 : 0;
    if (est.cine) { pasoCine(est); return est; }
    if (est.duelo) { pasoDuelo(est, nuevos); return est; }
    if (est.rafaga) { pasoRafaga(est, nuevos); return est; }
    if (est.pausa) {                                    // el mundo se detiene mientras uno reúne poder
      const P = est.pausa, f = est.f[P.q]; mueve(est, f, est.f[1 - P.q], P.q); integra(f); if (--P.t <= 0) est.pausa = null; return est;
    }
    for (let i = 0; i < 2; i++) { mueve(est, est.f[i], est.f[1 - i], i); if (est.cine || est.duelo || est.rafaga || est.pausa) break; }
    if (!est.cine && !est.duelo && !est.rafaga) { integra(est.f[0]); integra(est.f[1]); }
    const [a, b] = est.f;                               // no se atraviesan
    if (!est.cine && a.e !== 'tele' && b.e !== 'tele' && a.e !== 'vuela' && b.e !== 'vuela' && Math.abs(a.y - b.y) < 1.5) { const d = b.x - a.x, s = d >= 0 ? 1 : -1, q = .8 - Math.abs(d); if (q > 0) { a.x = lim(a.x - s * q * .25, -ANCHO, ANCHO); b.x = lim(b.x + s * q * .25, -ANCHO, ANCHO); } }
    for (const f of est.f) if (f.roja > f.vida && f.aturd <= 0 && f.e !== 'vuela' && f.e !== 'cine') f.roja = Math.max(f.vida, f.roja - 6);
    pasoProyectiles(est);
    return est;
  }

  /* ---------- la máquina ----------
     Recibe lo que ve cualquiera (el estado) con un atraso según el nivel, y
     aprieta botones: no hace trampa con la vida ni con la energía. */
  const NIVELES = [
    { nombre: 'Amistoso', piensa: 24, cubre: .22, sigue: .45, agresion: .4, mash: 9, escapa: .05, especial: .25 },
    { nombre: 'Serio', piensa: 13, cubre: .5, sigue: .8, agresion: .62, mash: 6, escapa: .14, especial: .55 },
    { nombre: 'Despiadado', piensa: 7, cubre: .78, sigue: .97, agresion: .8, mash: 4, escapa: .16, especial: .9 }
  ];
  function robot(nivel, semilla) { return { n: lim(nivel | 0, 0, 2), sem: (semilla || 7) | 0, espera: 0, plan: 'nada', hasta: 0, mant: 0, pulsa: 0, vio: '' }; }
  function piensa(est, i, r) {
    const N = NIVELES[r.n], f = est.f[i], o = est.f[1 - i], d = Math.abs(o.x - f.x), dy = o.y - f.y, hacia = o.x > f.x ? B.DER : B.IZQ, lejos = hacia === B.DER ? B.IZQ : B.DER, al = azar(r);
    let m = 0;
    const toca = b => { m |= est.t % 2 ? b : 0; };
    if (est.duelo || est.rafaga) return est.t % N.mash === 0 || al < .05 ? B.GOLPE : 0;
    if (est.fase !== 'pelea' || est.cine) return 0;
    if (f.vida <= VIDA * .5 && !f.usoDesp && (f.e === 'libre' || f.e === 'carga') && (d > 2 || o.e === 'vuela' || o.e === 'caido') && al < .03 + .06 * r.n) return B.DESP;
    // me están pegando
    if (f.e === 'dolor' || f.e === 'vuela') { if (f.ki >= 100 && f.ki < 290 && o.combo > 4 && al < N.escapa * .05) return B.DASH; return 0; }
    // seguir el combo
    if (f.e === 'golpe' && f.conecto === 2) {
      if (r.comboT !== est.t && al > N.sigue) { r.corta = est.t + 20; }
      if (r.corta > est.t) return 0;
      const G = LUCHADORES[f.id].golpes[f.ata];
      if (G.tipo === 'lanza') { if (f.ki >= 300 && al < N.especial * .12) return B.DEFIN; if (f.ki >= 200 && al < N.especial * .06) return B.PODER; if (f.combo < 13) toca(al < .5 ? B.DASH : B.GOLPE); return m; }
      if (f.combo > 9 || al < .04) { toca(B.FUERTE); return m | (f.y > 1.5 ? B.ABA : al < .5 ? B.ARR : 0); }
      toca(B.GOLPE); return m;
    }
    if (f.e !== 'libre' && f.e !== 'guardia' && f.e !== 'carga' && f.e !== 'tira') return 0;
    // cubrirse
    const viene = est.pr.some(p => p.q !== i && Math.abs(p.x - f.x) < 3.5 && (f.x - p.x) * p.vx > 0);
    const amenaza = (o.e === 'golpe' && d < 3 && !o.toco) || (o.e === 'embiste' && d < 6) || (o.e === 'rayo' && o.t > 20) || o.e === 'arriba' || (o.e === 'defin' && o.t > 36) || viene;
    if (amenaza) { const k = o.e + (o.ata || '') + (viene ? 'v' : ''); if (r.vio !== k) { r.vio = k; r.cubre = al < N.cubre; r.desde = est.t + Math.round(N.piensa * .35); } if (r.cubre && est.t >= r.desde) return B.GUARDIA; }
    else r.vio = '';
    if (r.hasta <= est.t) {                           // plan nuevo
      const q = azar(r), libre = o.e === 'caido' || o.e === 'roto' || o.aturd > 0;
      r.hasta = est.t + N.piensa + Math.floor(azar(r) * 26);
      if (o.e === 'roto') r.plan = 'embiste';
      else if (d > 5) r.plan = q < N.agresion * .62 ? 'embiste' : q < .58 ? 'tira' : q < .7 && f.ki >= 100 ? 'rayo' : f.ki < 260 ? 'carga' : 'acerca';
      else if (d > 2.4) r.plan = q < N.agresion * .5 ? 'embiste' : q < .55 ? 'acerca' : q < .55 + N.especial * .2 && f.ki >= 100 ? (azar(r) < .5 ? 'arriba' : 'rayo') : q < .8 ? 'tira' : q < .9 ? 'vuela' : 'atras';
      else r.plan = q < N.agresion ? 'pega' : q < N.agresion + .1 ? 'fuerte' : q < N.agresion + .16 && f.ki >= 100 && azar(r) < N.especial ? 'abajo' : q < .93 ? 'guardia' : 'atras';
      if (libre && d > 4 && f.ki < 200 && azar(r) < .5) r.plan = 'carga';
      if (f.ki >= 300 && azar(r) < N.especial * .35 && d < 7) r.plan = 'defin';
      if (r.plan === 'carga') r.hasta = est.t + 40 + Math.floor(azar(r) * 50);
      r.nuevo = 1;
    }
    const una = b => { if (r.nuevo) { r.nuevo = 0; return b; } return 0; };
    switch (r.plan) {
      case 'embiste': return una(B.DASH);
      case 'tira': toca(B.KI); return m;
      case 'carga': if (d < 3.2) { r.hasta = 0; return 0; } return B.KI;
      case 'rayo': return una(B.PODER);
      case 'arriba': return una(B.PODER | B.ARR);
      case 'abajo': return una(B.PODER | B.ABA);
      case 'defin': return una(B.DEFIN);
      case 'acerca': return hacia | (dy > .8 ? B.ARR : dy < -.8 ? B.ABA : 0);
      case 'vuela': return B.ARR | (al < .5 ? hacia : 0);
      case 'atras': return r.nuevo ? (r.nuevo = 0, lejos | B.DASH) : lejos;
      case 'guardia': return B.GUARDIA;
      case 'fuerte': return una(B.FUERTE | (dy > 1 ? B.ARR : 0)) || (d > 1.6 ? hacia : 0);
      case 'pega': toca(B.GOLPE); return m | (d > 1.4 ? hacia : 0) | (dy > 1 ? B.ARR : dy < -1 ? B.ABA : 0);
    }
    return 0;
  }

  return { B, ANCHO, TECHO, VIDA, KI, GANA, TIEMPO, LUCHADORES, ORDEN, PODERES, CINE, RAFAGA, NIVELES, nueva, paso, robot, piensa };
});
